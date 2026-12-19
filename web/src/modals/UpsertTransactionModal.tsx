import { useState, FormEvent } from 'react';
import { createTransaction, updateTransaction } from '../services/transaction.ts';
import { Transaction, type TransactionCategory } from '../entities/Transaction';
import Modal from '../components/Modal.tsx';
import FieldError from '../components/FieldError.tsx';
import type { ErrorCode } from '../services/types/ErrorCode.ts';
import { useLocale } from '../hooks/useLocale.ts';

// A Record, so that a new category without a color fails the build. Full class names, so that Tailwind finds them. The
// same colors as the category badges of the month page
const CATEGORY_COLORS: Record<TransactionCategory, string> = {
    need: 'bg-blue-500',
    want: 'bg-orange-500',
};

interface Props {
    onClose: () => void;
    transaction: Transaction | null;
    type: Transaction['kind']['type'];
    month: Temporal.PlainYearMonth;
    onUpsert: (transaction: Transaction) => void;
}

const UpsertTransactionModal = ({ onClose, transaction, type, month, onUpsert }: Props) => {
    const { t, currencySymbol, decimalSeparator } = useLocale();

    const [state, setState] = useState<
        { status: 'idle' } | { status: 'loading' } | { status: 'error'; code: ErrorCode }
    >({ status: 'idle' });
    // The errors are only shown once a submit was tried, then follow the typing: nothing is refused before the user
    // is done
    const [isSubmitted, setIsSubmitted] = useState(false);

    // The page sets the month, so only the day is chosen
    const days = Array.from({ length: Transaction.lastSelectableDay(month) }, (_, index) => index + 1);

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
    const amount = form.amount === '' ? null : Math.round(Number(form.amount.replace(',', '.')) * 100);
    const day = Number(form.day);

    // Derived on each render, like what would be sent, in the order of the fields: the first one is focused on submit.
    // The day is chosen from a list of valid days, and the category from the existing ones: only their absence remains
    const errors = {
        day: form.day === '' ? ('TRANSACTION_DATE_REQUIRED' as const) : null,
        name: Transaction.validateName(name),
        amount: Transaction.validateAmount(amount),
        category: type === 'expense' && !form.category ? ('TRANSACTION_CATEGORY_REQUIRED' as const) : null,
    };
    const shownErrors = isSubmitted ? errors : { day: null, name: null, amount: null, category: null };

    // Only when editing, like the preferences of the profile: a request without any change would be useless. Compared on
    // what would be sent rather than on what is typed, so that 1,23 instead of 1.23 or a space after the name is no change
    const isUnchanged =
        transaction !== null &&
        name === transaction.name &&
        amount === transaction.amount &&
        day === transaction.date.day &&
        (transaction.kind.type !== 'expense' || form.category === transaction.kind.category);

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();

        setIsSubmitted(true);
        // Its key is its field's id
        const invalidField = Object.entries(errors).find(([, code]) => code)?.[0];
        if (invalidField) {
            // The category's id is on its first option
            document.getElementById(invalidField)?.focus();
            return;
        }

        // Can't happen past the checks above, which TypeScript can't follow through the errors object
        const kind =
            type !== 'expense'
                ? ({ type } as const)
                : form.category
                  ? ({ type, category: form.category } as const)
                  : null;
        if (!kind || amount === null) return;

        setState({ status: 'loading' });

        // Always a day of the list above, checked above
        const date = month.toPlainDate({ day });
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
            {/* Checked by the code rather than the browser, for messages in the app's language under each field */}
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
                <div>
                    <label
                        className="block text-sm font-medium mb-1 text-gray-700 cursor-pointer select-none"
                        htmlFor="day"
                    >
                        {t.upsertTransaction.day}
                    </label>
                    <select
                        id="day"
                        // The first field: typed on the keyboard, a number picks its day (1 then 2 for the 12th). On
                        // mobile, unlike the name, it doesn't bring up the keyboard as soon as the modal opens
                        data-autofocus
                        value={form.day}
                        onChange={(e) => setForm((prev) => ({ ...prev, day: e.target.value }))}
                        aria-invalid={shownErrors.day !== null}
                        aria-describedby={shownErrors.day ? 'day-error' : undefined}
                        className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${shownErrors.day ? 'border-red-500' : 'border-gray-300'}`}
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
                    <FieldError id="day-error" message={shownErrors.day && t.validation[shownErrors.day]} />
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
                        type="text"
                        value={form.name}
                        onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                        maxLength={Transaction.NAME_MAX_LENGTH}
                        aria-invalid={shownErrors.name !== null}
                        aria-describedby={shownErrors.name ? 'name-error' : undefined}
                        className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${shownErrors.name ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    <FieldError id="name-error" message={shownErrors.name && t.validation[shownErrors.name]} />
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
                        aria-invalid={shownErrors.amount !== null}
                        aria-describedby={shownErrors.amount ? 'amount-error' : undefined}
                        className={`w-full border rounded px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${shownErrors.amount ? 'border-red-500' : 'border-gray-300'}`}
                    />
                    <FieldError id="amount-error" message={shownErrors.amount && t.validation[shownErrors.amount]} />
                </div>

                {type === 'expense' && (
                    // Radio buttons, styled as pills of the category's color: one choice, which the arrow keys move
                    // through
                    <fieldset aria-describedby={shownErrors.category ? 'category-error' : undefined}>
                        <legend className="block text-sm font-medium mb-2 text-gray-700">
                            {t.upsertTransaction.category}
                        </legend>
                        <div className="flex gap-2 flex-wrap">
                            {(Object.keys(CATEGORY_COLORS) as TransactionCategory[]).map((category) => (
                                <label key={category} className="relative">
                                    {/* Transparent rather than hidden: a hidden field can't take the focus, which the
                                        keyboard and a refused submit give it */}
                                    <input
                                        id={category === 'need' ? 'category' : undefined}
                                        type="radio"
                                        name="category"
                                        value={category}
                                        checked={form.category === category}
                                        onChange={() => setForm((prev) => ({ ...prev, category }))}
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
                        <FieldError
                            id="category-error"
                            message={shownErrors.category && t.validation[shownErrors.category]}
                        />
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
