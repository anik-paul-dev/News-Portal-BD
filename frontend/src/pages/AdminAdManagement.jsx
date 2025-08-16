// pages/AdminAdManagement.jsx
import React, { useState, useEffect } from 'react'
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

const AdminAdManagement = () => {
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [typeFilter, setTypeFilter] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const [selectedAd, setSelectedAd] = useState(null)
  const [showEditModal, setShowEditModal] = useState(false)
  const [showDeleteModal, setShowDeleteModal] = useState(false)
  const [showCreateModal, setShowCreateModal] = useState(false)
  const [editForm, setEditForm] = useState({})
  const [createForm, setCreateForm] = useState({
    title: '',
    description: '',
    imageUrl: '',
    videoUrl: '',
    targetUrl: '',
    type: 'banner',
    status: 'active',
    startDate: '',
    endDate: '',
    budget: 0
  })
  
  const queryClient = useQueryClient()
  
  // Prepare API parameters to match backend expectations
  const getApiParams = () => {
    const params = {
      page: currentPage
    }
    
    if (searchTerm) {
      params.search = searchTerm
    }
    
    if (statusFilter !== 'all') {
      params.status = statusFilter
    }
    
    if (typeFilter !== 'all') {
      params.type = typeFilter
    }
    
    return params
  }
  
  // Enable refetch on window focus for real-time updates
  const { data: adsData, isLoading, isFetching, error } = useQuery(
    ['admin-ads', { searchTerm, statusFilter, typeFilter, currentPage }],
    () => adminAPI.getAds(getApiParams()),
    {
      onError: (error) => {
        toast.error('Failed to load advertisements')
      },
      refetchOnWindowFocus: false, // Prevent unnecessary refetching
      keepPreviousData: true // Keep previous data while fetching new data
    }
  )
  
  const createAdMutation = useMutation(
    (adData) => adminAPI.createAd(adData),
    {
      onSuccess: () => {
        toast.success('Advertisement created successfully')
        queryClient.invalidateQueries('admin-ads')
        setShowCreateModal(false)
        setCreateForm({
          title: '',
          description: '',
          imageUrl: '',
          videoUrl: '',
          targetUrl: '',
          type: 'banner',
          status: 'active',
          startDate: '',
          endDate: '',
          budget: 0
        })
      },
      onError: (error) => {
        if (error.response?.data?.errors) {
          error.response.data.errors.forEach(err => {
            toast.error(err.msg);
          });
        } else {
          toast.error('Failed to create advertisement');
        }
      }
    }
  )
  
  const updateAdMutation = useMutation(
    (adData) => adminAPI.updateAd(adData),
    {
      onSuccess: () => {
        toast.success('Advertisement updated successfully')
        queryClient.invalidateQueries('admin-ads')
        setShowEditModal(false)
      },
      onError: (error) => {
        if (error.response?.data?.errors) {
          error.response.data.errors.forEach(err => {
            toast.error(err.msg);
          });
        } else {
          toast.error('Failed to update advertisement');
        }
      }
    }
  )
  
  const deleteAdMutation = useMutation(
    (adId) => adminAPI.deleteAd(adId),
    {
      onSuccess: () => {
        toast.success('Advertisement deleted successfully')
        queryClient.invalidateQueries('admin-ads')
        setShowDeleteModal(false)
      },
      onError: (error) => {
        toast.error('Failed to delete advertisement')
      }
    }
  )
  
  const toggleAdStatusMutation = useMutation(
    (adId) => adminAPI.toggleAdStatus(adId),
    {
      onSuccess: () => {
        toast.success('Advertisement status updated successfully')
        queryClient.invalidateQueries('admin-ads')
      },
      onError: (error) => {
        toast.error('Failed to update advertisement status')
        console.error('Toggle status error:', error);
      }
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
  
  const handleEdit = (ad) => {
    setSelectedAd(ad)
    setEditForm({
      id: ad._id,
      title: ad.title,
      description: ad.description,
      imageUrl: ad.images && ad.images.length > 0 ? ad.images[0].url : '',
      videoUrl: ad.videoUrl || '',
      targetUrl: ad.targetUrl,
      type: ad.type,
      status: ad.status,
      startDate: ad.schedule.startDate ? new Date(ad.schedule.startDate).toISOString().split('T')[0] : '',
      endDate: ad.schedule.endDate ? new Date(ad.schedule.endDate).toISOString().split('T')[0] : '',
      budget: ad.budget.total
    })
    setShowEditModal(true)
  }
  
  const handleDelete = (ad) => {
    setSelectedAd(ad)
    setShowDeleteModal(true)
  }
  
  const handleUpdateAd = () => {
    const formattedFormData = {
      ...editForm,
      startDate: editForm.startDate ? new Date(editForm.startDate).toISOString() : undefined,
      endDate: editForm.endDate ? new Date(editForm.endDate).toISOString() : undefined
    };
    updateAdMutation.mutate(formattedFormData)
  }
  
  const handleCreateAd = () => {
    const formattedFormData = {
      ...createForm,
      startDate: createForm.startDate ? new Date(createForm.startDate).toISOString() : undefined,
      endDate: createForm.endDate ? new Date(createForm.endDate).toISOString() : undefined
    };
    createAdMutation.mutate(formattedFormData)
  }
  
  const confirmDelete = () => {
    deleteAdMutation.mutate(selectedAd._id)
  }
  
  const handleToggleStatus = (adId) => {
    toggleAdStatusMutation.mutate(adId)
  }
  
  const handleSearchSubmit = (e) => {
    e.preventDefault()
    // Search is handled by the onChange event
  }
  
  const filteredAds = adsData?.data?.ads || []
  const totalPages = adsData?.data?.totalPages || 1
  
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
          <p>Failed to load advertisements. Please try again later.</p>
        </div>
      </Container>
    )
  }
  
  return (
    <Container fluid>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Advertisement Management</h1>
        <Button variant="primary" onClick={() => setShowCreateModal(true)}>
          Create New Ad
        </Button>
      </div>
      
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{adsData?.data?.statistics?.totalAds || 0}</div>
              <div className="stat-label">Total Ads</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{adsData?.data?.statistics?.activeAds || 0}</div>
              <div className="stat-label">Active Ads</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{adsData?.data?.statistics?.totalClicks || 0}</div>
              <div className="stat-label">Total Clicks</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{adsData?.data?.statistics?.totalImpressions || 0}</div>
              <div className="stat-label">Total Impressions</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Filters */}
      <Card className="mb-4">
        <Card.Body>
          <Row>
            <Col md={4}>
              <Form onSubmit={handleSearchSubmit}>
                <InputGroup>
                  <Form.Control
                    placeholder="Search advertisements..."
                    value={searchTerm}
                    onChange={(e) => {
                      setSearchTerm(e.target.value)
                      setCurrentPage(1)
                    }}
                  />
                  <Button variant="outline-secondary" type="submit">
                    Search
                  </Button>
                </InputGroup>
              </Form>
            </Col>
            <Col md={4}>
              <Form.Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="all">All Status</option>
                <option value="active">Active</option>
                <option value="paused">Paused</option>
                <option value="expired">Expired</option>
              </Form.Select>
            </Col>
            <Col md={4}>
              <Form.Select
                value={typeFilter}
                onChange={(e) => {
                  setTypeFilter(e.target.value)
                  setCurrentPage(1)
                }}
              >
                <option value="all">All Types</option>
                <option value="banner">Banner</option>
                <option value="sidebar">Sidebar</option>
                <option value="popup">Popup</option>
                <option value="video">Video</option>
              </Form.Select>
            </Col>
          </Row>
        </Card.Body>
      </Card>
      
      {/* Ads Table */}
      <Card>
        <Card.Body>
          {filteredAds.length > 0 ? (
            <>
              <Table striped bordered hover responsive>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Clicks</th>
                    <th>Impressions</th>
                    <th>Start Date</th>
                    <th>End Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredAds.map((ad) => (
                    <tr key={ad._id}>
                      <td className="text-truncate" style={{ maxWidth: '200px' }}>
                        {ad.title}
                      </td>
                      <td>
                        <Badge bg="info">{ad.type}</Badge>
                      </td>
                      <td>
                        <Badge bg={
                          ad.status === 'active' ? 'success' :
                          ad.status === 'paused' ? 'warning' :
                          ad.status === 'expired' ? 'danger' : 'secondary'
                        }>
                          {ad.status}
                        </Badge>
                      </td>
                      <td>{ad.statistics?.clicks || 0}</td>
                      <td>{ad.statistics?.impressions || 0}</td>
                      <td>{ad.schedule?.startDate ? formatDate(ad.schedule.startDate) : '-'}</td>
                      <td>{ad.schedule?.endDate ? formatDate(ad.schedule.endDate) : '-'}</td>
                      <td>
                        <div className="btn-group" role="group">
                          <Button
                            variant="outline-primary"
                            size="sm"
                            onClick={() => handleEdit(ad)}
                          >
                            Edit
                          </Button>
                          <Button
                            variant={ad.status === 'active' ? 'outline-warning' : 'outline-success'}
                            size="sm"
                            onClick={() => handleToggleStatus(ad._id)}
                            disabled={toggleAdStatusMutation.isLoading}
                          >
                            {ad.status === 'active' ? 'Pause' : 'Activate'}
                          </Button>
                          <Button
                            variant="outline-danger"
                            size="sm"
                            onClick={() => handleDelete(ad)}
                            disabled={deleteAdMutation.isLoading}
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
                    disabled={currentPage === 1 || isFetching}
                    onClick={() => setCurrentPage(currentPage - 1)}
                  >
                    Previous
                  </Button>
                  <span className="mx-3 align-self-center">
                    Page {currentPage} of {totalPages}
                    {isFetching && (
                      <Spinner 
                        as="span" 
                        animation="border" 
                        size="sm" 
                        role="status" 
                        aria-hidden="true"
                        className="ms-2"
                      />
                    )}
                  </span>
                  <Button
                    variant="outline-primary"
                    disabled={currentPage === totalPages || isFetching}
                    onClick={() => setCurrentPage(currentPage + 1)}
                  >
                    Next
                  </Button>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-4">
              <p className="text-muted">
                {isFetching ? 'Searching...' : 'No advertisements found.'}
              </p>
              {!isFetching && (
                <Button variant="primary" onClick={() => setShowCreateModal(true)}>
                  Create Your First Ad
                </Button>
              )}
            </div>
          )}
        </Card.Body>
      </Card>
      
      {/* Create Ad Modal */}
      <Modal show={showCreateModal} onHide={() => setShowCreateModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Create New Advertisement</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    type="text"
                    value={createForm.title}
                    onChange={(e) => setCreateForm({...createForm, title: e.target.value})}
                    required
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Type</Form.Label>
                  <Form.Select
                    value={createForm.type}
                    onChange={(e) => setCreateForm({...createForm, type: e.target.value})}
                  >
                    <option value="banner">Banner</option>
                    <option value="sidebar">Sidebar</option>
                    <option value="popup">Popup</option>
                    <option value="video">Video</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={createForm.description}
                onChange={(e) => setCreateForm({...createForm, description: e.target.value})}
              />
            </Form.Group>
            
            {/* Show Image URL for all ad types */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Image URL</Form.Label>
                  <Form.Control
                    type="url"
                    value={createForm.imageUrl}
                    onChange={(e) => setCreateForm({...createForm, imageUrl: e.target.value})}
                  />
                  <Form.Text className="text-muted">
                    {createForm.type === 'video' ? 'This will be used as a thumbnail for the video' : 'Required for banner, sidebar, and popup ads'}
                  </Form.Text>
                </Form.Group>
              </Col>
              
              {/* Show Video URL only for video ads */}
              {createForm.type === 'video' && (
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Video URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={createForm.videoUrl}
                      onChange={(e) => setCreateForm({...createForm, videoUrl: e.target.value})}
                    />
                    <Form.Text className="text-muted">
                      Required for video ads
                    </Form.Text>
                  </Form.Group>
                </Col>
              )}
              
              {/* Show Target URL field if video URL is not shown */}
              {createForm.type !== 'video' && (
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Target URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={createForm.targetUrl}
                      onChange={(e) => setCreateForm({...createForm, targetUrl: e.target.value})}
                      required
                    />
                  </Form.Group>
                </Col>
              )}
            </Row>
            
            {/* Show Target URL for video ads in a separate row */}
            {createForm.type === 'video' && (
              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>Target URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={createForm.targetUrl}
                      onChange={(e) => setCreateForm({...createForm, targetUrl: e.target.value})}
                      required
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}
            
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={createForm.startDate}
                    onChange={(e) => setCreateForm({...createForm, startDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={createForm.endDate}
                    onChange={(e) => setCreateForm({...createForm, endDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Budget ($)</Form.Label>
                  <Form.Control
                    type="number"
                    value={createForm.budget}
                    onChange={(e) => setCreateForm({...createForm, budget: parseFloat(e.target.value) || 0})}
                  />
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowCreateModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleCreateAd}
            disabled={createAdMutation.isLoading}
          >
            {createAdMutation.isLoading ? 'Creating...' : 'Create Ad'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Edit Ad Modal */}
      <Modal show={showEditModal} onHide={() => setShowEditModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Edit Advertisement</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <Form>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Title</Form.Label>
                  <Form.Control
                    type="text"
                    value={editForm.title || ''}
                    onChange={(e) => setEditForm({...editForm, title: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Type</Form.Label>
                  <Form.Select
                    value={editForm.type || ''}
                    onChange={(e) => setEditForm({...editForm, type: e.target.value})}
                  >
                    <option value="banner">Banner</option>
                    <option value="sidebar">Sidebar</option>
                    <option value="popup">Popup</option>
                    <option value="video">Video</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
            
            <Form.Group className="mb-3">
              <Form.Label>Description</Form.Label>
              <Form.Control
                as="textarea"
                rows={3}
                value={editForm.description || ''}
                onChange={(e) => setEditForm({...editForm, description: e.target.value})}
              />
            </Form.Group>
            
            {/* Show Image URL for all ad types */}
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Image URL</Form.Label>
                  <Form.Control
                    type="url"
                    value={editForm.imageUrl || ''}
                    onChange={(e) => setEditForm({...editForm, imageUrl: e.target.value})}
                  />
                  <Form.Text className="text-muted">
                    {editForm.type === 'video' ? 'This will be used as a thumbnail for the video' : 'Required for banner, sidebar, and popup ads'}
                  </Form.Text>
                </Form.Group>
              </Col>
              
              {/* Show Video URL only for video ads */}
              {editForm.type === 'video' && (
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Video URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={editForm.videoUrl || ''}
                      onChange={(e) => setEditForm({...editForm, videoUrl: e.target.value})}
                    />
                    <Form.Text className="text-muted">
                      Required for video ads
                    </Form.Text>
                  </Form.Group>
                </Col>
              )}
              
              {/* Show Target URL field if video URL is not shown */}
              {editForm.type !== 'video' && (
                <Col md={6}>
                  <Form.Group className="mb-3">
                    <Form.Label>Target URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={editForm.targetUrl || ''}
                      onChange={(e) => setEditForm({...editForm, targetUrl: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              )}
            </Row>
            
            {/* Show Target URL for video ads in a separate row */}
            {editForm.type === 'video' && (
              <Row>
                <Col md={12}>
                  <Form.Group className="mb-3">
                    <Form.Label>Target URL</Form.Label>
                    <Form.Control
                      type="url"
                      value={editForm.targetUrl || ''}
                      onChange={(e) => setEditForm({...editForm, targetUrl: e.target.value})}
                    />
                  </Form.Group>
                </Col>
              </Row>
            )}
            
            <Row>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={editForm.startDate || ''}
                    onChange={(e) => setEditForm({...editForm, startDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={editForm.endDate || ''}
                    onChange={(e) => setEditForm({...editForm, endDate: e.target.value})}
                  />
                </Form.Group>
              </Col>
              <Col md={4}>
                <Form.Group className="mb-3">
                  <Form.Label>Budget ($)</Form.Label>
                  <Form.Control
                    type="number"
                    value={editForm.budget || 0}
                    onChange={(e) => setEditForm({...editForm, budget: parseFloat(e.target.value) || 0})}
                  />
                </Form.Group>
              </Col>
            </Row>
            <Row>
              <Col md={6}>
                <Form.Group className="mb-3">
                  <Form.Label>Status</Form.Label>
                  <Form.Select
                    value={editForm.status || ''}
                    onChange={(e) => setEditForm({...editForm, status: e.target.value})}
                  >
                    <option value="active">Active</option>
                    <option value="paused">Paused</option>
                    <option value="expired">Expired</option>
                  </Form.Select>
                </Form.Group>
              </Col>
            </Row>
          </Form>
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowEditModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="primary" 
            onClick={handleUpdateAd}
            disabled={updateAdMutation.isLoading}
          >
            {updateAdMutation.isLoading ? 'Updating...' : 'Update Ad'}
          </Button>
        </Modal.Footer>
      </Modal>
      
      {/* Delete Ad Modal */}
      <Modal show={showDeleteModal} onHide={() => setShowDeleteModal(false)}>
        <Modal.Header closeButton>
          <Modal.Title>Confirm Delete</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          Are you sure you want to delete the advertisement "{selectedAd?.title}"? This action cannot be undone.
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowDeleteModal(false)}>
            Cancel
          </Button>
          <Button 
            variant="danger" 
            onClick={confirmDelete}
            disabled={deleteAdMutation.isLoading}
          >
            {deleteAdMutation.isLoading ? 'Deleting...' : 'Delete Ad'}
          </Button>
        </Modal.Footer>
      </Modal>
    </Container>
  )
}

export default AdminAdManagement