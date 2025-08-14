import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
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
import InputGroup from 'react-bootstrap/InputGroup'
import { Link } from 'react-router-dom'

const ReporterNewsManagement = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const queryClient = useQueryClient()

  const { data: newsData, isLoading, error } = useQuery(
    ['reporter-news', { searchTerm, statusFilter, currentPage }],
    () => reporterAPI.getMyNews({ searchTerm, statusFilter, page: currentPage }),
    {
      onError: (error) => {
        toast.error('Failed to load news articles')
      }
    }
  )

  const deleteMutation = useMutation(
    (newsId) => reporterAPI.deleteNews(newsId),
    {
      onSuccess: () => {
        toast.success('Article deleted successfully')
        queryClient.invalidateQueries('reporter-news')
      },
      onError: (error) => {
        toast.error('Failed to delete article')
      }
    }
  )

  const submitForReviewMutation = useMutation(
    (newsId) => reporterAPI.submitNewsForReview(newsId),
    {
      onSuccess: () => {
        toast.success('Article submitted for review')
        queryClient.invalidateQueries('reporter-news')
      },
      onError: (error) => {
        toast.error('Failed to submit article for review')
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

  const handleDelete = (newsId) => {
    if (window.confirm('Are you sure you want to delete this article?')) {
      deleteMutation.mutate(newsId)
    }
  }

  const handleSubmitForReview = (newsId) => {
    submitForReviewMutation.mutate(newsId)
  }

  const filteredNews = newsData?.data?.news || []
  const totalPages = newsData?.data?.totalPages || 1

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
          <p>Failed to load news articles. Please try again later.</p>
        </div>
      </Container>
    )
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>My Articles</h1>
        <Button as={Link} to="/reporter/news/create" variant="primary">
          Create New Article
        </Button>
      </div>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={6}>
              <InputGroup>
                <Form.Control
                  placeholder="Search articles..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                />
                <Button variant="outline-secondary">
                  Search
                </Button>
              </InputGroup>
            </Col>
            <Col md={6}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="draft">Draft</option>
                <option value="pending">Pending Review</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* Articles Table */}
      <Card>
        <Card.Body>
          {filteredNews.length > 0 ? (
            <>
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
                  {filteredNews.map((news) => (
                    <tr key={news._id}>
                      <td className="text-truncate" style={{ maxWidth: '250px' }}>
                        <Link 
                          to={`/news/${news._id}`} 
                          className="text-decoration-none text-dark"
                        >
                          {news.title}
                        </Link>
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
                              onClick={() => handleSubmitForReview(news._id)}
                              disabled={submitForReviewMutation.isLoading}
                            >
                              Submit
                            </Button>
                          )}
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(news._id)}
                            disabled={deleteMutation.isLoading}
                          >
                            Delete
                          </Button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="d-flex justify-content-center mt-3">
                  <Button
                    variant="outline-primary"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <span className="mx-3 align-self-center">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline-primary"
                    disabled={currentPage === totalPages}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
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
    </Container>
  )
}

export default ReporterNewsManagement