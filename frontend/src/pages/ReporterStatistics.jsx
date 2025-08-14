import React, { useState } from 'react'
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
import Form from 'react-bootstrap/Form'
import ListGroup from 'react-bootstrap/ListGroup'

const ReporterStatistics = () => {
  const [timeRange, setTimeRange] = useState('30d')

  const { data: statsData, isLoading, error } = useQuery(
    ['reporter-statistics', timeRange],
    () => reporterAPI.getStatistics({ timeRange }),
    {
      onError: (error) => {
        toast.error('Failed to load statistics')
      }
    }
  )

  const stats = statsData?.data || {}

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
          <p>Failed to load statistics. Please try again later.</p>
        </div>
      </Container>
    )
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Article Statistics</h1>
        <Form.Select 
          style={{ width: '200px' }}
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
        >
          <option value="7d">Last 7 Days</option>
          <option value="30d">Last 30 Days</option>
          <option value="90d">Last 90 Days</option>
          <option value="1y">Last Year</option>
        </Form.Select>
      </div>

      {/* Overview Statistics */}
      <Row className="mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{stats.overview?.totalArticles || 0}</div>
              <div className="stat-label">Total Articles</div>
              <div className="stat-change text-success">
                +{stats.overview?.newArticlesThisMonth || 0} this month
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{stats.overview?.totalViews || 0}</div>
              <div className="stat-label">Total Views</div>
              <div className="stat-change text-success">
                +{stats.overview?.viewsThisMonth || 0} this month
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{stats.overview?.totalLikes || 0}</div>
              <div className="stat-label">Total Likes</div>
              <div className="stat-change text-success">
                +{stats.overview?.likesThisMonth || 0} this month
              </div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{stats.overview?.totalShares || 0}</div>
              <div className="stat-label">Total Shares</div>
              <div className="stat-change text-success">
                +{stats.overview?.sharesThisMonth || 0} this month
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      <Row>
        {/* Top Performing Articles */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title>Top Performing Articles</Card.Title>
              {stats.topArticles?.length > 0 ? (
                <Table striped bordered hover responsive>
                  <thead>
                    <tr>
                      <th>Title</th>
                      <th>Category</th>
                      <th>Views</th>
                      <th>Likes</th>
                      <th>Shares</th>
                      <th>Published</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.topArticles.map((article, index) => (
                      <tr key={article._id}>
                        <td className="text-truncate" style={{ maxWidth: '250px' }}>
                          {article.title}
                        </td>
                        <td>
                          <Badge bg="info">{article.category}</Badge>
                        </td>
                        <td>{article.statistics?.views || 0}</td>
                        <td>{article.statistics?.likes || 0}</td>
                        <td>{article.statistics?.shares || 0}</td>
                        <td>{new Date(article.publishDate).toLocaleDateString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </Table>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No articles found.</p>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>

        {/* Sidebar */}
        <Col lg={4}>
          {/* Articles by Category */}
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-3">Articles by Category</Card.Title>
              {stats.byCategory?.length > 0 ? (
                <ListGroup variant="flush">
                  {stats.byCategory.map((category) => (
                    <ListGroup.Item key={category.category} className="d-flex justify-content-between align-items-center">
                      <span className="text-capitalize">{category.category}</span>
                      <div>
                        <Badge bg="primary" className="me-2">{category.count}</Badge>
                        <Badge bg="info">{category.views} views</Badge>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No category data available.</p>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Recent Activity */}
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-3">Recent Activity</Card.Title>
              {stats.recentActivity?.length > 0 ? (
                <ListGroup variant="flush">
                  {stats.recentActivity.map((activity, index) => (
                    <ListGroup.Item key={index}>
                      <div className="d-flex justify-content-between align-items-start">
                        <div>
                          <h6 className="mb-1">{activity.title}</h6>
                          <small className="text-muted">{activity.action}</small>
                        </div>
                        <small className="text-muted">
                          {new Date(activity.timestamp).toLocaleDateString()}
                        </small>
                      </div>
                    </ListGroup.Item>
                  ))}
                </ListGroup>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No recent activity.</p>
                </div>
              )}
            </Card.Body>
          </Card>

          {/* Performance Tips */}
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">Performance Tips</Card.Title>
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <h6>Engaging Headlines</h6>
                  <p className="text-muted small mb-0">
                    Articles with compelling headlines get 3x more views.
                  </p>
                </ListGroup.Item>
                <ListGroup.Item>
                  <h6>Optimal Publishing Time</h6>
                  <p className="text-muted small mb-0">
                    Publish between 8-10 AM for maximum engagement.
                  </p>
                </ListGroup.Item>
                <ListGroup.Item>
                  <h6>Use Images</h6>
                  <p className="text-muted small mb-0">
                    Articles with images get 2x more engagement.
                  </p>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Monthly Trend */}
      {stats.monthlyTrend?.length > 0 && (
        <Card className="mb-4">
          <Card.Body>
            <Card.Title>Monthly Performance Trend</Card.Title>
            <Table striped bordered hover responsive>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Articles Published</th>
                  <th>Total Views</th>
                  <th>Average Views per Article</th>
                  <th>Total Likes</th>
                </tr>
              </thead>
              <tbody>
                {stats.monthlyTrend.map((month) => (
                  <tr key={month.month}>
                    <td>{month.month}</td>
                    <td>{month.articles}</td>
                    <td>{month.views}</td>
                    <td>{month.averageViews.toFixed(1)}</td>
                    <td>{month.likes}</td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card.Body>
        </Card>
      )}
    </Container>
  )
}

export default ReporterStatistics