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
      <body className="min-h-screen flex items-center justify-center bg-[#0f172a] font-sans antialiased text-white">
        <div className="text-center px-4">
          <h1 className="text-4xl font-bold">Something went wrong</h1>
          <p className="mt-4 text-white/70">A critical error occurred.</p>
          {error.digest && (
            <p className="mt-2 text-xs text-white/50">ID: {error.digest}</p>
          )}
          <button
            type="button"
            onClick={reset}
            className="mt-8 rounded-lg bg-white/20 px-6 py-3 text-sm font-medium text-white hover:bg-white/30 transition-colors"
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
