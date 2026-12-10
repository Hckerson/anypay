import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { TransferMismatch } from '../common/enums/verification';
import { LandedTransaction, transferDelta } from './transfer-delta';

/** Trimmed real devnet `getTransaction` responses (see test/fixtures/solana). */
interface Fixture {
    meta: Omit<NonNullable<LandedTransaction['meta']>, 'loadedAddresses'> & {
        loadedAddresses: { writable: string[]; readonly: string[] };
    };
    transaction: { message: { accountKeys: string[] } };
}

const key = (address: string) => ({ toBase58: () => address });

const landed = (
    name: string,
    edit: (f: Fixture) => void = () => undefined,
): LandedTransaction => {
    const fixture = JSON.parse(
        readFileSync(
            join(__dirname, '../../test/fixtures/solana', `${name}.json`),
            'utf8',
        ),
    ) as Fixture;
    edit(fixture);
    const { loadedAddresses } = fixture.meta;
    return {
        meta: {
            ...fixture.meta,
            loadedAddresses: {
                writable: loadedAddresses.writable.map(key),
                readonly: loadedAddresses.readonly.map(key),
            },
        },
        transaction: {
            message: {
                staticAccountKeys:
                    fixture.transaction.message.accountKeys.map(key),
            },
        },
    };
};

// devnet-sol-transfer: CNH3… sends 100 lamports to the devnet faucet 9B5X….
const SOL = {
    reference: '11111111111111111111111111111111',
    destination: '9B5XszUGdMaxCZ7uSQhPzdks5ZQSmWxrmzCSvtJ6Ns6g',
    mint: null,
};

// devnet-usdc-transfer: HwTY… sends 1000 base units of devnet USDC to 5yAS….
const USDC_MINT = '4zMMC9srt5Ri5X14GAgXhaHii3GnPAEERYPJgZJDncDU';
const USDC = {
    reference: 'CgJphe1m7kQfSL1LMsPne9tqevw86bTFuHAQTthXpnGy',
    destination: '5yASLjtNssGXDv6bR9e71WXKxRymDiUzbgkGPqkQNgRn',
    mint: USDC_MINT,
};

describe('transferDelta', () => {
    it('reads the lamports a SOL destination gained', () => {
        expect(transferDelta(landed('devnet-sol-transfer'), SOL)).toEqual({
            delta: 100n,
        });
    });

    it('reads the token amount an SPL destination owner gained', () => {
        expect(transferDelta(landed('devnet-usdc-transfer'), USDC)).toEqual({
            delta: 1000n,
        });
    });

    it('counts a destination token account created in the same transaction from zero', () => {
        const tx = landed('devnet-usdc-transfer', (f) => {
            f.meta.preTokenBalances = f.meta.preTokenBalances?.filter(
                (b) => b.owner !== USDC.destination,
            );
        });
        expect(transferDelta(tx, USDC)).toEqual({ delta: 820_000n });
    });

    it('finds a reference loaded through an address lookup table (v0)', () => {
        const tx = landed('devnet-usdc-transfer', (f) => {
            f.transaction.message.accountKeys =
                f.transaction.message.accountKeys.filter(
                    (k) => k !== USDC.reference,
                );
            f.meta.loadedAddresses.readonly.push(USDC.reference);
        });
        expect(transferDelta(tx, USDC)).toEqual({ delta: 1000n });
    });

    it('rejects a transaction without the reference', () => {
        expect(
            transferDelta(landed('devnet-usdc-transfer'), {
                ...USDC,
                reference: SOL.destination,
            }),
        ).toEqual({ mismatch: TransferMismatch.NO_REFERENCE });
    });

    it('rejects a transaction that failed on-chain', () => {
        const tx = landed('devnet-usdc-transfer', (f) => {
            f.meta.err = { InstructionError: [0, 'Custom'] };
        });
        expect(transferDelta(tx, USDC)).toEqual({
            mismatch: TransferMismatch.FAILED_ON_CHAIN,
        });
    });

    it('rejects when the destination did not gain (it was the sender)', () => {
        expect(
            transferDelta(landed('devnet-usdc-transfer'), {
                ...USDC,
                destination: 'HwTYgZf2ADCbW5TwnKe8oNrMmXmtVBe9yidUjWLEWc7T',
            }),
        ).toEqual({ mismatch: TransferMismatch.NO_DELTA });
    });

    it('rejects a transfer of a different mint', () => {
        expect(
            transferDelta(landed('devnet-usdc-transfer'), {
                ...USDC,
                mint: SOL.reference,
            }),
        ).toEqual({ mismatch: TransferMismatch.NO_DELTA });
    });
});
