import type { Db } from 'mongodb';

// Transaction dates become ISO strings, "2026-12-07", instead of { year, month, day }: they sort like dates, so a month
// is a range of strings, and they are what Temporal.PlainDate reads and writes. Only the dates still stored as objects
// are converted, so running it again changes nothing
export const up = async (db: Db) => {
    await db.collection('transactions').updateMany({ date: { $type: 'object' } }, [
        {
            $set: {
                // Through a Date at midnight UTC, the only way to get the zero-padded month and day
                date: {
                    $dateToString: {
                        date: { $dateFromParts: { year: '$date.year', month: '$date.month', day: '$date.day' } },
                        format: '%Y-%m-%d',
                    },
                },
            },
        },
    ]);

    if (await db.collection('transactions').indexExists('userId_1_date.year_1_date.month_1')) {
        await db.collection('transactions').dropIndex('userId_1_date.year_1_date.month_1');
    }
    await db.collection('transactions').createIndex({ userId: 1, date: 1 });
};
