import { createTransferCheckedInstruction } from '@solana/spl-token';
import {
    Keypair,
    SystemProgram,
    Transaction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { Network } from '../../../../generated/prisma/enums';
import { encodeBase58 } from '../../../lib/base58';
import type { RelayerService } from '../settlement/relayer.service';
import { messageHash } from '../settlement/message-hash';
import { SignedPayments } from './signed-payment';

const buyer = Keypair.generate();
const relayer = Keypair.generate().publicKey;
const blockhash = Keypair.generate().publicKey.toBase58();
const reference = Keypair.generate().publicKey;

const setup = () => {
    const relayerService = {
        publicKey: jest.fn().mockReturnValue(relayer),
        cosign: jest.fn().mockResolvedValue({
            signature: 'RelayerSig',
            raw: Buffer.from('cosigned'),
        }),
    };
    return {
        relayerService,
        payments: new SignedPayments(
            relayerService as unknown as RelayerService,
        ),
    };
};

describe('SignedPayments.ready', () => {
    it('passes a pay-your-own-fee transaction through: the buyer is payer and its signature the id', async () => {
        const { payments, relayerService } = setup();
        const transfer = SystemProgram.transfer({
            fromPubkey: buyer.publicKey,
            toPubkey: buyer.publicKey,
            lamports: 1,
        });
        transfer.keys.push({
            pubkey: reference,
            isSigner: false,
            isWritable: false,
        });
        const tx = new Transaction({
            feePayer: buyer.publicKey,
            recentBlockhash: blockhash,
        }).add(transfer);
        tx.sign(buyer);
        const raw = tx.serialize();

        const ready = await payments.ready(raw, {
            id: 'q1',
            reference: reference.toBase58(),
            blockhash,
            owner: buyer.publicKey.toBase58(),
            messageHash: null,
            relayerAllowanceLamports: null,
            intent: { network: Network.DEVNET },
        });

        expect(ready).toEqual({
            payer: buyer.publicKey.toBase58(),
            signature: encodeBase58(tx.signature!),
            raw,
        });
        expect(relayerService.cosign).not.toHaveBeenCalled();
    });

    it('has the relayer co-sign a sponsored transaction: its signature is the id, its bytes are sent', async () => {
        const { payments, relayerService } = setup();
        const tx = new VersionedTransaction(
            new TransactionMessage({
                payerKey: relayer,
                recentBlockhash: blockhash,
                instructions: [
                    createTransferCheckedInstruction(
                        Keypair.generate().publicKey,
                        Keypair.generate().publicKey,
                        Keypair.generate().publicKey,
                        buyer.publicKey,
                        1n,
                        6,
                    ),
                ],
            }).compileToV0Message(),
        );
        const hash = messageHash(tx);
        tx.sign([buyer]);

        const ready = await payments.ready(Buffer.from(tx.serialize()), {
            id: 'q2',
            reference: reference.toBase58(),
            blockhash,
            owner: buyer.publicKey.toBase58(),
            messageHash: hash,
            relayerAllowanceLamports: 15_000n,
            intent: { network: Network.MAINNET },
        });

        expect(relayerService.publicKey).toHaveBeenCalledWith(Network.MAINNET);
        expect(relayerService.cosign).toHaveBeenCalledWith(
            Network.MAINNET,
            expect.any(VersionedTransaction),
            {
                id: 'q2',
                messageHash: hash,
                owner: buyer.publicKey.toBase58(),
                allowanceLamports: 15_000n,
            },
        );
        expect(ready).toEqual({
            payer: buyer.publicKey.toBase58(),
            signature: 'RelayerSig',
            raw: Buffer.from('cosigned'),
        });
    });
});
