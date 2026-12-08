import type { ReactElement } from "react";

// Describes the optional size and label props for the Spinner component
interface SpinnerProps {
  size?: "sm" | "md";
  label?: string;
}

// Accessible spinning loader used inside buttons and loading cards
function Spinner({ size = "md", label }: SpinnerProps): ReactElement {
  const sizeClass = size === "sm" ? "h-4 w-4 border-2" : "h-6 w-6 border-2";

  return (
    <span className="inline-flex items-center gap-2" role="status" aria-live="polite">
      <span
        className={`${sizeClass} inline-block animate-spin rounded-full border-current border-t-transparent`}
        aria-hidden="true"
      />
      {label && <span>{label}</span>}
    </span>
  );
}

export default Spinner;
