import { Injectable } from '@nestjs/common';
import {
    NATIVE_MINT,
    TokenAccountNotFoundError,
    createAssociatedTokenAccountIdempotentInstruction,
    createTransferCheckedInstruction,
    getAccount,
    getAssociatedTokenAddressSync,
} from '@solana/spl-token';
import {
    PublicKey,
    SystemProgram,
    Transaction,
    TransactionInstruction,
} from '@solana/web3.js';
import { USDC_DECIMALS } from '../../../common/enums/money';
import { DevnetConnection } from './devnet-connection';

export interface DevnetTransfer {
    owner: PublicKey;
    destination: PublicKey;
    /** NATIVE_MINT for native SOL, otherwise devnet USDC. */
    mint: PublicKey;
    amount: bigint;
    reference: PublicKey;
}

export interface BuiltTransfer {
    transaction: Transaction;
    blockhash: string;
    lastValidBlockHeight: number;
}

@Injectable()
export class SettlementService {
    constructor(private readonly devnet: DevnetConnection) {}

    /** The owner's balance of `mint` in base units (lamports for native SOL). */
    balanceOf(owner: PublicKey, mint: PublicKey): Promise<bigint> {
        return this.devnet.run(async (c) => {
            if (mint.equals(NATIVE_MINT)) return BigInt(await c.getBalance(owner));
            const ata = getAssociatedTokenAddressSync(mint, owner);
            return getAccount(c, ata).then(
                (account) => account.amount,
                (error: unknown) => {
                    if (error instanceof TokenAccountNotFoundError) return 0n;
                    throw error;
                },
            );
        });
    }

    async buildDevnetTransfer(transfer: DevnetTransfer): Promise<BuiltTransfer> {
        const { blockhash, lastValidBlockHeight } = await this.devnet.run((c) =>
            c.getLatestBlockhash(),
        );
        const transaction = new Transaction({
            feePayer: transfer.owner,
            blockhash,
            lastValidBlockHeight,
        });
        const instructions = transfer.mint.equals(NATIVE_MINT)
            ? [this.solTransfer(transfer)]
            : this.usdcTransfer(transfer);
        // Solana Pay: the quote reference rides as a read-only non-signer key on the transfer.
        instructions.at(-1)?.keys.push({
            pubkey: transfer.reference,
            isSigner: false,
            isWritable: false,
        });
        transaction.add(...instructions);
        return { transaction, blockhash, lastValidBlockHeight };
    }

    private solTransfer({ owner, destination, amount }: DevnetTransfer) {
        return SystemProgram.transfer({
            fromPubkey: owner,
            toPubkey: destination,
            lamports: amount,
        });
    }

    // The buyer funds the vendor's USDC account if it does not exist yet.
    private usdcTransfer({
        owner,
        destination,
        mint,
        amount,
    }: DevnetTransfer): TransactionInstruction[] {
        const destinationAta = getAssociatedTokenAddressSync(mint, destination);
        return [
            createAssociatedTokenAccountIdempotentInstruction(
                owner,
                destinationAta,
                destination,
                mint,
            ),
            createTransferCheckedInstruction(
                getAssociatedTokenAddressSync(mint, owner),
                mint,
                destinationAta,
                owner,
                amount,
                USDC_DECIMALS,
            ),
        ];
    }
}
