import "./InputField.css";
import { useState } from 'react';
import { Eye, EyeOff } from 'lucide-react';

interface InputFieldProps {
    label?: string;
    placeholder?: string;
    type?: string;
    value?: string;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    name?: string;
    id?: string;
    required?: boolean;
    disabled?: boolean;
    className?: string;
    error?: boolean;
    errorMessage?: string;
}

const InputField = ({
    label,
    placeholder,
    type = "text",
    value,
    onChange,
    name,
    id,
    required = false,
    disabled = false,
    className = "",
    error = false,
    errorMessage
}: InputFieldProps) => {
    const [visible, setVisible] = useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword ? (visible ? 'text' : 'password') : type;

    return (
        <div className={`input-field-container ${className}`}>
            {label && (
                <label htmlFor={id} className="input-field-label">
                    {label}
                </label>
            )}
            {error && errorMessage && (
                <p className="input-field-error-message">{errorMessage}</p>
            )}
            <div className="input-with-icon">
                <input
                    type={inputType}
                    placeholder={placeholder}
                    value={value}
                    onChange={onChange}
                    name={name}
                    id={id}
                    required={required}
                    disabled={disabled}
                    className={`input-field ${error ? "input-field-error" : ""}`}
                />

                {isPassword && (
                    <button
                        type="button"
                        aria-label={visible ? 'Verberg wachtwoord' : 'Toon wachtwoord'}
                        className="input-toggle-btn"
                        onClick={() => setVisible((v) => !v)}
                    >
                        {visible ? (
                            <EyeOff size={18} />
                        ) : (
                            <Eye size={18} />
                        )}
                    </button>
                )}
            </div>
        </div>
    );
};

export default InputField;