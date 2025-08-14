import React, { useState } from 'react'
import { useMutation, useQuery } from 'react-query'
import { reporterAPI } from '../utils/api'
import { toast } from 'react-hot-toast'
import { useNavigate, useParams } from 'react-router-dom'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

const CreateNews = () => {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEditing = Boolean(id)
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    summary: '',
    category: 'sports',
    tags: '',
    seo: {
      metaTitle: '',
      metaDescription: '',
      keywords: ''
    },
    location: {
      city: '',
      country: ''
    }
  })

  const [errors, setErrors] = useState({})

  // Fetch news data if editing
  const { data: _newsData, isLoading: isLoadingNews } = useQuery(
    ['reporter-news', id],
    () => reporterAPI.getNewsById(id),
    {
      enabled: isEditing,
      onSuccess: (data) => {
        const news = data.data
        setFormData({
          title: news.title || '',
          content: news.content || '',
          summary: news.summary || '',
          category: news.category || 'sports',
          tags: news.tags ? news.tags.join(', ') : '',
          seo: {
            metaTitle: news.seo?.metaTitle || '',
            metaDescription: news.seo?.metaDescription || '',
            keywords: news.seo?.keywords ? news.seo.keywords.join(', ') : ''
          },
          location: {
            city: news.location?.city || '',
            country: news.location?.country || ''
          }
        })
      },
      onError: () => {
        toast.error('Failed to load article for editing')
        navigate('/reporter/news')
      }
    }
  )

  const createNewsMutation = useMutation(
    (newsData) => reporterAPI.createNews(newsData),
    {
      onSuccess: () => {
        toast.success('Article created successfully and submitted for approval!')
        navigate('/reporter/news')
      },
      onError: (error) => {
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors.reduce((acc, err) => {
            acc[err.path] = err.msg
            return acc
          }, {}))
        } else {
          toast.error('Failed to create article. Please try again.')
        }
      }
    }
  )

  const updateNewsMutation = useMutation(
    (newsData) => reporterAPI.updateNews(id, newsData),
    {
      onSuccess: () => {
        toast.success('Article updated successfully!')
        navigate('/reporter/news')
      },
      onError: (error) => {
        if (error.response?.data?.errors) {
          setErrors(error.response.data.errors.reduce((acc, err) => {
            acc[err.path] = err.msg
            return acc
          }, {}))
        } else {
          toast.error('Failed to update article. Please try again.')
        }
      }
    }
  )

  const handleChange = (e) => {
    const { name, value } = e.target
    
    if (name.startsWith('seo.')) {
      const seoField = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        seo: {
          ...prev.seo,
          [seoField]: value
        }
      }))
    } else if (name.startsWith('location.')) {
      const locationField = name.split('.')[1]
      setFormData(prev => ({
        ...prev,
        location: {
          ...prev.location,
          [locationField]: value
        }
      }))
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }))
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault()
    setErrors({})

    const newsData = {
      ...formData,
      tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
      seo: {
        ...formData.seo,
        keywords: formData.seo.keywords ? formData.seo.keywords.split(',').map(keyword => keyword.trim()) : []
      }
    }

    if (isEditing) {
      updateNewsMutation.mutate(newsData)
    } else {
      createNewsMutation.mutate(newsData)
    }
  }

  const categories = [
    'sports', 'crime', 'politics', 'business', 'entertainment', 
    'technology', 'health', 'education', 'international', 'local'
  ]

  if (isEditing && isLoadingNews) {
    return (
      <Container className="py-4">
        <div className="text-center">
          <Spinner animation="border" role="status">
            <span className="visually-hidden">Loading...</span>
          </Spinner>
        </div>
      </Container>
    )
  }

  return (
    <Container className="py-4">
      <Row>
        <Col lg={8} className="mx-auto">
          <Card>
            <Card.Header>
              <h4 className="mb-0">
                {isEditing ? 'Edit Article' : 'Create New Article'}
              </h4>
            </Card.Header>
            <Card.Body>
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Title *</Form.Label>
                  <Form.Control
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    isInvalid={errors.title}
                    placeholder="Enter article title (5-200 characters)"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.title}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Title must be between 5 and 200 characters
                  </Form.Text>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Summary *</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="summary"
                    value={formData.summary}
                    onChange={handleChange}
                    isInvalid={errors.summary}
                    rows={3}
                    placeholder="Enter article summary (50-300 characters)"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.summary}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Summary must be between 50 and 300 characters
                  </Form.Text>
                </Form.Group>

                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Category *</Form.Label>
                      <Form.Select
                        name="category"
                        value={formData.category}
                        onChange={handleChange}
                        isInvalid={errors.category}
                        required
                      >
                        {categories.map(category => (
                          <option key={category} value={category}>
                            {category.charAt(0).toUpperCase() + category.slice(1)}
                          </option>
                        ))}
                      </Form.Select>
                      <Form.Control.Feedback type="invalid">
                        {errors.category}
                      </Form.Control.Feedback>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Tags</Form.Label>
                      <Form.Control
                        type="text"
                        name="tags"
                        value={formData.tags}
                        onChange={handleChange}
                        placeholder="Enter tags separated by commas"
                      />
                      <Form.Text className="text-muted">
                        Separate multiple tags with commas
                      </Form.Text>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Content *</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="content"
                    value={formData.content}
                    onChange={handleChange}
                    isInvalid={errors.content}
                    rows={10}
                    placeholder="Write your article content here (minimum 100 characters)"
                    required
                  />
                  <Form.Control.Feedback type="invalid">
                    {errors.content}
                  </Form.Control.Feedback>
                  <Form.Text className="text-muted">
                    Content must be at least 100 characters long
                  </Form.Text>
                </Form.Group>

                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>City</Form.Label>
                      <Form.Control
                        type="text"
                        name="location.city"
                        value={formData.location.city}
                        onChange={handleChange}
                        placeholder="Enter city name"
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Country</Form.Label>
                      <Form.Control
                        type="text"
                        name="location.country"
                        value={formData.location.country}
                        onChange={handleChange}
                        placeholder="Enter country name"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <h5 className="mt-4 mb-3">SEO Information</h5>
                
                <Form.Group className="mb-3">
                  <Form.Label>Meta Title</Form.Label>
                  <Form.Control
                    type="text"
                    name="seo.metaTitle"
                    value={formData.seo.metaTitle}
                    onChange={handleChange}
                    placeholder="SEO meta title (optional)"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Meta Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    name="seo.metaDescription"
                    value={formData.seo.metaDescription}
                    onChange={handleChange}
                    rows={2}
                    placeholder="SEO meta description (optional)"
                  />
                </Form.Group>

                <Form.Group className="mb-4">
                  <Form.Label>Keywords</Form.Label>
                  <Form.Control
                    type="text"
                    name="seo.keywords"
                    value={formData.seo.keywords}
                    onChange={handleChange}
                    placeholder="Enter keywords separated by commas"
                  />
                </Form.Group>

                <div className="d-flex gap-2">
                  <Button
                    type="submit"
                    variant="primary"
                    disabled={createNewsMutation.isLoading || updateNewsMutation.isLoading}
                  >
                    {(createNewsMutation.isLoading || updateNewsMutation.isLoading) ? (
                      <>
                        <Spinner
                          as="span"
                          animation="border"
                          size="sm"
                          role="status"
                          aria-hidden="true"
                          className="me-2"
                        />
                        {isEditing ? 'Updating...' : 'Creating...'}
                      </>
                    ) : (
                      isEditing ? 'Update Article' : 'Create Article'
                    )}
                  </Button>
                  <Button
                    type="button"
                    variant="outline-secondary"
                    onClick={() => navigate('/reporter/news')}
                    disabled={createNewsMutation.isLoading || updateNewsMutation.isLoading}
                  >
                    Cancel
                  </Button>
                </div>
              </Form>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default CreateNews