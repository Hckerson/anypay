import { Module } from '@nestjs/common';
import { RoutingModule } from '../routing/routing.module';
import { AccountRent } from './account-rent';
import { AtomicSwapBuilder } from './atomic-swap.builder';
import { ExactLegBuilder } from './exact-leg.builder';
import { ChainReader } from './chain-reader.service';
import { DevnetConnection } from './devnet-connection';
import { MainnetCompiler } from './mainnet-compiler';
import { MainnetConnection } from './mainnet-connection';
import { MainnetSwapBuilder } from './mainnet-swap.builder';
import { RelayerCap } from './relayer-cap';
import { RelayerService } from './relayer.service';
import { SettlementService } from './settlement.service';
import { SwapAssembler } from './swap.assembler';
import { SponsoredSwapBuilder } from './sponsored-swap.builder';
import { SponsoredBuilder } from './sponsored.builder';
import { SwapLadder } from './swap-ladder';

@Module({
    imports: [RoutingModule],
    providers: [
        SettlementService,
        ChainReader,
        DevnetConnection,
        MainnetConnection,
        MainnetCompiler,
        AccountRent,
        SwapLadder,
        MainnetSwapBuilder,
        SponsoredBuilder,
        SwapAssembler,
        SponsoredSwapBuilder,
        AtomicSwapBuilder,
        ExactLegBuilder,
        RelayerCap,
        RelayerService,
    ],
    exports: [
        SettlementService,
        ChainReader,
        DevnetConnection,
        MainnetConnection,
        MainnetSwapBuilder,
        SponsoredBuilder,
        SponsoredSwapBuilder,
        AtomicSwapBuilder,
        ExactLegBuilder,
        RelayerService,
        RelayerCap,
    ],
})
export class SettlementModule {}
