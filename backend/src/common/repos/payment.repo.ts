import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { RepoError } from '../errors/repo.error';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class PaymentRepo {
    constructor(private readonly prisma: PrismaService) {}

    async findUnique<T extends Prisma.PaymentFindUniqueArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentFindUniqueArgs>,
    ) {
        try {
            return await this.prisma.payment.findUnique(params);
        } catch (error) {
            throw new RepoError(
                'Failed to find payment',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async create<T extends Prisma.PaymentCreateArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentCreateArgs>,
    ) {
        try {
            return await this.prisma.payment.create(params);
        } catch (error) {
            throw new RepoError(
                'Failed to create payment',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async findMany<T extends Prisma.PaymentFindManyArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentFindManyArgs>,
    ) {
        try {
            return await this.prisma.payment.findMany(params);
        } catch (error) {
            throw new RepoError(
                'Failed to find payments',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async update<T extends Prisma.PaymentUpdateArgs>(
        params: Prisma.SelectSubset<T, Prisma.PaymentUpdateArgs>,
    ) {
        try {
            return await this.prisma.payment.update(params);
        } catch (error) {
            throw new RepoError(
                'Failed to update payment',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }
}
