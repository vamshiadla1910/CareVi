import React from 'react';
import { ROUTES } from '../../../app/config/routes';
import './ErrorBoundary.css';

/** Catches unexpected render errors so the app shows a friendly recovery screen instead of a blank page. */
export class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    if (import.meta.env.DEV) {
      console.error('Uncaught UI error:', error, info?.componentStack);
    }
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <main className="error-boundary" role="alert">
        <div className="error-boundary-card">
          <div className="error-boundary-badge">CareVi</div>
          <h1 className="error-boundary-title">Something went wrong</h1>
          <p className="error-boundary-text">
            We hit an unexpected problem while displaying this page. Reloading usually fixes it.
          </p>
          <div className="error-boundary-actions">
            <button type="button" className="error-boundary-btn error-boundary-btn-primary" onClick={this.handleReload}>
              Reload page
            </button>
            <a href={ROUTES.HOME} className="error-boundary-btn error-boundary-btn-secondary">
              Go to Home
            </a>
          </div>
          {import.meta.env.DEV && this.state.error?.message && (
            <pre className="error-boundary-details">{this.state.error.message}</pre>
          )}
        </div>
      </main>
    );
  }
}

export default ErrorBoundary;
