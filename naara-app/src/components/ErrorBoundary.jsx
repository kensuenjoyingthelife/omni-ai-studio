import React from 'react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error) {
    console.error('NAA RA UI Error:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="app-shell">
          <div className="safe-top" />
          <main
            className="screen"
            style={{ justifyContent: 'center', textAlign: 'center' }}
          >
            <div className="card" style={{ alignItems: 'center' }}>
              <img
                src="/mascot/error.webp"
                alt="Something went wrong"
                style={{ width: 96, height: 96, objectFit: 'contain' }}
              />
              <h1 className="t-section">Something went wrong</h1>
              <p className="t-sec">
                Please reload the app to continue using NAA RA.
              </p>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => window.location.reload()}
              >
                Reload
              </button>
            </div>
          </main>
          <div className="safe-bottom" />
        </div>
      );
    }

    return this.props.children;
  }
}
