"use client";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-background font-sans antialiased">
        <div className="text-center px-4">
          <h1 className="text-4xl font-bold">Something went wrong</h1>
          <p className="mt-4 text-muted-foreground">A critical error occurred.</p>
          {error.digest && (
            <p className="mt-2 text-xs text-muted-foreground">ID: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-lg bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
