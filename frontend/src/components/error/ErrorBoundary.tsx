import React from 'react';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
}

export default class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          minHeight: '100vh',
          padding: '2rem',
          fontFamily: 'system-ui, sans-serif',
          backgroundColor: '#F8FAFC',
          color: '#1E293B',
          textAlign: 'center',
        }}>
          <div style={{
            backgroundColor: '#FEF2F2',
            border: '1px solid #FECACA',
            borderRadius: '0.75rem',
            padding: '2rem',
            maxWidth: '500px',
          }}>
            <h2 style={{ color: '#991B1B', marginBottom: '1rem' }}>
              Algo sali&oacute; mal
            </h2>
            <p style={{ color: '#64748B', marginBottom: '1.5rem' }}>
              Ocurri&oacute; un error inesperado. Por favor, intente recargar la p&aacute;gina.
            </p>
            <pre style={{
              backgroundColor: '#F1F5F9',
              padding: '1rem',
              borderRadius: '0.5rem',
              fontSize: '0.8rem',
              textAlign: 'left',
              overflowX: 'auto',
              marginBottom: '1.5rem',
              color: '#64748B',
            }}>
              {this.state.error?.message}
            </pre>
            <button
              onClick={this.handleReset}
              style={{
                backgroundColor: '#0F766E',
                color: 'white',
                border: 'none',
                padding: '0.75rem 1.5rem',
                borderRadius: '0.5rem',
                fontWeight: 600,
                cursor: 'pointer',
              }}
            >
              Reintentar
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
