import { useState, FormEvent } from 'react';
import { createTransaction, updateTransaction } from '../services/transaction.ts';
import type { Transaction } from '../entities/Transaction';
import Modal from '../components/Modal.tsx';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

type Category = Extract<Transaction['kind'], { type: 'expense' }>['category'];

// A Record, so that a new category without a color fails the build. Full class names, so that Tailwind finds them. The
// same colors as the badges of the list
const CATEGORY_COLORS: Record<Category, string> = {
    need: 'bg-blue-500',
    want: 'bg-red-500',
    investment: 'bg-green-500',
};

interface Props {
    onClose: () => void;
    transaction: Transaction | null;
    type: Transaction['kind']['type'];
    year: number;
    month: number;
    onUpsert: (transaction: Transaction) => void;
}

const UpsertTransactionModal = ({ onClose, transaction, type, year, month, onUpsert }: Props) => {
    const { t, currencySymbol, decimalSeparator } = useLocale();

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });

    // The page sets the year and the month, so only the day is chosen: up to the last day of the month (day 0 of the
    // next one), or today in the current month. Read in local time, which is the user's
    const now = new Date();
    const isCurrentMonth = year === now.getFullYear() && month === now.getMonth() + 1;
    const lastDay = isCurrentMonth ? now.getDate() : new Date(year, month, 0).getDate();
    const days = Array.from({ length: lastDay }, (_, index) => index + 1);

    const [form, setForm] = useState({
        name: transaction ? transaction.name : '',
        // With 2 decimals like in the list, and the locale's decimal separator, as the user could type it
        amount: transaction ? (transaction.amount / 100).toFixed(2).replace('.', decimalSeparator) : '',
        // null only until one is chosen: an expense can't be sent without it
        category: transaction && transaction.kind.type === 'expense' ? transaction.kind.category : null,
        day: transaction ? String(transaction.date.day) : '',
    });

    // What would be sent, derived on each render: compared to the transaction below, then sent as is
    // The API refuses surrounding spaces, which mobile keyboards often add after the last word
    const name = form.name.trim();
    // Typed in units, with at most 2 decimals after a dot or a comma. Rounded since the product is computed in binary:
    // 542.42 * 100 gives 54241.99999999999
    const amount = Math.round(Number(form.amount.replace(',', '.')) * 100);
    const day = Number(form.day);

    // Only when editing, like the preferences of the profile: a request without any change would be useless. Compared on
    // what would be sent rather than on what is typed, so that 1,23 instead of 1.23 or a space after the name is no change
    const isUnchanged =
        transaction !== null &&
        name === transaction.name &&
        amount === transaction.amount &&
        day === transaction.date.day &&
        (transaction.kind.type === 'income' || form.category === transaction.kind.category);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        // Can't happen: the browser requires a category before submitting
        const kind =
            type === 'income'
                ? ({ type } as const)
                : form.category
                  ? ({ type, category: form.category } as const)
                  : null;
        if (!kind) return;

        setState({ status: 'loading' });

        const date = { year, month, day };
        const [upserted, code] = transaction
            ? await updateTransaction(transaction.id, name, amount, kind, date)
            : await createTransaction(name, amount, kind, date);
        if (code) {
            setState({ status: 'error', code });
            return;
        }

        onUpsert(upserted);
        onClose();
    };

    return (
        <Modal
            onClose={onClose}
            title={transaction ? t.transaction.types[type].editTitle : t.transaction.types[type].addTitle}
        >
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label
                        className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                        htmlFor="day"
                    >
                        {t.upsertTransaction.day}
                    </label>
                    <select
                        id="day"
                        value={form.day}
                        onChange={(e) => setForm((prev) => ({ ...prev, day: e.target.value }))}
                        className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300"
                        required
                    >
                        <option value="" disabled>
                            {t.upsertTransaction.selectDay}
                        </option>
                        {days.map((day) => (
                            <option key={day} value={day}>
                                {day}
                            </option>
                        ))}
                    </select>
                </div>

                <div>
                    <label
                        className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                        htmlFor="name"
                    >
                        {t.upsertTransaction.name}
                    </label>
                    <input
                        id="name"
                        autoFocus
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300"
                        required
                        // At least one visible character, so a name made of spaces only is refused before sending
                        pattern=".*\S.*"
                        maxLength={99}
                    />
                </div>

                <div>
                    <label
                        className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                        htmlFor="amount"
                    >
                        {t.upsertTransaction.amount(currencySymbol)}
                    </label>
                    <input
                        id="amount"
                        // A text input, since a number input lets letters through and can't limit the decimals as
                        // they are typed. Mobile keyboards still show digits
                        type="text"
                        inputMode="decimal"
                        value={form.amount}
                        onChange={(e) => {
                            const value = e.target.value;
                            // Digits only, with a dot or a comma and at most 2 decimals, whatever the locale: with no
                            // thousands separator allowed, the only one can only be the decimal one. 9 digits before it
                            // keep the amount within the API's maximum (999999999.99). Any other keystroke is ignored
                            if (!/^\d{0,9}([.,]\d{0,2})?$/.test(value)) return;
                            setForm((prev) => ({ ...prev, amount: value }));
                        }}
                        className="w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300"
                        required
                        // At least one non-zero digit, so that 0 is refused before sending (the minimum is 0.01)
                        pattern=".*[1-9].*"
                    />
                </div>

                {type === 'expense' && (
                    // Radio buttons, styled as pills of the category's color: one choice, required, which the browser
                    // validates like the other fields, and the arrow keys move through
                    <fieldset>
                        <legend className="block text-sm font-medium mb-2 text-gray-700 select-none">
                            {t.upsertTransaction.category}
                        </legend>
                        <div className="flex gap-2 flex-wrap">
                            {(Object.keys(CATEGORY_COLORS) as Category[]).map((category) => (
                                <label key={category} className="relative">
                                    {/* Transparent rather than hidden: a hidden field can't take the focus, so the
                                        browser would refuse to submit without showing why. A dot at the bottom of the
                                        pill, which the browser's message points to, so that it shows below the pills
                                        rather than over them */}
                                    <input
                                        type="radio"
                                        name="category"
                                        value={category}
                                        checked={form.category === category}
                                        onChange={() => setForm((prev) => ({ ...prev, category }))}
                                        required
                                        className="peer absolute bottom-0 size-px opacity-0 pointer-events-none"
                                    />
                                    <span
                                        className={`block px-3 py-1 rounded-full text-white text-sm cursor-pointer transition select-none ${CATEGORY_COLORS[category]} opacity-40 hover:opacity-70 peer-checked:opacity-100 peer-checked:hover:opacity-100 peer-checked:ring-2 peer-checked:ring-offset-1 peer-checked:ring-gray-300 peer-focus-visible:ring-2 peer-focus-visible:ring-offset-1 peer-focus-visible:ring-blue-500`}
                                    >
                                        {t.transaction.categories[category]}
                                    </span>
                                </label>
                            ))}
                        </div>
                    </fieldset>
                )}

                {state.status === 'error' && (
                    <div className="p-3 rounded bg-red-50 text-red-600 text-sm text-center border border-red-100">
                        {t.errors.messages[state.code]}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={state.status === 'loading' || isUnchanged}
                    className={`w-full text-white font-semibold px-4 py-2 rounded text-sm disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer transition select-none bg-blue-600 hover:bg-blue-700
                        `}
                >
                    {state.status === 'loading'
                        ? t.common.saving
                        : transaction
                          ? t.upsertTransaction.update
                          : t.upsertTransaction.add}
                </button>
            </form>
        </Modal>
    );
};

export default UpsertTransactionModal;
