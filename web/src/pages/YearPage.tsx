import { useEffect, useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import DateNavigator from '../components/DateNavigator';
import ErrorPage from './ErrorPage.tsx';
import { useLocale } from '../hooks/useLocale.ts';
import { Transaction } from '../entities/Transaction.ts';
import { monthPath, parseYear, yearPath } from '../routes.ts';
import { MonthlySummary } from '../entities/MonthlySummary.ts';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { getMonthlySummaries } from '../services/transaction.ts';

const YearPage = () => {
    const navigate = useNavigate();
    const params = useParams();
    const { t, formatAmount, formatMonthName } = useLocale();

    const today = Temporal.Now.plainDateISO();
    // Before the hooks, which the early returns below can't precede: null when the URL isn't a year
    const year = parseYear(params.year);

    const [state, setState] = useState<
        | { status: 'loading' }
        | { status: 'success'; summaries: MonthlySummary[] }
        | { status: 'error'; code: ErrorCode }
    >({ status: 'loading' });

    useEffect(() => {
        // Not a year that can be browsed: the page shows an error or redirects below, with nothing to load
        if (year === null || !Transaction.isSelectableYear(year)) return;

        let ignore = false; // The answer of a year left in the meantime is ignored

        const fetchData = async () => {
            setState({ status: 'loading' });

            const [summaries, code] = await getMonthlySummaries(
                Temporal.PlainYearMonth.from({ year, month: 1 }),
                Temporal.PlainYearMonth.from({ year, month: 12 }),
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
    }, [year]);

    // Not a year at all: this page doesn't exist. A real year out of range is a plausible navigation instead
    if (year === null) {
        return <ErrorPage code="ROUTE_NOT_FOUND" />;
    }

    if (!Transaction.isSelectableYear(year)) {
        return <Navigate to="/" replace />;
    }

    const months = Array.from({ length: 12 }, (_, i) => Temporal.PlainYearMonth.from({ year, month: i + 1 }));

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Ledge</h1>

            <DateNavigator
                label={String(year)}
                onPrev={() => navigate(yearPath(year - 1))}
                onToday={() => navigate(yearPath(today.year))}
                onNext={() => navigate(yearPath(year + 1))}
                isPrevDisabled={!Transaction.isSelectableYear(year - 1)}
                isTodayDisabled={year === today.year}
                isNextDisabled={!Transaction.isSelectableYear(year + 1)}
            />

            {state.status === 'error' && <p className="text-red-600 mb-4">{t.errors.messages[state.code]}</p>}

            {/* Three columns from the smallest screens, so that the whole year fits on a phone without scrolling */}
            <div className="grid grid-cols-3 md:grid-cols-4 gap-2 sm:gap-4 w-full max-w-3xl">
                {months.map((month) => {
                    if (!Transaction.isSelectableMonth(month)) {
                        return (
                            <div
                                key={month.month}
                                aria-disabled="true"
                                className="rounded-lg p-2 sm:p-4 w-full h-20 sm:h-24 text-sm sm:text-base flex items-center justify-center text-center font-medium shadow-sm select-none border bg-gray-50 border-gray-200 text-gray-400"
                            >
                                {formatMonthName(month)}
                            </div>
                        );
                    }

                    // Only the months with at least one transaction have a summary: the others show their name alone
                    const summary =
                        state.status === 'success' ? state.summaries.find((s) => s.month.equals(month)) : undefined;
                    const savings = summary ? MonthlySummary.savings(summary) : null;

                    return (
                        <Link
                            key={month.month}
                            to={monthPath(month)}
                            className="w-full focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg"
                        >
                            <div
                                className={`rounded-lg p-2 sm:p-4 w-full h-20 sm:h-24 text-sm sm:text-base flex flex-col items-center justify-center gap-1 text-center font-medium transition shadow-sm select-none border ${
                                    month.equals(today.toPlainYearMonth())
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300'
                                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900'
                                }`}
                            >
                                {formatMonthName(month)}
                                {savings !== null && (
                                    <span
                                        title={t.month.savings}
                                        className={`text-xs sm:text-sm ${savings > 0 ? 'text-green-700' : savings < 0 ? 'text-red-700' : 'text-gray-500'}`}
                                    >
                                        {formatAmount(savings)}
                                    </span>
                                )}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default YearPage;
