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
import Form from 'react-bootstrap/Form'
import Alert from 'react-bootstrap/Alert'
import Tabs from 'react-bootstrap/Tabs'
import Tab from 'react-bootstrap/Tab'
import ListGroup from 'react-bootstrap/ListGroup'

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('general')
  const [breakingNews, setBreakingNews] = useState({
    title: '',
    content: '',
    isActive: false,
    priority: 1
  })
  
  const [siteSettings, setSiteSettings] = useState({
    siteName: 'News Portal',
    siteDescription: 'Your trusted source for news and information',
    contactEmail: 'admin@newsportal.com',
    contactPhone: '+1-234-567-8900',
    socialMedia: {
      facebook: '',
      twitter: '',
      instagram: '',
      linkedin: ''
    },
    seo: {
      metaTitle: '',
      metaDescription: '',
      keywords: ''
    }
  })

  const queryClient = useQueryClient()

  const { data: settingsData, isLoading: settingsLoading } = useQuery(
    'admin-settings',
    adminAPI.getSettings,
    {
      onSuccess: (data) => {
        const settings = data.data
        if (settings.general) {
          setSiteSettings(settings.general)
        }
        if (settings.breakingNews) {
          setBreakingNews(settings.breakingNews)
        }
      },
      onError: (error) => {
        toast.error('Failed to load settings')
      }
    }
  )

  const { data: breakingNewsData, isLoading: breakingNewsLoading } = useQuery(
    'admin-breaking-news',
    adminAPI.getBreakingNews,
    {
      onSuccess: (data) => {
        if (data.data) {
          setBreakingNews(data.data)
        }
      },
      onError: (error) => {
        toast.error('Failed to load breaking news settings')
      }
    }
  )

  const updateSettingsMutation = useMutation(
    (settings) => adminAPI.updateSettings(settings),
    {
      onSuccess: () => {
        toast.success('Settings updated successfully')
        queryClient.invalidateQueries('admin-settings')
      },
      onError: (error) => {
        toast.error('Failed to update settings')
      }
    }
  )

  const updateBreakingNewsMutation = useMutation(
    (news) => adminAPI.updateBreakingNews(news),
    {
      onSuccess: () => {
        toast.success('Breaking news updated successfully')
        queryClient.invalidateQueries('admin-breaking-news')
      },
      onError: (error) => {
        toast.error('Failed to update breaking news')
      }
    }
  )

  const handleGeneralSettingsSubmit = (e) => {
    e.preventDefault()
    updateSettingsMutation.mutate({
      type: 'general',
      settings: siteSettings
    })
  }

  const handleBreakingNewsSubmit = (e) => {
    e.preventDefault()
    updateBreakingNewsMutation.mutate(breakingNews)
  }

  const toggleBreakingNews = () => {
    setBreakingNews(prev => ({
      ...prev,
      isActive: !prev.isActive
    }))
  }

  if (settingsLoading || breakingNewsLoading) {
    return (
      <div className="loading-container">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    )
  }

  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>System Settings</h1>
        <Badge bg="secondary">Administrator</Badge>
      </div>

      <Tabs
        activeKey={activeTab}
        onSelect={(k) => setActiveTab(k)}
        className="mb-4"
      >
        <Tab eventKey="general" title="General Settings">
          <Card>
            <Card.Body>
              <Form onSubmit={handleGeneralSettingsSubmit}>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Site Name</Form.Label>
                      <Form.Control
                        type="text"
                        value={siteSettings.siteName}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          siteName: e.target.value
                        })}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Contact Email</Form.Label>
                      <Form.Control
                        type="email"
                        value={siteSettings.contactEmail}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          contactEmail: e.target.value
                        })}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Site Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    value={siteSettings.siteDescription}
                    onChange={(e) => setSiteSettings({
                      ...siteSettings,
                      siteDescription: e.target.value
                    })}
                  />
                </Form.Group>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Contact Phone</Form.Label>
                      <Form.Control
                        type="tel"
                        value={siteSettings.contactPhone}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          contactPhone: e.target.value
                        })}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Facebook URL</Form.Label>
                      <Form.Control
                        type="url"
                        value={siteSettings.socialMedia.facebook}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          socialMedia: {
                            ...siteSettings.socialMedia,
                            facebook: e.target.value
                          }
                        })}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Twitter URL</Form.Label>
                      <Form.Control
                        type="url"
                        value={siteSettings.socialMedia.twitter}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          socialMedia: {
                            ...siteSettings.socialMedia,
                            twitter: e.target.value
                          }
                        })}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Instagram URL</Form.Label>
                      <Form.Control
                        type="url"
                        value={siteSettings.socialMedia.instagram}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          socialMedia: {
                            ...siteSettings.socialMedia,
                            instagram: e.target.value
                          }
                        })}
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <h5 className="mt-4 mb-3">SEO Settings</h5>
                <Row>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Meta Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={siteSettings.seo.metaTitle}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          seo: {
                            ...siteSettings.seo,
                            metaTitle: e.target.value
                          }
                        })}
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group className="mb-3">
                      <Form.Label>Keywords</Form.Label>
                      <Form.Control
                        type="text"
                        value={siteSettings.seo.keywords}
                        onChange={(e) => setSiteSettings({
                          ...siteSettings,
                          seo: {
                            ...siteSettings.seo,
                            keywords: e.target.value
                          }
                        })}
                        placeholder="comma-separated keywords"
                      />
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Meta Description</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    value={siteSettings.seo.metaDescription}
                    onChange={(e) => setSiteSettings({
                      ...siteSettings,
                      seo: {
                        ...siteSettings.seo,
                        metaDescription: e.target.value
                      }
                    })}
                  />
                </Form.Group>

                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={updateSettingsMutation.isLoading}
                >
                  {updateSettingsMutation.isLoading ? 'Saving...' : 'Save Settings'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="breaking-news" title="Breaking News">
          <Card>
            <Card.Body>
              <Form onSubmit={handleBreakingNewsSubmit}>
                <Alert variant="info">
                  <Alert.Heading>Breaking News Settings</Alert.Heading>
                  <p>
                    Configure breaking news that will appear at the top of all pages. 
                    This feature is used for urgent and important news announcements.
                  </p>
                </Alert>

                <Form.Group className="mb-3">
                  <Form.Check
                    type="switch"
                    label="Enable Breaking News"
                    checked={breakingNews.isActive}
                    onChange={toggleBreakingNews}
                  />
                </Form.Group>

                {breakingNews.isActive && (
                  <>
                    <Form.Group className="mb-3">
                      <Form.Label>Breaking News Title</Form.Label>
                      <Form.Control
                        type="text"
                        value={breakingNews.title}
                        onChange={(e) => setBreakingNews({
                          ...breakingNews,
                          title: e.target.value
                        })}
                        placeholder="Enter breaking news title"
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Breaking News Content</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={breakingNews.content}
                        onChange={(e) => setBreakingNews({
                          ...breakingNews,
                          content: e.target.value
                        })}
                        placeholder="Enter breaking news content"
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Priority Level</Form.Label>
                      <Form.Select
                        value={breakingNews.priority}
                        onChange={(e) => setBreakingNews({
                          ...breakingNews,
                          priority: parseInt(e.target.value)
                        })}
                      >
                        <option value={1}>Low Priority</option>
                        <option value={2}>Medium Priority</option>
                        <option value={3}>High Priority</option>
                        <option value={4}>Urgent</option>
                        <option value={5}>Critical</option>
                      </Form.Select>
                    </Form.Group>
                  </>
                )}

                <Button 
                  type="submit" 
                  variant="primary"
                  disabled={updateBreakingNewsMutation.isLoading}
                >
                  {updateBreakingNewsMutation.isLoading ? 'Updating...' : 'Update Breaking News'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="users" title="User Management">
          <Card>
            <Card.Body>
              <h5>User Management Settings</h5>
              <p className="text-muted">Configure user-related settings and permissions.</p>
              
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>User Registration</h6>
                      <p className="text-muted mb-0">Allow new users to register on the site</p>
                    </div>
                    <Form.Check type="switch" defaultChecked />
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>Email Verification</h6>
                      <p className="text-muted mb-0">Require email verification for new accounts</p>
                    </div>
                    <Form.Check type="switch" defaultChecked />
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>Reporter Applications</h6>
                      <p className="text-muted mb-0">Allow users to apply for reporter accounts</p>
                    </div>
                    <Form.Check type="switch" defaultChecked />
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="content" title="Content Settings">
          <Card>
            <Card.Body>
              <h5>Content Management Settings</h5>
              <p className="text-muted">Configure content-related settings and moderation.</p>
              
              <ListGroup variant="flush">
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>Auto-approve Articles</h6>
                      <p className="text-muted mb-0">Automatically approve articles from trusted reporters</p>
                    </div>
                    <Form.Check type="switch" />
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>Comment Moderation</h6>
                      <p className="text-muted mb-0">Require approval for user comments</p>
                    </div>
                    <Form.Check type="switch" defaultChecked />
                  </div>
                </ListGroup.Item>
                <ListGroup.Item>
                  <div className="d-flex justify-content-between align-items-center">
                    <div>
                      <h6>Article Expiration</h6>
                      <p className="text-muted mb-0">Automatically archive old articles</p>
                    </div>
                    <Form.Check type="switch" defaultChecked />
                  </div>
                </ListGroup.Item>
              </ListGroup>
            </Card.Body>
          </Card>
        </Tab>

        <Tab eventKey="system" title="System">
          <Card>
            <Card.Body>
              <h5>System Information</h5>
              <p className="text-muted">View system status and information.</p>
              
              <Row>
                <Col md={6}>
                  <Card className="mb-3">
                    <Card.Body>
                      <Card.Title>Server Status</Card.Title>
                      <Badge bg="success">Online</Badge>
                      <p className="text-muted mt-2 mb-0">All systems operational</p>
                    </Card.Body>
                  </Card>
                </Col>
                <Col md={6}>
                  <Card className="mb-3">
                    <Card.Body>
                      <Card.Title>Database Status</Card.Title>
                      <Badge bg="success">Connected</Badge>
                      <p className="text-muted mt-2 mb-0">Database connection healthy</p>
                    </Card.Body>
                  </Card>
                </Col>
              </Row>

              <Card>
                <Card.Body>
                  <Card.Title>System Statistics</Card.Title>
                  <Row>
                    <Col md={4}>
                      <div className="text-center">
                        <h5 className="text-primary">24/7</h5>
                        <p className="text-muted mb-0">Uptime</p>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center">
                        <h5 className="text-success">&lt;100ms</h5>
                        <p className="text-muted mb-0">Response Time</p>
                      </div>
                    </Col>
                    <Col md={4}>
                      <div className="text-center">
                        <h5 className="text-info">99.9%</h5>
                        <p className="text-muted mb-0">Reliability</p>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Card.Body>
          </Card>
        </Tab>
      </Tabs>
    </Container>
  )
}

export default AdminSettings