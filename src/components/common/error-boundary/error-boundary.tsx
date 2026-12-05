"use client";

import { Component, ErrorInfo, ReactNode } from "react";
import { StateView } from "../state-view/state-view";
import { Button } from "../../ui/button/button";
import { AlertIcon, RefreshIcon } from "../../ui/icons";

interface ErrorBoundaryProps {
  children: ReactNode;
  /** Custom fallback; receives a reset callback. */
  fallback?: (reset: () => void, error: Error) => ReactNode;
  /** Changing any key resets the boundary (e.g. switching spaces). */
  resetKeys?: readonly unknown[];
  /** Section name shown in the default fallback and logs. */
  name?: string;
  compact?: boolean;
}

interface ErrorBoundaryState {
  error: Error | null;
}

/**
 * Contains render errors to one section so the rest of the app keeps working.
 */
export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  override state: ErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return { error };
  }

  override componentDidCatch(error: Error, info: ErrorInfo) {
    // Hook point for Sentry/Datadog etc.
    console.error(`[ErrorBoundary${this.props.name ? `:${this.props.name}` : ""}]`, error, info.componentStack);
  }

  override componentDidUpdate(prev: ErrorBoundaryProps) {
    if (!this.state.error) return;
    const a = prev.resetKeys ?? [];
    const b = this.props.resetKeys ?? [];
    if (a.length !== b.length || a.some((v, i) => !Object.is(v, b[i]))) this.reset();
  }

  reset = () => this.setState({ error: null });

  override render() {
    const { error } = this.state;
    if (!error) return this.props.children;
    if (this.props.fallback) return this.props.fallback(this.reset, error);

    return (
      <StateView
        compact={this.props.compact}
        tone="danger"
        icon={<AlertIcon size={22} />}
        title={this.props.name ? `${this.props.name} failed to load` : "This section failed to load"}
        description="Something unexpected happened. You can try again without reloading the page."
        action={
          <Button variant="secondary" icon={<RefreshIcon size={16} />} onClick={this.reset}>
            Try again
          </Button>
        }
      />
    );
  }
}
