import { Injectable, Logger } from '@nestjs/common';
import {
    type AddressLookupTableAccount,
    PACKET_DATA_SIZE,
    PublicKey,
    type TransactionInstruction,
    TransactionMessage,
    VersionedTransaction,
} from '@solana/web3.js';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { MainnetConnection } from './mainnet-connection';
import { isInsufficientFunds } from './rpc-errors';

export interface ResolvedTables {
    tables: AddressLookupTableAccount[];
    blockhash: string;
    lastValidBlockHeight: number;
}

/** Mainnet v0 plumbing shared by the payment builders: tables, packet-size compile, simulation. */
@Injectable()
export class MainnetCompiler {
    private readonly logger = new Logger(MainnetCompiler.name);

    constructor(private readonly mainnet: MainnetConnection) {}

    /** A fresh blockhash and the route's lookup tables; ROUTE_UNAVAILABLE if one is missing or deactivated. */
    async resolve(tableAddresses: string[]): Promise<ResolvedTables> {
        const { tables, blockhash, lastValidBlockHeight } =
            await this.mainnet.run(async (connection) => {
                const [latest, ...lookups] = await Promise.all([
                    connection.getLatestBlockhash(),
                    ...tableAddresses.map((address) =>
                        connection.getAddressLookupTable(
                            new PublicKey(address),
                        ),
                    ),
                ]);
                return {
                    ...latest,
                    tables: lookups.map(({ value }) => value),
                };
            });
        const active = tables.filter(
            (table): table is AddressLookupTableAccount =>
                table?.isActive() ?? false,
        );
        if (active.length !== tables.length) {
            this.logger.warn('jupiter lookup table missing or deactivated');
            throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
        }
        return { tables: active, blockhash, lastValidBlockHeight };
    }

    /** The v0 transaction if it fits one packet; null when it doesn't, so a smaller route can be tried. */
    compile(
        payer: PublicKey,
        blockhash: string,
        instructions: TransactionInstruction[],
        tables: AddressLookupTableAccount[],
    ): VersionedTransaction | null {
        try {
            const transaction = new VersionedTransaction(
                new TransactionMessage({
                    payerKey: payer,
                    recentBlockhash: blockhash,
                    instructions,
                }).compileToV0Message(tables),
            );
            const size = transaction.serialize().length;
            if (size <= PACKET_DATA_SIZE) return transaction;
            this.logger.warn(`mainnet payment tx is ${size} bytes`);
        } catch (error) {
            // web3.js throws while encoding a message past the packet buffer.
            const reason = error instanceof Error ? error.message : 'unknown';
            this.logger.warn(`mainnet payment tx did not compile: ${reason}`);
        }
        return null;
    }

    /** Resolves the route's tables and compiles; null when it doesn't fit one packet. */
    async compileRoute(
        payer: PublicKey,
        instructions: TransactionInstruction[],
        tableAddresses: string[],
    ): Promise<{
        transaction: VersionedTransaction;
        resolved: ResolvedTables;
    } | null> {
        const resolved = await this.resolve(tableAddresses);
        const transaction = this.compile(
            payer,
            resolved.blockhash,
            instructions,
            resolved.tables,
        );
        return transaction && { transaction, resolved };
    }

    /** A route-less transaction (no lookup tables) that must fit one packet, else ROUTE_UNAVAILABLE. */
    async compileDirect(
        payer: PublicKey,
        instructions: TransactionInstruction[],
    ): Promise<{
        transaction: VersionedTransaction;
        resolved: ResolvedTables;
    }> {
        const resolved = await this.resolve([]);
        const transaction = this.compile(
            payer,
            resolved.blockhash,
            instructions,
            resolved.tables,
        );
        if (!transaction) throw new PayError(PayErrorCode.ROUTE_UNAVAILABLE);
        return { transaction, resolved };
    }

    /**
     * Compute units the unsigned transaction uses. Doubles as a preflight: a buyer short
     * of the input token is INSUFFICIENT_BALANCE, any other failure SIMULATION_FAILED.
     */
    async unitsUsed(transaction: VersionedTransaction): Promise<number> {
        const { value } = await this.mainnet.run((c) =>
            c.simulateTransaction(transaction, {
                sigVerify: false,
                replaceRecentBlockhash: true,
                commitment: 'confirmed',
            }),
        );
        if (value.err === null && value.unitsConsumed !== undefined) {
            return value.unitsConsumed;
        }
        const errKind = typeof value.err === 'string' ? value.err : undefined;
        throw new PayError(
            isInsufficientFunds({ errKind, text: value.logs ?? [] })
                ? PayErrorCode.INSUFFICIENT_BALANCE
                : PayErrorCode.SIMULATION_FAILED,
        );
    }
}
