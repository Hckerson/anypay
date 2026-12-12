import { Injectable } from '@nestjs/common';
import { ACCOUNT_SIZE, NATIVE_MINT } from '@solana/spl-token';
import { PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { SYSTEM_ACCOUNT_SPACE } from '../../../common/enums/checkout';
import { Network } from '../../../../generated/prisma/enums';
import {
    type Shortfall,
    devnetSolShortfall,
    devnetTokenShortfall,
    sponsoredShortfall,
} from '../../../lib/funding';
import { ChainReader } from '../settlement/chain-reader.service';

const { DEVNET } = Network;

const refuse = (shortfall: Shortfall): void => {
    if (shortfall) throw new PayError(shortfall);
};

@Injectable()
export class FundingService {
    constructor(private readonly settlement: ChainReader) {}

    /**
     * Devnet: refuses up front what would otherwise fail on-chain after the buyer signs.
     * Sponsored, `amount` is the bill + reimbursement and only the token balance counts.
     * Resolves to the rent the buyer pays for the vendor's new token account (0 sponsored or SOL).
     */
    async assertFundable(
        owner: PublicKey,
        destination: PublicKey,
        mint: PublicKey,
        amount: bigint,
        sponsored: boolean,
    ): Promise<bigint> {
        const { settlement } = this;
        if (sponsored) {
            // A buyer paying in SOL can pay its own fee; sponsoring is for wallets without SOL.
            if (mint.equals(NATIVE_MINT)) {
                throw new PayError(PayErrorCode.VALIDATION);
            }
            const tokens = await settlement.balanceOf(owner, mint, DEVNET);
            refuse(sponsoredShortfall({ tokens, amount }));
            return 0n;
        }
        if (mint.equals(NATIVE_MINT)) {
            const [lamports, vendorLamports, rent] = await Promise.all([
                settlement.balanceOf(owner, NATIVE_MINT, DEVNET),
                settlement.balanceOf(destination, NATIVE_MINT, DEVNET),
                settlement.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
            ]);
            refuse(
                devnetSolShortfall({
                    lamports,
                    amount,
                    vendorLamports,
                    rentExempt: rent,
                }),
            );
            return 0n;
        }
        const [tokens, lamports, vendorHasAccount, payerRent] =
            await Promise.all([
                settlement.balanceOf(owner, mint, DEVNET),
                settlement.balanceOf(owner, NATIVE_MINT, DEVNET),
                settlement.hasTokenAccount(destination, mint, DEVNET),
                settlement.rentExemptMinimum(SYSTEM_ACCOUNT_SPACE, DEVNET),
            ]);
        const vendorAtaRent = vendorHasAccount
            ? 0n
            : await settlement.rentExemptMinimum(ACCOUNT_SIZE, DEVNET);
        refuse(
            devnetTokenShortfall({
                tokens,
                lamports,
                amount,
                vendorAtaRent,
                rentExempt: payerRent,
            }),
        );
        return vendorAtaRent;
    }
}
