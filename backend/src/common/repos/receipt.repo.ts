import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { RepoError } from '../errors/repo.error';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class ReceiptRepo {
    constructor(private readonly prisma: PrismaService) {}

    /** Writes the intent's PAID transition and its receipt atomically. */
    async createWithIntentUpdate(
        intent: Prisma.PaymentIntentUpdateArgs,
        receipt: Prisma.ReceiptCreateArgs,
    ): Promise<void> {
        try {
            await this.prisma.$transaction([
                this.prisma.paymentIntent.update(intent),
                this.prisma.receipt.create(receipt),
            ]);
        } catch (error) {
            throw new RepoError(
                'Failed to write receipt',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }
}
