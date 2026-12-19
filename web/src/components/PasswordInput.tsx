import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useLocale } from '../hooks/useLocale.ts';

type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    // Tells password managers whether to fill a saved password or offer to generate one
    autoComplete: 'current-password' | 'new-password';
    // The id of the message under it when the form refused it, null otherwise
    errorId?: string | null;
};

// With a button to show what was typed, rather than a second field to type it again: a typo can be seen before
// submitting
const PasswordInput = ({ id, value, onChange, autoComplete, errorId = null }: Props) => {
    const { t } = useLocale();

    const [isVisible, setIsVisible] = useState(false);

    return (
        <div className="relative">
            <input
                type={isVisible ? 'text' : 'password'}
                id={id}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                autoComplete={autoComplete}
                aria-invalid={errorId !== null}
                aria-describedby={errorId ?? undefined}
                className={`block w-full pl-3 pr-10 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors ${errorId ? 'border-red-500' : 'border-gray-300'}`}
            />
            <button
                type="button"
                onClick={() => setIsVisible((prev) => !prev)}
                aria-label={isVisible ? t.common.hidePassword : t.common.showPassword}
                aria-pressed={isVisible}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 hover:text-gray-700 cursor-pointer"
            >
                {isVisible ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
        </div>
    );
};

export default PasswordInput;
