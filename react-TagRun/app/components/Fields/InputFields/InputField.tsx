import "./InputField.css";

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
    className = ""
}: InputFieldProps) => {
    return (
        <div className={`input-field-container ${className}`}>
            {label && (
                <label htmlFor={id} className="input-field-label">
                    {label}
                </label>
            )}
            <input
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                name={name}
                id={id}
                required={required}
                disabled={disabled}
                className="input-field"
            />
        </div>
    );
};

export default InputField;