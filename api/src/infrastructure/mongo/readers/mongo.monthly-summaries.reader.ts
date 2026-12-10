import { Collection, ObjectId } from 'mongodb';
import type {
    MonthlySummariesReader,
    MonthlySummary,
} from '../../../application/readers/transaction/monthly-summaries.reader.js';
import type { Transaction } from '../../../domain/entities/transaction.js';
import type { MongoTransactionDocument } from '../documents/mongo.transaction.document.js';

// What the aggregation below produces: one document per month, its totals already summed
type MongoMonthlySummaryResult = {
    // The month ("2026-12"): $group always puts its key in _id, the identifier of each document it produces, which can
    // be of any type
    _id: string;
    incomes: number;
    needs: number;
    wants: number;
    investments: number;
};

// The sum of the amounts of the transactions matching a condition, 0 for the others
const sumWhere = (condition: object) => ({ $sum: { $cond: [condition, '$amount', 0] } });

export class MongoMonthlySummariesReader implements MonthlySummariesReader {
    constructor(private transactionCollection: Collection<MongoTransactionDocument>) {}

    findManyByUserIdAndMonthRange = async (
        userId: Transaction['userId'],
        from: Temporal.PlainYearMonth,
        to: Temporal.PlainYearMonth,
    ): Promise<MonthlySummary[]> => {
        if (!ObjectId.isValid(userId)) return [];

        // From the first day of the first month, up to the first day of the month after the last: ISO dates sort like
        // strings
        const start = from.toPlainDate({ day: 1 }).toString();
        const end = to.add({ months: 1 }).toPlainDate({ day: 1 }).toString();

        // One group per month, summed by the store rather than loaded transaction by transaction. The month is the
        // start of the ISO date, which sorts like the months too
        const results = await this.transactionCollection
            .aggregate<MongoMonthlySummaryResult>([
                { $match: { userId: new ObjectId(userId), date: { $gte: start, $lt: end } } },
                {
                    $group: {
                        _id: { $substrBytes: ['$date', 0, 7] },
                        incomes: sumWhere({ $eq: ['$kind.type', 'income'] }),
                        needs: sumWhere({ $eq: ['$kind.category', 'need'] }),
                        wants: sumWhere({ $eq: ['$kind.category', 'want'] }),
                        investments: sumWhere({ $eq: ['$kind.type', 'investment'] }),
                    },
                },
                { $sort: { _id: 1 } },
            ])
            .toArray();

        return results.map((result) => ({
            month: Temporal.PlainYearMonth.from(result._id),
            incomes: result.incomes,
            needs: result.needs,
            wants: result.wants,
            investments: result.investments,
        }));
    };
}
