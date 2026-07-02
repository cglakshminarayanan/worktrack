import { forwardRef, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & { label: string; error?: string };

export const FormSelect = forwardRef<HTMLSelectElement, SelectProps>(
  ({ label, error, id, className = "", children, ...rest }, ref) => {
    const selectId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={selectId} className="text-sm font-medium">
          {label}
        </label>
        <select
          id={selectId}
          ref={ref}
          className={`focus-ring w-full rounded-lg surface px-3.5 py-2.5 text-sm ${className}`}
          {...rest}
        >
          {children}
        </select>
        {error && <span className="text-xs text-signal-rose">{error}</span>}
      </div>
    );
  }
);
FormSelect.displayName = "FormSelect";

type TextareaProps = TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string; error?: string };

export const FormTextarea = forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ label, error, id, className = "", ...rest }, ref) => {
    const areaId = id ?? label.toLowerCase().replace(/\s+/g, "-");
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={areaId} className="text-sm font-medium">
          {label}
        </label>
        <textarea
          id={areaId}
          ref={ref}
          rows={3}
          className={`focus-ring w-full resize-none rounded-lg surface px-3.5 py-2.5 text-sm placeholder:text-muted ${className}`}
          {...rest}
        />
        {error && <span className="text-xs text-signal-rose">{error}</span>}
      </div>
    );
  }
);
FormTextarea.displayName = "FormTextarea";

export function EmptyState({
  icon,
  title,
  description,
}: {
  icon: React.ReactNode;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl surface-sunken px-6 py-14 text-center">
      <div className="mb-3 text-muted">{icon}</div>
      <p className="font-medium">{title}</p>
      {description && <p className="mt-1 max-w-sm text-sm text-muted">{description}</p>}
    </div>
  );
}
