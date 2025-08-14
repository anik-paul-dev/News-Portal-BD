import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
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
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'
import Modal from 'react-bootstrap/Modal'

const AdminNewsReview = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('pending')
  const [categoryFilter, setCategoryFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedNews, setSelectedNews] = useState(null)
  const [showReviewModal, setShowReviewModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [reviewForm, setReviewForm] = useState({
    status: '',
    rejectionReason: '',
    featured: false,
    breaking: false,
    trending: false
  })
  
  const queryClient = useQueryClient()

  const { data: newsData, isLoading, error } = useQuery(
    ['admin-news', { searchTerm, statusFilter, categoryFilter, currentPage }],
    () => adminAPI.getNews({ searchTerm, statusFilter, categoryFilter, page: currentPage }),
    {
      onError: (error) => {
        toast.error('Failed to load news articles')
      }
    }
  )

  const reviewNewsMutation = useMutation(
    (newsData) => adminAPI.reviewNews(newsData),
    {
      onSuccess: () => {
        toast.success('Article reviewed successfully')
        queryClient.invalidateQueries('admin-news')
        setShowReviewModal(false)
      },
      onError: (error) => {
        toast.error('Failed to review article')
      }
    }
  )

  const deleteNewsMutation = useMutation(
    (newsId) => adminAPI.deleteNews(newsId),
    {
      onSuccess: () => {
        toast.success('Article deleted successfully')
        queryClient.invalidateQueries('admin-news')
        setShowDeleteModal(false)
      },
      onError: (error) => {
        toast.error('Failed to delete article')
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

  const handleReview = (news) => {
    setSelectedNews(news)
    setReviewForm({
      status: news.status,
      rejectionReason: '',
      featured: news.isFeatured,
      breaking: news.isBreaking,
      trending: news.isTrending
    })
    setShowReviewModal(true)
  }

  const handleDelete = (news) => {
    setSelectedNews(news)
    setShowDeleteModal(true)
  }

  const handleReviewSubmit = () => {
    reviewNewsMutation.mutate({
      newsId: selectedNews._id,
      ...reviewForm
    })
  }

  const confirmDelete = () => {
    deleteNewsMutation.mutate(selectedNews._id)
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
        <h1>Article Review</h1>
        <div className="d-flex gap-2">
          <Badge bg="warning" pill>
            {newsData?.data?.statistics?.pending || 0} Pending
          </Badge>
          <Badge bg="success" pill>
            {newsData?.data?.statistics?.published || 0} Published
          </Badge>
          <Badge bg="danger" pill>
            {newsData?.data?.statistics?.rejected || 0} Rejected
          </Badge>
        </div>
      </div>

      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{newsData?.data?.statistics?.total || 0}</div>
              <div className="stat-label">Total Articles</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{newsData?.data?.statistics?.pending || 0}</div>
              <div className="stat-label">Pending Review</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{newsData?.data?.statistics?.today || 0}</div>
              <div className="stat-label">Submitted Today</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{newsData?.data?.statistics?.breaking || 0}</div>
              <div className="stat-label">Breaking News</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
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
            <Col md={4}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <option value="all">All Status</option>
                <option value="pending">Pending Review</option>
                <option value="published">Published</option>
                <option value="rejected">Rejected</option>
                <option value="draft">Draft</option>
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
              >
                <option value="all">All Categories</option>
                <option value="sports">Sports</option>
                <option value="crime">Crime</option>
                <option value="politics">Politics</option>
                <option value="business">Business</option>
                <option value="entertainment">Entertainment</option>
                <option value="technology">Technology</option>
                <option value="health">Health</option>
                <option value="education">Education</option>
                <option value="international">International</option>
                <option value="local">Local</option>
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
                    <th>Author</th>
                    <th>Category</th>
                    <th>Status</th>
                    <th>Submitted</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNews.map((news) => (
                    <tr key={news._id}>
                      <td className="text-truncate" style={{ maxWidth: '250px' }}>
                        {news.title}
                        {news.isBreaking && (
                          <Badge bg="danger" className="ms-2">Breaking</Badge>
                        )}
                        {news.isFeatured && (
                          <Badge bg="warning" className="ms-2">Featured</Badge>
                        )}
                        {news.isTrending && (
                          <Badge bg="info" className="ms-2">Trending</Badge>
                        )}
                      </td>
                      <td>{news.author?.username || 'Unknown'}</td>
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
                      <td>{formatDate(news.createdAt)}</td>
                      <td>
                        <div className="btn-group" role="group">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleReview(news)}
                          >
                            Review
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(news)}
                            disabled={deleteNewsMutation.isLoading}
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
            </div>
          )}
        </Card.Body>
      </Card>

      {/* Review Article Modal */}
      <Modal show={showReviewModal} onHide={() => setShowReviewModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Review Article</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          {selectedNews && (
            <>
              <h5>{selectedNews.title}</h5>
              <p className="text-muted">
                By {selectedNews.author?.username} • {selectedNews.category} • {formatDate(selectedNews.createdAt)}
              </p>
              
              <hr />
              
              <h6>Summary</h6>
              <p>{selectedNews.summary}</p>
              
              <h6>Content Preview</h6>
              <div className="border p-3 mb-3" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                <p className="small">{selectedNews.content.substring(0, 500)}...</p>
              </div>

              <Form>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Status</Form.Label>
                      <Form.Select
                        value={reviewForm.status}
                        onChange={(e) => setReviewForm({...reviewForm, status: e.target.value})}
                      >
                        <option value="pending">Pending Review</option>
                        <option value="published">Publish</option>
                        <option value="rejected">Reject</option>
                        <option value="draft">Return to Draft</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Rejection Reason (if rejected)</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={2}
                        value={reviewForm.rejectionReason}
                        onChange={(e) => setReviewForm({...reviewForm, rejectionReason: e.target.value})}
                        disabled={reviewForm.status !== 'rejected'}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Featured Article"
                        checked={reviewForm.featured}
                        onChange={(e) => setReviewForm({...reviewForm, featured: e.target.checked})}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Breaking News"
                        checked={reviewForm.breaking}
                        onChange={(e) => setReviewForm({...reviewForm, breaking: e.target.checked})}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={4}>
                    <Form.Group className="mb-3">
                      <Form.Check
                        type="checkbox"
                        label="Trending"
                        checked={reviewForm.trending}
                        onChange={(e) => setReviewForm({...reviewForm, trending: e.target.checked})}
                      />
                    </Form.Group>
                  </Col>
                </Row>
              </Form>
            </>
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowReviewModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleReviewSubmit}
            disabled={reviewNewsMutation.isLoading}
          >
            {reviewNewsMutation.isLoading ? 'Processing...' : 'Submit Review'}
          </Button>
        </Modal.Footer>
      </Modal>

      {/* Delete Article Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the article "{selectedNews?.title}"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDelete}
            disabled={deleteNewsMutation.isLoading}
          >
            {deleteNewsMutation.isLoading ? 'Deleting...' : 'Delete Article'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}

export default AdminNewsReview