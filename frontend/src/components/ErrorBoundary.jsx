import React from 'react'
import { Alert, Button } from 'react-bootstrap'

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null, errorInfo: null }
  }

  static getDerivedStateFromError() {
    return { hasError: true }
  }

  componentDidCatch(error, errorInfo) {
    this.setState({
      error,
      errorInfo
    })
    console.error('Error caught by ErrorBoundary:', error, errorInfo)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null, errorInfo: null })
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="container mt-5">
          <Alert variant="danger">
            <Alert.Heading>Something went wrong</Alert.Heading>
            <p>
              We're sorry, but something unexpected happened. Our team has been notified.
            </p>
            <hr />
            <div className="d-flex justify-content-between">
              <Button onClick={this.handleReset} variant="outline-danger">
                Try Again
              </Button>
              <Button onClick={() => window.location.href = '/'} variant="primary">
                Go Home
              </Button>
            </div>
          </Alert>
        </div>
      )
    }

    return this.props.children
  }
}

export default ErrorBoundary