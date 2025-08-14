import React from 'react'
import { useQuery } from 'react-query'
import { adminAPI } from '../utils/api'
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

const AdminDashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'admin-dashboard',
    adminAPI.getDashboard,
    {
      onError: (error) => {
        toast.error('Failed to load admin dashboard')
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
          <p>Failed to load admin dashboard. Please try again later.</p>
        </div>
      </Container>
    )
  }

  const dashboard = dashboardData?.data || {}

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Admin Dashboard</h1>
        <Badge bg="danger" className="fs-6">Administrator</Badge>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.totalUsers || 0}</div>
              <div className="stat-label">Total Users</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.totalReporters || 0}</div>
              <div className="stat-label">Reporters</div>
            </Card.Body>
          </Card>
        </Col>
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
              <div className="stat-number">{dashboard.statistics?.pendingNews || 0}</div>
              <div className="stat-label">Pending Review</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Recent Users */}
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Card.Title>Recent Users</Card.Title>
                <Button as={Link} to="/admin/users" variant="outline-primary" size="sm">
                  View All
                </Button>
              </div>
              {dashboard.recentActivity?.users?.length > 0 ? (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Username</th>
                      <th>Role</th>
                      <th>Join Date</th>
                      <th>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentActivity.users.map((user) => (
                      <tr key={user._id}>
                        <td>{user.username}</td>
                        <td>
                          <Badge bg={user.role === 'admin' ? 'danger' : user.role === 'reporter' ? 'warning' : 'info'}>
                            {user.role}
                          </Badge>
                        </td>
                        <td>{formatDate(user.createdAt)}</td>
                        <td>
                          <Badge bg={user.isActive ? 'success' : 'secondary'}>
                            {user.isActive ? 'Active' : 'Inactive'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No recent users found.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Recent News */}
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-3">
                <Card.Title>Recent Articles</Card.Title>
                <Button as={Link} to="/admin/news" variant="outline-primary" size="sm">
                  View All
                </Button>
              </div>
              {dashboard.recentActivity?.news?.length > 0 ? (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Author</th>
                      <th>Status</th>
                      <th>Created</th>
                    </tr>
                  </thead>
                  <tbody>
                    {dashboard.recentActivity.news.map((news) => (
                      <tr key={news._id}>
                        <td className="text-truncate" style={{ maxWidth: '200px' }}>
                          {news.title}
                        </td>
                        <td>{news.author?.username || 'Unknown'}</td>
                        <td>
                          <Badge bg={
                            news.status === 'published' ? 'success' :
                            news.status === 'pending' ? 'warning' :
                            news.status === 'rejected' ? 'danger' : 'secondary'
                          }>
                            {news.status}
                          </Badge>
                        </td>
                        <td>{formatDate(news.createdAt)}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No recent articles found.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* News by Category */}
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-3">News by Category</Card.Title>
              {dashboard.analytics?.newsByCategory?.length > 0 ? (
                <div className="category-stats">
                  {dashboard.analytics.newsByCategory.map((category) => (
                    <div key={category._id} className="d-flex justify-content-between align-items-center mb-2">
                      <span className="text-capitalize">{category._id}</span>
                      <Badge bg="primary">{category.count}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No category data available.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* User Growth */}
        <Col lg={6}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-3">User Growth (Last 7 Days)</Card.Title>
              {dashboard.analytics?.userGrowth?.length > 0 ? (
                <div className="user-growth">
                  {dashboard.analytics.userGrowth.map((growth) => (
                    <div key={growth._id} className="d-flex justify-content-between align-items-center mb-2">
                      <span>{growth._id}</span>
                      <Badge bg="success">{growth.count}</Badge>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No growth data available.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Quick Actions */}
      <Card className="mb-4">
        <Card.Body>
          <Card.Title className="mb-3">Quick Actions</Card.Title>
          <Row>
            <Col md={3} className="mb-3">
              <Button as={Link} to="/admin/users" variant="primary" className="w-100">
                Manage Users
              </Button>
            </Col>
            <Col md={3} className="mb-3">
              <Button as={Link} to="/admin/news" variant="warning" className="w-100">
                Review Articles
              </Button>
            </Col>
            <Col md={3} className="mb-3">
              <Button as={Link} to="/admin/ads" variant="info" className="w-100">
                Manage Ads
              </Button>
            </Col>
            <Col md={3} className="mb-3">
              <Button as={Link} to="/admin/settings" variant="secondary" className="w-100">
                System Settings
              </Button>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* System Status */}
      <Card>
        <Card.Body>
          <Card.Title className="mb-3">System Status</Card.Title>
          <Row>
            <Col md={4}>
              <div className="text-center">
                <h5 className="text-success">Online</h5>
                <p className="text-muted mb-0">Server Status</p>
              </div>
            </Col>
            <Col md={4}>
              <div className="text-center">
                <h5 className="text-success">Connected</h5>
                <p className="text-muted mb-0">Database</p>
              </div>
            </Col>
            <Col md={4}>
              <div className="text-center">
                <h5 className="text-warning">{dashboard.statistics?.pendingNews || 0}</h5>
                <p className="text-muted mb-0">Pending Actions</p>
              </div>
            </Col>
          </Row>
        </Card.Body>
      </Card>
    </Container>
  )
}

export default AdminDashboard