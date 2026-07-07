import React from 'react';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    this.setState({ error, errorInfo });
    console.error("ErrorBoundary caught an error", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div style={{ padding: '20px', background: '#ffe6e6', color: '#990000', fontFamily: 'sans-serif', margin: '20px', borderRadius: '8px' }}>
          <h2>Application Crash Detected</h2>
          <p>The React application crashed. Please send this exact error message so it can be fixed:</p>
          <div style={{ background: '#fff', padding: '15px', border: '1px solid #ccc', overflowX: 'auto', borderRadius: '4px' }}>
            <strong style={{fontSize: '1.1em'}}>{this.state.error && this.state.error.toString()}</strong>
            <pre style={{ whiteSpace: 'pre-wrap', marginTop: '10px', fontSize: '0.9em' }}>
              {this.state.errorInfo && this.state.errorInfo.componentStack}
            </pre>
          </div>
          <button 
            onClick={() => { localStorage.clear(); window.location.href="/"; }}
            style={{ marginTop: '20px', padding: '10px 20px', background: '#990000', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Clear Local Data & Reload
          </button>
        </div>
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
