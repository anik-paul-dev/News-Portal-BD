import React, { useState } from 'react'
import { useParams, useSearchParams, Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { newsAPI } from '../utils/api'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'
import Pagination from 'react-bootstrap/Pagination'

const CategoryNews = () => {
  const { category } = useParams()
  const [searchParams, setSearchParams] = useSearchParams()
  const [currentPage, setCurrentPage] = useState(parseInt(searchParams.get('page')) || 1)

  const { data: newsData, isLoading, error } = useQuery(
    ['category-news', category, currentPage],
    () => newsAPI.getNewsByCategory(category, { page: currentPage, limit: 12 }),
    {
      enabled: !!category,
    }
  )

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    })
  }

  const getCategoryBadgeClass = (category) => {
    const categoryClasses = {
      sports: 'category-sports',
      crime: 'category-crime',
      politics: 'category-politics',
      business: 'category-business',
      entertainment: 'category-entertainment',
      technology: 'category-technology',
      health: 'category-health',
      education: 'category-education',
      international: 'category-international',
      local: 'category-local'
    }
    return categoryClasses[category] || 'category-sports'
  }

  const handlePageChange = (page) => {
    setCurrentPage(page)
    setSearchParams({ page })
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
          <p>Failed to load news for this category. Please try again later.</p>
        </div>
      </Container>
    )
  }

  const news = newsData?.data.news || []
  const pagination = newsData?.data.pagination || {}

  const categoryTitle = category ? category.charAt(0).toUpperCase() + category.slice(1) : 'News'

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>{categoryTitle} News</h1>
        <Badge className={`category-badge ${getCategoryBadgeClass(category)} fs-6`}>
          {category}
        </Badge>
      </div>

      {news.length === 0 ? (
        <div className="text-center py-5">
          <h3>No news found</h3>
          <p className="text-muted">There are no articles in this category yet.</p>
        </div>
      ) : (
        <>
          <Row>
            {news.map((article) => (
              <Col md={6} lg={4} key={article._id} className="mb-4">
                <Card className="news-card h-100">
                  <Card.Img
                    variant="top"
                    src={article.featuredImage?.url || '/placeholder-news.jpg'}
                    alt={article.title}
                  />
                  <Card.Body className="d-flex flex-column">
                    <Badge className={`category-badge ${getCategoryBadgeClass(article.category)} mb-2`}>
                      {article.category}
                    </Badge>
                    <Card.Title>{article.title}</Card.Title>
                    <Card.Text>{article.summary}</Card.Text>
                    <div className="news-meta mt-auto">
                      <small className="text-muted">
                        By {article.author?.username || 'Unknown'}
                      </small>
                      <small className="text-muted">
                        {formatDate(article.publishDate)}
                      </small>
                    </div>
                    <div className="d-flex justify-content-between align-items-center mt-3">
                      <Button
                        as={Link}
                        to={`/news/${article._id}`}
                        variant="outline-primary"
                        size="sm"
                      >
                        Read More
                      </Button>
                      <small className="text-muted">
                        <i className="fas fa-eye me-1"></i>
                        {article.statistics?.views || 0}
                      </small>
                    </div>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>

          {/* Pagination */}
          {pagination.totalPages > 1 && (
            <div className="pagination-container">
              <Pagination>
                <Pagination.First
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1}
                />
                <Pagination.Prev
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                />
                
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1)
                  .filter(page => 
                    page === 1 || 
                    page === pagination.totalPages || 
                    (page >= currentPage - 1 && page <= currentPage + 1)
                  )
                  .map((page, index, array) => (
                    <React.Fragment key={page}>
                      {index > 0 && page - array[index - 1] > 1 && (
                        <Pagination.Ellipsis disabled />
                      )}
                      <Pagination.Item
                        active={page === currentPage}
                        onClick={() => handlePageChange(page)}
                      >
                        {page}
                      </Pagination.Item>
                    </React.Fragment>
                  ))}
                
                <Pagination.Next
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === pagination.totalPages}
                />
                <Pagination.Last
                  onClick={() => handlePageChange(pagination.totalPages)}
                  disabled={currentPage === pagination.totalPages}
                />
              </Pagination>
            </div>
          )}
        </>
      )}
    </Container>
  )
}

export default CategoryNews