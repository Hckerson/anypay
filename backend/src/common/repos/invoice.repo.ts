import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { RepoError } from '../errors/repo.error';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class InvoiceRepo {
    constructor(private readonly prisma: PrismaService) {}

    async findUnique<T extends Prisma.PaymentIntentFindUniqueArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentIntentFindUniqueArgs>,
    ) {
        try {
            return await this.prisma.paymentIntent.findUnique(params);
        } catch (error) {
            throw new RepoError(
                'Failed to find invoice',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async findMany<T extends Prisma.PaymentIntentFindManyArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentIntentFindManyArgs>,
    ) {
        try {
            return await this.prisma.paymentIntent.findMany(params);
        } catch (error) {
            throw new RepoError(
                'Failed to find invoices',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async create<T extends Prisma.PaymentIntentCreateArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentIntentCreateArgs>,
    ) {
        try {
            return await this.prisma.paymentIntent.create(params);
        } catch (error) {
            throw new RepoError(
                'Failed to create invoice',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async update<T extends Prisma.PaymentIntentUpdateArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentIntentUpdateArgs>,
    ) {
        try {
            return await this.prisma.paymentIntent.update(params);
        } catch (error) {
            throw new RepoError(
                'Failed to update invoice',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }
}
