"use client";

import { Component, Suspense, type ReactNode } from "react";
import { QueryErrorResetBoundary } from "@tanstack/react-query";
import { ErrorState } from "@/components/ui/error-state";

class AdminErrorBoundary extends Component<
  {
    children: ReactNode;
    onRetry: () => void;
    title?: string;
    message?: string;
  },
  { error: Error | null }
> {
  state = { error: null as Error | null };

  static getDerivedStateFromError(error: Error) {
    return { error };
  }

  componentDidUpdate(prevProps: Readonly<{ onRetry: () => void }>) {
    if (prevProps.onRetry !== this.props.onRetry && this.state.error) {
      this.setState({ error: null });
    }
  }

  render() {
    if (this.state.error) {
      return (
        <ErrorState
          title={this.props.title}
          message={this.props.message ?? this.state.error.message}
          onRetry={() => {
            this.setState({ error: null });
            this.props.onRetry();
          }}
        />
      );
    }

    return this.props.children;
  }
}

export function AdminPageBoundary({
  children,
  fallback,
  title,
  message,
}: {
  children: ReactNode;
  fallback: ReactNode;
  title?: string;
  message?: string;
}) {
  return (
    <QueryErrorResetBoundary>
      {({ reset }) => (
        <AdminErrorBoundary onRetry={reset} title={title} message={message}>
          <Suspense fallback={fallback}>{children}</Suspense>
        </AdminErrorBoundary>
      )}
    </QueryErrorResetBoundary>
  );
}
