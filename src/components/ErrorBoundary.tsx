import React from 'react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('Application Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#fbf9f5] text-[#1c1917] flex items-center justify-center px-6">
          <div className="max-w-md w-full border border-[#e5dfd5] bg-white p-8 text-center">
            <p className="text-xs uppercase tracking-widest text-[#78716c] mb-3">
              Something went wrong
            </p>
            <h1 className="font-serif text-2xl font-medium mb-3">
              Unable to display this page
            </h1>
            <p className="text-sm text-[#57534e] leading-relaxed mb-6">
              {this.state.message}
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-medium bg-[#14532d] text-white hover:bg-[#0f3f22] transition-colors cursor-pointer"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
