import { Injectable } from '@nestjs/common';
import {
    ACCOUNT_SIZE,
    NATIVE_MINT,
    TOKEN_2022_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    getMint,
} from '@solana/spl-token';
import { PublicKey, type TransactionError } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { SYSTEM_ACCOUNT_SPACE } from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import { token2022AtaSpace } from '../../../lib/token-account';
import type { MainnetPayment } from '../settlement/mainnet-swap.builder';
import { ChainReader } from '../settlement/chain-reader.service';
import { isInsufficientFunds } from '../settlement/rpc-errors';

type MainnetNeeds = Pick<
    MainnetPayment,
    | 'inBaseUnits'
    | 'feeLamports'
    | 'tipLamports'
    | 'createdAtas'
    | 'transaction'
    | 'route'
>;

const { MAINNET } = Network;

const TOKEN_PROGRAMS = [TOKEN_PROGRAM_ID, TOKEN_2022_PROGRAM_ID];

/**
 * Only a shortfall the buyer can fix is INSUFFICIENT_BALANCE (never `Custom: 1` alone).
 * Otherwise a swap failed on its route; a direct USDC transfer has none, so it is the network's refusal.
 */
export const simulationFailure = (
    err: TransactionError,
    logs: string[] | null,
    hasRoute: boolean,
): PayErrorCode => {
    if (
        isInsufficientFunds({
            errKind: typeof err === 'string' ? err : Object.keys(err)[0],
            text: logs ?? [],
        })
    ) {
        return PayErrorCode.INSUFFICIENT_BALANCE;
    }
    return hasRoute
        ? PayErrorCode.ROUTE_UNAVAILABLE
        : PayErrorCode.SIMULATION_FAILED;
};

/** Mainnet: refuses a payment the buyer cannot fund before they are asked to sign it. */
@Injectable()
export class MainnetFundingService {
    constructor(private readonly settlement: ChainReader) {}

    /**
     * The buyer's lamports must cover the native input, fee, tip and rent
     * for every account the transaction creates; then a simulation catches the rest.
     * The vendor receives USDC here, so the devnet rent-exemption rule does not apply.
     */
    async assertMainnetFundable(
        owner: PublicKey,
        inputMint: PublicKey,
        payment: MainnetNeeds,
    ): Promise<void> {
        const nativeInput = inputMint.equals(NATIVE_MINT);
        const [lamports, tokens, rent, payerRent] = await Promise.all([
            this.settlement.balanceOf(owner, NATIVE_MINT, MAINNET),
            nativeInput ? 0n : this.tokenBalance(owner, inputMint),
            this.missingAtaRent(payment.createdAtas),
            this.settlement.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, MAINNET),
        ]);
        // The payer must stay rent-exempt afterwards; ending at exactly 0 is not
        // planned for, because the fee is an upper bound and Jupiter refunds wSOL rent.
        const lamportsNeeded =
            (nativeInput ? payment.inBaseUnits : 0n) +
            payment.feeLamports +
            payment.tipLamports +
            rent +
            payerRent;
        if (
            lamports < lamportsNeeded ||
            (!nativeInput && tokens < payment.inBaseUnits)
        ) {
            throw new PayError(PayErrorCode.INSUFFICIENT_BALANCE);
        }
        const { value } = await this.settlement.on(MAINNET).run((c) =>
            c.simulateTransaction(payment.transaction, {
                sigVerify: false,
                replaceRecentBlockhash: true,
            }),
        );
        if (value.err) {
            throw new PayError(
                simulationFailure(
                    value.err,
                    value.logs,
                    payment.route !== null,
                ),
            );
        }
    }

    /** The input mint may be classic SPL or Token-2022; its ATA lives under the mint's owner program. */
    private async tokenBalance(
        owner: PublicKey,
        mint: PublicKey,
    ): Promise<bigint> {
        const info = await this.settlement
            .on(MAINNET)
            .run((c) => c.getAccountInfo(mint));
        // A wallet or any non-token account passed as the mint is a bad request.
        if (!info || !TOKEN_PROGRAMS.some((p) => p.equals(info.owner))) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        return this.settlement.balanceOf(owner, mint, MAINNET, info.owner);
    }

    /** Rent for each listed ATA that does not exist yet; Token-2022 accounts are sized by their mint's extensions. */
    private async missingAtaRent(
        atas: MainnetNeeds['createdAtas'],
    ): Promise<bigint> {
        if (atas.length === 0) return 0n;
        const { settlement } = this;
        const existing = await settlement
            .on(MAINNET)
            .run((c) => c.getMultipleAccountsInfo(atas.map(({ ata }) => ata)));
        const rents = await Promise.all(
            atas
                .filter((_, i) => existing[i] === null)
                .map(async ({ mint, tokenProgram }) => {
                    const space = tokenProgram.equals(TOKEN_2022_PROGRAM_ID)
                        ? token2022AtaSpace(
                              await settlement
                                  .on(MAINNET)
                                  .run((c) =>
                                      getMint(c, mint, undefined, tokenProgram),
                                  ),
                          )
                        : ACCOUNT_SIZE;
                    return settlement.rentExemptMinimum(space, MAINNET);
                }),
        );
        return rents.reduce((sum, lamports) => sum + lamports, 0n);
    }
}
