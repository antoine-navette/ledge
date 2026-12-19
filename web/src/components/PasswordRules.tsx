import { Check, Circle, X } from 'lucide-react';
import { User } from '../entities/User.ts';
import { useLocale } from '../hooks/useLocale.ts';

type Props = {
    // The field's aria-describedby points to it once the form refused the password
    id: string;
    password: string;
    // Unmet rules turn from gray to red once a submit was tried, like the other fields' messages
    isSubmitted: boolean;
};

// Under a field where a password is chosen: each rule, ticked off as it is typed, rather than a sentence listing them
// all and a single message when one is missed
const PasswordRules = ({ id, password, isSubmitted }: Props) => {
    const { t } = useLocale();

    return (
        <ul id={id} className="mt-2 space-y-1 text-xs">
            {User.PASSWORD_RULES.map((rule) => {
                const isMet = rule.test(password);

                return (
                    <li
                        key={rule.id}
                        className={`flex items-center gap-1.5 ${isMet ? 'text-green-600' : isSubmitted ? 'text-red-600' : 'text-gray-500'}`}
                    >
                        {isMet ? <Check size={14} /> : isSubmitted ? <X size={14} /> : <Circle size={14} />}
                        {t.passwordRules[rule.id]}
                    </li>
                );
            })}
        </ul>
    );
};

export default PasswordRules;
