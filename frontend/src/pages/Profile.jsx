import React, { useState } from 'react'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { userAPI, authAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Form from 'react-bootstrap/Form'
import Button from 'react-bootstrap/Button'
import Badge from 'react-bootstrap/Badge'
import Spinner from 'react-bootstrap/Spinner'
import Tabs from 'react-bootstrap/Tabs'
import Tab from 'react-bootstrap/Tab'
import { Link } from 'react-router-dom'

const Profile = () => {
  const { user, updateProfile: updateAuthProfile } = useAuth()
  const queryClient = useQueryClient()
  const [activeTab, setActiveTab] = useState('profile')
  const [profileForm, setProfileForm] = useState({
    username: '',
    email: '',
    profile: {
      firstName: '',
      lastName: '',
      bio: '',
      phone: '',
      address: '',
      dateOfBirth: ''
    },
    preferences: {
      favoriteGenres: [],
      emailNotifications: true,
      pushNotifications: true
    }
  })
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  })

  const { data: profileData, isLoading } = useQuery(
    'user-profile',
    userAPI.getProfile,
    {
      onSuccess: (data) => {
        const profile = data.data
        setProfileForm({
          username: profile.username,
          email: profile.email,
          profile: {
            firstName: profile.profile?.firstName || '',
            lastName: profile.profile?.lastName || '',
            bio: profile.profile?.bio || '',
            phone: profile.profile?.phone || '',
            address: profile.profile?.address || '',
            dateOfBirth: profile.profile?.dateOfBirth ? 
              new Date(profile.profile.dateOfBirth).toISOString().split('T')[0] : ''
          },
          preferences: {
            favoriteGenres: profile.preferences?.favoriteGenres || [],
            emailNotifications: profile.preferences?.emailNotifications ?? true,
            pushNotifications: profile.preferences?.pushNotifications ?? true
          }
        })
      }
    }
  )

  const updateProfileMutation = useMutation(
    (profileData) => userAPI.updateProfile(profileData),
    {
      onSuccess: (data) => {
        updateAuthProfile(data.data.user)
        queryClient.invalidateQueries('user-profile')
        toast.success('Profile updated successfully!')
      },
      onError: (error) => {
        toast.error('Failed to update profile')
      }
    }
  )

  const changePasswordMutation = useMutation(
    (passwordData) => authAPI.changePassword(passwordData),
    {
      onSuccess: () => {
        setPasswordForm({
          currentPassword: '',
          newPassword: '',
          confirmPassword: ''
        })
        toast.success('Password changed successfully!')
      },
      onError: (error) => {
        toast.error('Failed to change password')
      }
    }
  )

  const handleProfileSubmit = (e) => {
    e.preventDefault()
    updateProfileMutation.mutate(profileForm)
  }

  const handlePasswordSubmit = (e) => {
    e.preventDefault()
    
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New passwords do not match')
      return
    }
    
    if (passwordForm.newPassword.length < 6) {
      toast.error('New password must be at least 6 characters long')
      return
    }

    changePasswordMutation.mutate({
      currentPassword: passwordForm.currentPassword,
      newPassword: passwordForm.newPassword
    })
  }

  const handleGenreToggle = (genre) => {
    const currentGenres = profileForm.preferences.favoriteGenres
    const updatedGenres = currentGenres.includes(genre)
      ? currentGenres.filter(g => g !== genre)
      : [...currentGenres, genre]
    
    setProfileForm({
      ...profileForm,
      preferences: {
        ...profileForm.preferences,
        favoriteGenres: updatedGenres
      }
    })
  }

  const genres = [
    'sports', 'crime', 'politics', 'business', 'entertainment', 
    'technology', 'health', 'education', 'international', 'local'
  ]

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

  if (isLoading) {
    return (
      <div className="loading-container">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    )
  }

  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Profile</h1>
        <Badge bg="info" className="fs-6">
          {user?.role}
        </Badge>
      </div>

      <Row>
        <Col lg={8}>
          <Card>
            <Card.Body>
              <Tabs
                activeKey={activeTab}
                onSelect={(k) => setActiveTab(k)}
                className="mb-4"
              >
                <Tab eventKey="profile" title="Profile Information">
                  <Form onSubmit={handleProfileSubmit}>
                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Username</Form.Label>
                          <Form.Control
                            type="text"
                            value={profileForm.username}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              username: e.target.value
                            })}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Email</Form.Label>
                          <Form.Control
                            type="email"
                            value={profileForm.email}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              email: e.target.value
                            })}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>First Name</Form.Label>
                          <Form.Control
                            type="text"
                            value={profileForm.profile.firstName}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              profile: {
                                ...profileForm.profile,
                                firstName: e.target.value
                              }
                            })}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Last Name</Form.Label>
                          <Form.Control
                            type="text"
                            value={profileForm.profile.lastName}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              profile: {
                                ...profileForm.profile,
                                lastName: e.target.value
                              }
                            })}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Bio</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={profileForm.profile.bio}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          profile: {
                            ...profileForm.profile,
                            bio: e.target.value
                          }
                        })}
                      />
                    </Form.Group>

                    <Row>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Phone</Form.Label>
                          <Form.Control
                            type="tel"
                            value={profileForm.profile.phone}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              profile: {
                                ...profileForm.profile,
                                phone: e.target.value
                              }
                            })}
                          />
                        </Form.Group>
                      </Col>
                      <Col md={6}>
                        <Form.Group className="mb-3">
                          <Form.Label>Date of Birth</Form.Label>
                          <Form.Control
                            type="date"
                            value={profileForm.profile.dateOfBirth}
                            onChange={(e) => setProfileForm({
                              ...profileForm,
                              profile: {
                                ...profileForm.profile,
                                dateOfBirth: e.target.value
                              }
                            })}
                          />
                        </Form.Group>
                      </Col>
                    </Row>

                    <Form.Group className="mb-3">
                      <Form.Label>Address</Form.Label>
                      <Form.Control
                        type="text"
                        value={profileForm.profile.address}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          profile: {
                            ...profileForm.profile,
                            address: e.target.value
                          }
                        })}
                      />
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={updateProfileMutation.isLoading}
                    >
                      {updateProfileMutation.isLoading ? 'Updating...' : 'Update Profile'}
                    </Button>
                  </Form>
                </Tab>

                <Tab eventKey="preferences" title="Preferences">
                  <Form>
                    <Form.Group className="mb-4">
                      <Form.Label>Favorite Genres</Form.Label>
                      <div className="d-flex flex-wrap gap-2">
                        {genres.map((genre) => (
                          <Badge
                            key={genre}
                            className={`category-badge ${getCategoryBadgeClass(genre)} ${profileForm.preferences.favoriteGenres.includes(genre) ? 'active' : ''}`}
                            style={{ cursor: 'pointer' }}
                            onClick={() => handleGenreToggle(genre)}
                          >
                            {genre.charAt(0).toUpperCase() + genre.slice(1)}
                          </Badge>
                        ))}
                      </div>
                      <Form.Text className="text-muted">
                        Select your favorite news categories for personalized recommendations.
                      </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        label="Email Notifications"
                        checked={profileForm.preferences.emailNotifications}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          preferences: {
                            ...profileForm.preferences,
                            emailNotifications: e.target.checked
                          }
                        })}
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Check
                        type="switch"
                        label="Push Notifications"
                        checked={profileForm.preferences.pushNotifications}
                        onChange={(e) => setProfileForm({
                          ...profileForm,
                          preferences: {
                            ...profileForm.preferences,
                            pushNotifications: e.target.checked
                          }
                        })}
                      />
                    </Form.Group>

                    <Button
                      variant="primary"
                      onClick={() => updateProfileMutation.mutate(profileForm)}
                      disabled={updateProfileMutation.isLoading}
                    >
                      {updateProfileMutation.isLoading ? 'Updating...' : 'Save Preferences'}
                    </Button>
                  </Form>
                </Tab>

                <Tab eventKey="security" title="Security">
                  <Form onSubmit={handlePasswordSubmit}>
                    <Form.Group className="mb-3">
                      <Form.Label>Current Password</Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.currentPassword}
                        onChange={(e) => setPasswordForm({
                          ...passwordForm,
                          currentPassword: e.target.value
                        })}
                        required
                      />
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>New Password</Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.newPassword}
                        onChange={(e) => setPasswordForm({
                          ...passwordForm,
                          newPassword: e.target.value
                        })}
                        required
                      />
                      <Form.Text className="text-muted">
                        Password must be at least 6 characters long.
                      </Form.Text>
                    </Form.Group>

                    <Form.Group className="mb-3">
                      <Form.Label>Confirm New Password</Form.Label>
                      <Form.Control
                        type="password"
                        value={passwordForm.confirmPassword}
                        onChange={(e) => setPasswordForm({
                          ...passwordForm,
                          confirmPassword: e.target.value
                        })}
                        required
                      />
                    </Form.Group>

                    <Button
                      type="submit"
                      variant="primary"
                      disabled={changePasswordMutation.isLoading}
                    >
                      {changePasswordMutation.isLoading ? 'Changing...' : 'Change Password'}
                    </Button>
                  </Form>
                </Tab>
              </Tabs>
            </Card.Body>
          </Card>
        </Col>

        <Col lg={4}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-3">Account Information</Card.Title>
              <div className="account-info">
                <div className="mb-3">
                  <strong>Username:</strong> {user?.username}
                </div>
                <div className="mb-3">
                  <strong>Email:</strong> {user?.email}
                </div>
                <div className="mb-3">
                  <strong>Role:</strong> {user?.role}
                </div>
                {user?.reporterType && (
                  <div className="mb-3">
                    <strong>Reporter Type:</strong> {user.reporterType}
                  </div>
                )}
                <div className="mb-3">
                  <strong>Member Since:</strong> {new Date(user?.profile?.joinDate).toLocaleDateString()}
                </div>
                <div className="mb-3">
                  <strong>Last Login:</strong> {user?.lastLogin ? new Date(user.lastLogin).toLocaleDateString() : 'Never'}
                </div>
              </div>
            </Card.Body>
          </Card>

          <Card>
            <Card.Body>
              <Card.Title className="mb-3">Quick Links</Card.Title>
              <div className="d-grid gap-2">
                <Button as={Link} to="/dashboard" variant="outline-primary">
                  Dashboard
                </Button>
                <Button as={Link} to="/saved-articles" variant="outline-secondary">
                  Saved Articles
                </Button>
                <Button as={Link} to="/reading-history" variant="outline-info">
                  Reading History
                </Button>
                {user?.role === 'reporter' && (
                  <Button as={Link} to="/reporter" variant="outline-warning">
                    Reporter Panel
                  </Button>
                )}
                {user?.role === 'admin' && (
                  <Button as={Link} to="/admin" variant="outline-danger">
                    Admin Panel
                  </Button>
                )}
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Profile