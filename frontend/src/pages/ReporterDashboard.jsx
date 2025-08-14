import React from 'react'
import { useQuery } from 'react-query'
import { reporterAPI } from '../utils/api'
import { toast } from 'react-hot-toast'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'
import Table from 'react-bootstrap/Table'
import { Link } from 'react-router-dom'

const ReporterDashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'reporter-dashboard',
    reporterAPI.getDashboard,
    {
      onError: (error) => {
        toast.error('Failed to load reporter dashboard')
      }
    }
  )

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (isLoading) {
    return (
      <div className="loading-container">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    )
  }

  if (error) {
    return (
      <Container className="mt-5">
        <div className="alert alert-danger" role="alert">
          <h4 className="alert-heading">Error</h4>
          <p>Failed to load reporter dashboard. Please try again later.</p>
        </div>
      </Container>
    )
  }

  const dashboard = dashboardData?.data || {}

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Reporter Dashboard</h1>
        <Badge bg="warning" className="fs-6">
          {dashboard.reporterType || 'Reporter'}
        </Badge>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.totalNews || 0}</div>
              <div className="stat-label">Total Articles</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.publishedNews || 0}</div>
              <div className="stat-label">Published</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.pendingNews || 0}</div>
              <div className="stat-label">Pending Review</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.totalViews || 0}</div>
              <div className="stat-label">Total Views</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Recent Articles */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Card.Title>Recent Articles</Card.Title>
                <Button as={Link} to="/reporter/news" variant="outline-primary" size="sm">
                  View All
                </Button>
              </div>
              {dashboard.recentNews?.length > 0 ? (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Status</th>
                      <th>Views</th>
                      <th>Created</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentNews.map((news) => (
                      <tr key={news._id}>
                        <td className="text-truncate" style={{ maxWidth: '250px' }}>
                          {news.title}
                        </td>
                        <td>
                          <Badge bg="info">{news.category}</Badge>
                        </td>
                        <td>
                          <Badge bg={
                            news.status === 'published' ? 'success' :
                            news.status === 'pending' ? 'warning' :
                            news.status === 'rejected' ? 'danger' : 'secondary'
                          }>
                            {news.status}
                          </Badge>
                        </td>
                        <td>{news.statistics?.views || 0}</td>
                        <td>{formatDate(news.createdAt)}</td>
                        <td>
                          <div className="btn-group" role="group">
                            <Button
                              as={Link}
                              to={`/reporter/news/${news._id}/edit`}
                              variant="outline-primary"
                              size="sm"
                            >
                              Edit
                            </Button>
                            {news.status === 'draft' && (
                              <Button
                                variant="outline-success"
                                size="sm"
                                onClick={() => {
                                  // Submit for approval logic
                                }}
                              >
                                Submit
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No articles found.</p>
                  <Button as={Link} to="/reporter/news/create" variant="primary">
                    Create Your First Article
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          {/* Top Performing Articles */}
          {dashboard.topArticles?.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Top Performing</Card.Title>
                {dashboard.topArticles.map((article, index) => (
                  <div key={article._id} className="top-article mb-3 pb-3 border-bottom">
                    <div className="d-flex align-items-start">
                      <Badge bg="warning" className="me-2">
                        #{index + 1}
                      </Badge>
                      <div className="flex-grow-1">
                        <h6 className="mb-1">
                          <Link 
                            to={`/news/${article._id}`} 
                            className="text-decoration-none text-dark"
                          >
                            {article.title}
                          </Link>
                        </h6>
                        <div className="d-flex justify-content-between align-items-center">
                          <small className="text-muted">
                            {article.category}
                          </small>
                          <small className="text-muted">
                            <i className="fas fa-eye me-1"></i>
                            {article.statistics?.views || 0}
                          </small>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </Card.Body>
            </Card>
          )}

          {/* News by Category */}
          {dashboard.newsByCategory?.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Articles by Category</Card.Title>
                <div className="category-stats">
                  {dashboard.newsByCategory.map((category) => (
                    <div key={category._id} className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-capitalize">{category._id}</span>
                      <Badge bg="primary">{category.count}</Badge>
                    </div>
                  ))}
                </div>
              </Card.Body>
            </Card>
          )}

          {/* Quick Actions */}
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">Quick Actions</Card.Title>
              <div className="d-grid gap-2">
                <Button as={Link} to="/reporter/news/create" variant="primary">
                  Create New Article
                </Button>
                <Button as={Link} to="/reporter/news" variant="outline-primary">
                  My Articles
                </Button>
                <Button as={Link} to="/reporter/statistics" variant="outline-info">
                  View Statistics
                </Button>
                <Button as={Link} to="/profile" variant="outline-secondary">
                  Edit Profile
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Writing Tips */}
      <Card className="mb-4">
        <Card.Body>
          <Card.Title className="mb-3">Writing Tips</Card.Title>
          <Row>
            <Col md={4}>
              <h6>Catchy Headlines</h6>
              <p className="text-muted small">
                Create compelling headlines that grab attention and accurately represent your content.
              </p>
            </Col>
            <Col md={4}>
              <h6>Quality Content</h6>
              <p className="text-muted small">
                Ensure your articles are well-researched, accurate, and provide value to readers.
              </p>
            </Col>
            <Col md={4}>
              <h6>Proper Formatting</h6>
              <p className="text-muted small">
                Use proper formatting, paragraphs, and structure to make your articles easy to read.
              </p>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default ReporterDashboard