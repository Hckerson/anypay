import { Injectable } from '@nestjs/common';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    SOL_FEE_HEADROOM_LAMPORTS,
    SYSTEM_ACCOUNT_SPACE,
} from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { ChainReader } from '../settlement/chain-reader.service';

const { DEVNET } = Network;

@Injectable()
export class FundingService {
    constructor(private readonly settlement: ChainReader) {}

    /** Devnet: refuses up front what would otherwise fail on-chain after the buyer signs. */
    async assertFundable(
        owner: PublicKey,
        destination: PublicKey,
        mint: PublicKey,
        amount: bigint,
    ): Promise<void> {
        const { settlement } = this;
        if (mint.equals(NATIVE_MINT)) {
            const [lamports, vendorLamports, rent] = await Promise.all([
                settlement.balanceOf(owner, NATIVE_MINT, DEVNET),
                settlement.balanceOf(destination, NATIVE_MINT, DEVNET),
                settlement.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
            ]);
            // The payer stays rent-exempt; the fee headroom exceeds the real fee, so it never ends at 0.
            if (lamports < amount + SOL_FEE_HEADROOM_LAMPORTS + rent) {
                throw new PayError(PayErrorCode.INSUFFICIENT_BALANCE);
            }
            // A transfer that leaves a new wallet below rent exemption is rejected on-chain.
            if (vendorLamports === 0n && amount < rent) {
                throw new PayError(PayErrorCode.AMOUNT_TOO_SMALL);
            }
            return;
        }
        const [tokens, lamports, vendorHasAccount, payerRent] =
            await Promise.all([
                settlement.balanceOf(owner, mint, DEVNET),
                settlement.balanceOf(owner, NATIVE_MINT, DEVNET),
                settlement.hasTokenAccount(destination, mint, DEVNET),
                settlement.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
            ]);
        // The buyer pays the fee, plus the vendor's USDC account rent when it is new,
        // and stays rent-exempt.
        const ataRent = vendorHasAccount
            ? 0n
            : await settlement.rentExemptMinimum(ACCOUNT_SIZE, DEVNET);
        if (
            tokens < amount ||
            lamports < SOL_FEE_HEADROOM_LAMPORTS + ataRent + payerRent
        ) {
            throw new PayError(PayErrorCode.INSUFFICIENT_BALANCE);
        }
    }
}
