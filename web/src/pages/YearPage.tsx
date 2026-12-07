import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import DateNavigator from '../components/DateNavigator';
import ErrorPage from './ErrorPage.tsx';
import { useLocale } from '../hooks/useLocale.ts';
import { CalendarDate } from '../value-objects/CalendarDate.ts';

const YearPage = () => {
    const navigate = useNavigate();
    const params = useParams();
    const { formatMonthName } = useLocale();

    const today = CalendarDate.today();
    const year = CalendarDate.parseYear(params.year);

    // Not a year at all: this page doesn't exist. A real year out of range is a plausible navigation instead
    if (year === null) {
        return <ErrorPage code="ROUTE_NOT_FOUND" />;
    }

    if (!CalendarDate.isSelectableYear(year)) {
        return <Navigate to="/" replace />;
    }

    return (
        <div className="flex flex-col flex-1 items-center p-4">
            <h1 className="text-3xl font-bold mb-6 text-gray-800">Ledge</h1>

            <DateNavigator
                label={String(year)}
                onPrev={() => navigate(CalendarDate.yearPath(year - 1))}
                onToday={() => navigate(CalendarDate.yearPath(today.year))}
                onNext={() => navigate(CalendarDate.yearPath(year + 1))}
                isPrevDisabled={!CalendarDate.isSelectableYear(year - 1)}
                isTodayDisabled={year === today.year}
                isNextDisabled={!CalendarDate.isSelectableYear(year + 1)}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 w-full max-w-3xl">
                {Array.from({ length: 12 }, (_, i) => i + 1).map((month) => {
                    if (!CalendarDate.isSelectableMonth({ year, month })) {
                        return (
                            <div
                                key={month}
                                aria-disabled="true"
                                className="rounded-lg p-6 w-full h-24 flex items-center justify-center text-center font-medium shadow-sm select-none border bg-gray-50 border-gray-200 text-gray-400"
                            >
                                {formatMonthName(month)}
                            </div>
                        );
                    }

                    return (
                        <Link
                            key={month}
                            to={CalendarDate.monthPath({ year, month })}
                            className="w-full focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-lg"
                        >
                            <div
                                className={`rounded-lg p-6 w-full h-24 flex items-center justify-center text-center font-medium transition shadow-sm select-none border ${
                                    CalendarDate.isSameMonth({ year, month }, today)
                                        ? 'bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100 hover:border-blue-300'
                                        : 'bg-white border-gray-200 text-gray-700 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-900'
                                }`}
                            >
                                {formatMonthName(month)}
                            </div>
                        </Link>
                    );
                })}
            </div>
        </div>
    );
};

export default YearPage;
