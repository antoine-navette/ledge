import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';
import { useLocale } from '../hooks/useLocale.ts';

// The API's rule for a new password, checked by the browser before submitting: the API still checks it, and stays the
// reference. The pattern is matched against the whole value, with the v flag (hence \p{…}); the length is left to
// minLength, whose message is clearer. Here until the forms are validated in JS, when the rules move to constants/
export const NEW_PASSWORD_RULES = {
    minLength: 8,
    pattern: '(?=.*[A-Z])(?=.*[a-z])(?=.*\\d)(?=.*[^\\p{L}\\p{N}]).*',
} as const;

type Props = {
    id: string;
    value: string;
    onChange: (value: string) => void;
    // Tells password managers whether to fill a saved password or offer to generate one
    autoComplete: 'current-password' | 'new-password';
    // Only when choosing a password: logging in checks nothing, so as not to hint at the rules of an existing one
    rules?: { minLength: number; pattern: string; description: string };
};

// With a button to show what was typed, rather than a second field to type it again: a typo can be seen before
// submitting
const PasswordInput = ({ id, value, onChange, autoComplete, rules }: Props) => {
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
                minLength={rules?.minLength}
                pattern={rules?.pattern}
                // Shown by the browser with its own message when the pattern isn't matched
                title={rules?.description}
                className="block w-full pl-3 pr-10 py-2 border rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 transition-colors border-gray-300"
                required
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
