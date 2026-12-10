import { HttpStatus, Injectable } from '@nestjs/common';
import { Prisma } from '../../../generated/prisma/client';
import { RepoError } from '../errors/repo.error';
import { PrismaService } from '../database/prisma.service';

@Injectable()
export class QuoteRepo {
    constructor(private readonly prisma: PrismaService) {}

    async findUnique<T extends Prisma.QuoteSnapshotFindUniqueArgs>(
        params: Prisma.SelectSubset<T, Prisma.QuoteSnapshotFindUniqueArgs>,
    ) {
        try {
            return await this.prisma.quoteSnapshot.findUnique(params);
        } catch (error) {
            throw new RepoError(
                'Failed to find quote',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }

    async create<T extends Prisma.QuoteSnapshotCreateArgs>(
        params: Prisma.SelectSubset<T, Prisma.QuoteSnapshotCreateArgs>,
    ) {
        try {
            return await this.prisma.quoteSnapshot.create(params);
        } catch (error) {
            throw new RepoError(
                'Failed to create quote',
                HttpStatus.INTERNAL_SERVER_ERROR,
                error,
            );
        }
    }
}
