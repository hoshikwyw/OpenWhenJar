import { Component } from "react";

/**
 * Keeps one broken part from blanking the whole page: if anything inside
 * throws while drawing, it disappears and `onError` runs (the letter closes,
 * say), and the rest of the jar keeps working.
 */
export default class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error) {
    if (import.meta.env.DEV) console.warn("Something in this part of the page broke, so it was closed:", error);
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}
