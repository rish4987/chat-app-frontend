import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Uncaught error:", error, errorInfo);
    this.setState({ error, errorInfo });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-8">
          <div className="max-w-3xl w-full bg-red-900/20 border border-red-500/50 rounded-2xl p-8">
            <h1 className="text-3xl font-bold text-red-400 mb-4">Something went wrong.</h1>
            <p className="text-gray-300 mb-6">
              The application encountered an unexpected error and crashed.
            </p>
            <div className="bg-black/50 p-4 rounded-lg overflow-auto max-h-96 font-mono text-sm">
              <p className="text-red-300 font-bold mb-2">{this.state.error && this.state.error.toString()}</p>
              <pre className="text-gray-400 whitespace-pre-wrap">
                {this.state.errorInfo && this.state.errorInfo.componentStack}
              </pre>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="mt-6 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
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

export default ErrorBoundary;
