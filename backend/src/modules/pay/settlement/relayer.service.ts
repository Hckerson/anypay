import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Keypair, PublicKey } from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import {
    DEFAULT_RELAYER_MIN_LAMPORTS,
    RELAYER_MIN_LAMPORTS_ENV,
    RELAYER_SECRET_KEY_ENV,
    SPONSOR_ENABLED_ENV,
} from '../../../common/enums/sponsor';
import { Network } from '../../../../generated/prisma/enums';
import { parseSecretKey } from '../../../lib/secret-key';
import { DevnetConnection } from './devnet-connection';
import { MainnetConnection } from './mainnet-connection';
import { RelayerCap } from './relayer-cap';
import {
    type Cosigned,
    type SponsoredTransaction,
    allowanceOf,
    assertWithinAllowance,
    matchesQuote,
    signAsRelayer,
    simulationError,
    simulationForm,
} from './relayer-tx';

export type { Cosigned, SponsoredTransaction } from './relayer-tx';

export interface SponsoredQuote {
    id: string;
    messageHash: string;
    owner: string;
    /** The most lamports the relayer may lose (fees, rent, tips), as its reimbursement priced. */
    allowanceLamports: bigint | null;
}

/**
 * AnyPay's relayer pays the network fee and is repaid in USDC inside the same transaction.
 * It co-signs only the exact message it quoted, after a passing simulation, within the
 * per-wallet cap and above its balance floor. It never broadcasts: submit stores the
 * payment row under the returned signature first, then sends `raw`.
 */
@Injectable()
export class RelayerService {
    private readonly logger = new Logger(RelayerService.name);
    private readonly keys = new Map<Network, Keypair>();

    constructor(
        private readonly config: ConfigService,
        private readonly devnet: DevnetConnection,
        private readonly mainnet: MainnetConnection,
        private readonly cap: RelayerCap,
    ) {}

    /** The fee payer and reimbursement owner; SPONSOR_UNAVAILABLE when sponsoring is off. */
    publicKey(network: Network): PublicKey {
        return this.keypair(network).publicKey;
    }

    /**
     * Quote-time gate: enabled, funded above the floor, and room under the wallet's cap for
     * `legs` sponsored transactions (a batch asks for all of them; nothing is counted here).
     */
    async assertCanSponsor(
        network: Network,
        owner: string,
        legs = 1,
    ): Promise<void> {
        await this.assertFloor(network);
        await this.cap.assertUnder(network, owner, legs);
    }

    async cosign(
        network: Network,
        transaction: SponsoredTransaction,
        quote: SponsoredQuote,
    ): Promise<Cosigned> {
        const relayer = this.keypair(network);
        if (!matchesQuote(transaction, quote.messageHash, relayer.publicKey)) {
            throw new PayError(PayErrorCode.VALIDATION);
        }
        const allowance = allowanceOf(quote);
        const before = await this.assertFloor(network);
        await this.cap.claim(network, quote.owner, quote.id, allowance);
        const after = await this.simulate(network, transaction);
        assertWithinAllowance(before, after, allowance);
        return signAsRelayer(transaction, relayer);
    }

    private keypair(network: Network): Keypair {
        const unavailable = new PayError(PayErrorCode.SPONSOR_UNAVAILABLE);
        if (this.config.get<boolean>(SPONSOR_ENABLED_ENV) !== true) {
            throw unavailable;
        }
        const cached = this.keys.get(network);
        if (cached) return cached;
        const secret = this.config.get<string>(RELAYER_SECRET_KEY_ENV[network]);
        if (!secret) throw unavailable;
        const keypair = parseSecretKey(secret);
        this.keys.set(network, keypair);
        return keypair;
    }

    private on(network: Network): DevnetConnection | MainnetConnection {
        return network === Network.MAINNET ? this.mainnet : this.devnet;
    }

    /** The relayer's balance, if above the floor. */
    private async assertFloor(network: Network): Promise<bigint> {
        const relayer = this.keypair(network).publicKey;
        const lamports = await this.on(network).run((c) =>
            c.getBalance(relayer, 'confirmed'),
        );
        const floor =
            this.config.get<number>(RELAYER_MIN_LAMPORTS_ENV) ??
            DEFAULT_RELAYER_MIN_LAMPORTS;
        if (lamports < floor) {
            this.logger.warn(
                `${network} relayer below floor (${lamports} < ${floor} lamports); not sponsoring`,
            );
            throw new PayError(PayErrorCode.SPONSOR_UNAVAILABLE);
        }
        return BigInt(lamports);
    }

    /** Never signs a failed simulation (it still costs the fee); the relayer's balance after, fee taken. */
    private async simulate(
        network: Network,
        transaction: SponsoredTransaction,
    ): Promise<bigint> {
        const relayer = this.keypair(network).publicKey.toBase58();
        const { value } = await this.on(network).run((c) =>
            c.simulateTransaction(simulationForm(transaction), {
                sigVerify: false,
                replaceRecentBlockhash: false,
                commitment: 'confirmed',
                accounts: { encoding: 'base64', addresses: [relayer] },
            }),
        );
        if (value.err !== null) {
            throw new PayError(simulationError(value.err, value.logs));
        }
        const after = value.accounts?.[0]; // none: the spend can't be bounded, so no signature
        if (!after) throw new PayError(PayErrorCode.SIMULATION_FAILED);
        return BigInt(after.lamports);
    }
}
