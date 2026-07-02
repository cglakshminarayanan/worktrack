import { forwardRef, type InputHTMLAttributes } from "react";

type Props = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  error?: string;
  hint?: string;
};

export const FormInput = forwardRef<HTMLInputElement, Props>(
  ({ label, error, hint, id, className = "", ...rest }, ref) => {
    const inputId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={inputId} className="text-sm font-medium">
          {label}
        </label>
        <input
          id={inputId}
          ref={ref}
          className={`focus-ring w-full rounded-lg surface px-3.5 py-2.5 text-sm placeholder:text-muted ${
            error ? "border-signal-rose" : ""
          } ${className}`}
          {...rest}
        />
        {hint && !error && <span className="text-xs text-muted">{hint}</span>}
        {error && <span className="text-xs text-signal-rose">{error}</span>}
      </div>
    );
  }
);
FormInput.displayName = "FormInput";
