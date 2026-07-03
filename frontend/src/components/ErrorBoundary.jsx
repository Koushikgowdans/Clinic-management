import { Component } from "react";

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error("Clinic Dashboard crashed:", error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = "/";
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-clinic-mist px-6">
          <div className="max-w-md w-full bg-white rounded-2xl shadow-card p-8 text-center">
            <h1 className="font-display text-2xl text-clinic-ink mb-2">Something went wrong</h1>
            <p className="text-clinic-slate mb-6">
              The dashboard hit an unexpected error. You can go back to the home screen and try again.
            </p>
            <button
              onClick={this.handleReset}
              className="px-5 py-2.5 rounded-lg bg-clinic-teal text-white font-medium hover:bg-clinic-tealDark transition-colors"
            >
              Back to dashboard
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
