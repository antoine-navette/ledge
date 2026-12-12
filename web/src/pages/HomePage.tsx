import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import BreakdownBar from '../components/BreakdownBar.tsx';
import { useLocale } from '../hooks/useLocale.ts';
import { monthPath, yearPath } from '../routes.ts';
import { MonthlySummary } from '../entities/MonthlySummary.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { getMonthlySummaries } from '../services/transaction.ts';

// The way into the current month and the current year, always at the same place whatever the month, with what they
// amount to so far
const HomePage = () => {
    const { t, formatAmount, formatMonthName } = useLocale();

    const currentMonth = Temporal.Now.plainDateISO().toPlainYearMonth();
    const january = Temporal.PlainYearMonth.from({ year: currentMonth.year, month: 1 });

    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'success'; summaries: MonthlySummary[] }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'loading' });

    // Keys rather than the months themselves, which are new objects on every render
    const fromKey = january.toString();
    const toKey = currentMonth.toString();

    useEffect(() => {
        let ignore = false;

        const fetchData = async () => {
            // The year so far, which holds the current month too
            const [summaries, code] = await getMonthlySummaries(
                Temporal.PlainYearMonth.from(fromKey),
                Temporal.PlainYearMonth.from(toKey),
            );
            if (ignore) return;
            if (code) {
                setState({ status: 'error', code });
                return;
            }

            setState({ status: 'success', summaries });
        };

        void fetchData();

        return () => {
            ignore = true;
        };
    }, [fromKey, toKey]);

    // Only the months with at least one transaction have a summary
    const monthSummary =
        state.status === 'success' ? (state.summaries.find((s) => s.month.equals(currentMonth)) ?? null) : null;
    const yearTotals =
        state.status === 'success' && state.summaries.length > 0 ? MonthlySummary.total(state.summaries) : null;

    const cards = [
        {
            key: 'month',
            to: monthPath(currentMonth),
            caption: t.home.thisMonth,
            title: `${formatMonthName(currentMonth)} ${currentMonth.year}`,
            savingsLabel: t.month.savings,
            totals: monthSummary,
        },
        {
            key: 'year',
            to: yearPath(currentMonth.year),
            caption: t.home.thisYear,
            title: String(currentMonth.year),
            savingsLabel: t.home.savingsSinceJanuary,
            totals: yearTotals,
        },
    ];

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Ledge</h1>

            {state.status === 'error' && <p className="text-red-600 mb-4">{t.errors.messages[state.code]}</p>}

            <div className="flex flex-col gap-4 w-full max-w-xl">
                {/* Links whatever the request: only their amounts wait for it */}
                {cards.map((card) => {
                    const savings = card.totals ? MonthlySummary.savings(card.totals) : null;

                    return (
                        <Link
                            key={card.key}
                            to={card.to}
                            className="bg-white shadow-md rounded-lg p-6 border border-transparent hover:border-gray-300 transition focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                            <p className="text-sm text-gray-500">{card.caption}</p>
                            <h2 className="text-xl font-semibold text-gray-800">{card.title}</h2>

                            {state.status === 'loading' && (
                                <p className="mt-3 text-sm text-gray-500">{t.common.loading}</p>
                            )}

                            {state.status === 'success' && card.totals === null && (
                                <p className="mt-3 text-sm text-gray-500">{t.home.noTransactions}</p>
                            )}

                            {card.totals && savings !== null && (
                                <>
                                    <p className="mt-3 flex justify-between gap-4 text-sm text-gray-600">
                                        {card.savingsLabel}
                                        <span
                                            className={`font-semibold ${savings > 0 ? 'text-green-700' : savings < 0 ? 'text-red-700' : 'text-gray-800'}`}
                                        >
                                            {formatAmount(savings)}
                                        </span>
                                    </p>
                                    <BreakdownBar
                                        incomes={card.totals.incomes}
                                        needs={card.totals.needs}
                                        wants={card.totals.wants}
                                    />
                                </>
                            )}
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default HomePage;
