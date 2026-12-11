import type { User } from '../../../domain/entities/user.js';
import type { MonthlySummariesReader } from '../../readers/transaction/monthly-summaries.reader.js';

// Ten years: more than any screen shows at once, and a bound on what one request can make the store sum up
const MAX_MONTHS = 120;

export class GetMonthlySummariesQuery {
    constructor(private monthlySummariesReader: MonthlySummariesReader) {}

    // From the first month to the last, both included: the last can't come before the first, and the range can't span
    // more than MAX_MONTHS
    execute = async (userId: User['id'], from: Temporal.PlainYearMonth, to: Temporal.PlainYearMonth) => {
        if (
            Temporal.PlainYearMonth.compare(from, to) > 0 ||
            from.until(to, { largestUnit: 'months' }).months + 1 > MAX_MONTHS
        ) {
            return [null, 'MONTH_RANGE_INVALID'] as const;
        }

        const summaries = await this.monthlySummariesReader.findManyByUserIdAndMonthRange(userId, from, to);

        return [summaries, null] as const;
    };
}
