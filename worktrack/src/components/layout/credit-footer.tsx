export function CreditFooter({ className = "" }: { className?: string }) {
  return (
    <p className={`text-xs text-muted ${className}`}>
      Designed and developed by{" "}
      <a
        href="https://www.linkedin.com/in/lakshminarayanan-c-g/"
        target="_blank"
        rel="noopener noreferrer"
        className="focus-ring rounded font-medium text-stamp-500 underline-offset-2 hover:underline"
      >
        Lakshminarayanan C G
      </a>
    </p>
  );
}
