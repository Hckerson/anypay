import { Injectable } from '@nestjs/common';
import {
    ACCOUNT_SIZE,
    TOKEN_2022_PROGRAM_ID,
    TOKEN_PROGRAM_ID,
    getMint,
} from '@solana/spl-token';
import type { PublicKey } from '@solana/web3.js';
import type { Network } from '../../../../generated/prisma/enums';
import { token2022AtaSpace } from '../../../lib/token-account';
import { ChainReader } from './chain-reader.service';
import { ataOf } from './keys';
import type { CreatedAta } from './tx-costs';

/** The wallet's classic-SPL associated account for `mint` (USDC), as a create would list it. */
export const classicAta = (mint: PublicKey, wallet: PublicKey): CreatedAta => ({
    ata: ataOf(mint, wallet),
    mint,
    tokenProgram: TOKEN_PROGRAM_ID,
});

/** What a sponsored transaction's account creates cost the relayer, priced before it signs. */
@Injectable()
export class AccountRent {
    constructor(private readonly chain: ChainReader) {}

    /** Rent of each listed account that doesn't exist yet; Token-2022 ones sized by their mint's extensions. */
    async missing(
        network: Network,
        atas: readonly CreatedAta[],
    ): Promise<bigint> {
        if (atas.length === 0) return 0n;
        const rpc = this.chain.on(network);
        const existing = await rpc.run((c) =>
            c.getMultipleAccountsInfo(atas.map(({ ata }) => ata)),
        );
        const rents = await Promise.all(
            atas
                .filter((_, i) => existing[i] === null)
                .map(async ({ mint, tokenProgram }) => {
                    const space = tokenProgram.equals(TOKEN_2022_PROGRAM_ID)
                        ? token2022AtaSpace(
                              await rpc.run((c) =>
                                  getMint(c, mint, undefined, tokenProgram),
                              ),
                          )
                        : ACCOUNT_SIZE;
                    return this.chain.rentExemptMinimum(space, network);
                }),
        );
        return rents.reduce((sum, lamports) => sum + lamports, 0n);
    }
}
