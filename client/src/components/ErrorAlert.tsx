import type { ReactElement } from "react";

// Describes the message prop for the ErrorAlert banner
interface ErrorAlertProps {
  message: string;
}

// Consistent, friendly error message banner shown across forms and pages
function ErrorAlert({ message }: ErrorAlertProps): ReactElement {
  return (
    <div
      role="alert"
      className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-3 text-sm text-red-300"
    >
      {message}
    </div>
  );
}

export default ErrorAlert;
