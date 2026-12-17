import { Component } from 'react';

/**
 * If a page breaks, shows `message` and a way to carry on instead of a blank
 * screen. Give it a `key` that changes with the page, so other pages still open.
 */
export default class ErrorBoundary extends Component {
  state = { broken: false };

  static getDerivedStateFromError() {
    return { broken: true };
  }

  render() {
    if (!this.state.broken) return this.props.children;
    return (
      <section role="alert" className="grid min-h-[80vh] place-items-center px-5 py-32 text-center">
        <div className="max-w-md">
          <h1 className="font-heading text-3xl font-bold">This page did not open</h1>
          <p className="mt-3 leading-relaxed">{this.props.message}</p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 min-h-[2.75rem] rounded-full bg-maroon px-7 py-3 font-semibold text-cream hover:bg-maroon-light"
          >
            Load again
          </button>
        </div>
      </section>
    );
  }
}
