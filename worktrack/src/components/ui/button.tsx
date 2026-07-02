import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  loading?: boolean;
};

const variants: Record<NonNullable<Props["variant"]>, string> = {
  primary: "bg-stamp-500 text-ink-950 hover:scale-[1.01] active:scale-[0.99] shadow-stamp",
  secondary: "surface hover:border-stamp-500 hover:text-stamp-500",
  ghost: "hover:bg-ink-900/5 dark:hover:bg-white/5",
  danger: "bg-signal-rose text-white hover:opacity-90",
};

export const Button = forwardRef<HTMLButtonElement, Props>(
  ({ variant = "primary", loading, disabled, children, className = "", ...rest }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={`focus-ring inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
        {...rest}
      >
        {loading && <Loader2 size={15} className="animate-spin" />}
        {children}
      </button>
    );
  }
);
Button.displayName = "Button";
