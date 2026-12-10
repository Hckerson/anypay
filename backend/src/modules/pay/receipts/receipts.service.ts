import { Injectable } from '@nestjs/common';
import { PayError } from '../../../common/errors/pay.error';
import { PayErrorCode } from '../../../common/enums/pay';
import { FX_RATE_SCALE } from '../../../common/enums/money';
import { InvoiceRepo } from '../../../common/repos/invoice.repo';
import { ReceiptResponse, ReceiptRow, receiptSelect } from './dto';

const toReceipt = (row: ReceiptRow): ReceiptResponse => ({
    id: row.id,
    status: row.status,
    network: row.network,
    fiatCurrency: row.fiatCurrency,
    fiatMinor: row.fiatMinor.toString(),
    fxRateScaled: row.fxRateScaled.toString(),
    fxRateScale: FX_RATE_SCALE,
    usdcTargetMinor: row.usdcTargetMinor.toString(),
    usdcReceivedMinor: row.usdcReceivedMinor.toString(),
    overpayMinor: row.receipt?.overpayMinor.toString() ?? null,
    verifiedAt: row.paidAt,
    payments: row.payments.map((p) => ({
        mint: p.quote.mint,
        symbol: p.quote.symbol,
        decimals: p.quote.decimals,
        inBaseUnits: (p.inBaseUnits ?? p.quote.inBaseUnits).toString(),
        usdcDeltaMinor: p.usdcDeltaMinor?.toString() ?? null,
        signature: p.signature,
        status: p.status,
    })),
});

/** Read-only: status is written by the verifier alone (INV-4). */
@Injectable()
export class ReceiptsService {
    constructor(private readonly invoiceRepo: InvoiceRepo) {}

    async findOne(intentId: string): Promise<ReceiptResponse> {
        const row = await this.invoiceRepo.findUnique({
            where: { id: intentId },
            select: receiptSelect,
        });
        if (!row) throw new PayError(PayErrorCode.NOT_FOUND);
        return toReceipt(row);
    }
}
