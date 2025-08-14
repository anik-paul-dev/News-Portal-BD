import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Container from 'react-bootstrap/Container'
import Nav from 'react-bootstrap/Nav'
import Navbar from 'react-bootstrap/Navbar'
import NavDropdown from 'react-bootstrap/NavDropdown'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import InputGroup from 'react-bootstrap/InputGroup'

const NavigationBar = () => {
  const { user, isAuthenticated, logout, hasRole } = useAuth()
  const navigate = useNavigate()
  const [searchQuery, setSearchQuery] = useState('')

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery('')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/')
  }

  const categories = [
    { name: 'Sports', path: '/category/sports' },
    { name: 'Crime', path: '/category/crime' },
    { name: 'Politics', path: '/category/politics' },
    { name: 'Business', path: '/category/business' },
    { name: 'Entertainment', path: '/category/entertainment' },
    { name: 'Technology', path: '/category/technology' },
    { name: 'Health', path: '/category/health' },
    { name: 'Education', path: '/category/education' },
    { name: 'International', path: '/category/international' },
    { name: 'Local', path: '/category/local' },
  ]

  return (
    <Navbar bg="white" expand="lg" className="shadow-sm fixed-top">
      <Container fluid>
        <Navbar.Brand as={Link} to="/" className="fw-bold">
          NewsPortal
        </Navbar.Brand>
        
        <Navbar.Toggle aria-controls="basic-navbar-nav" />
        
        <Navbar.Collapse id="basic-navbar-nav">
          <Nav className="me-auto">
            <Nav.Link as={Link} to="/" className="fw-medium">
              Home
            </Nav.Link>
            
            <NavDropdown title="Categories" id="categories-dropdown">
              {categories.map((category) => (
                <NavDropdown.Item 
                  key={category.name} 
                  as={Link} 
                  to={category.path}
                >
                  {category.name}
                </NavDropdown.Item>
              ))}
            </NavDropdown>

            {isAuthenticated && hasRole('user') && (
              <Nav.Link as={Link} to="/dashboard" className="fw-medium">
                Dashboard
              </Nav.Link>
            )}

            {isAuthenticated && hasRole('reporter') && (
              <Nav.Link as={Link} to="/reporter" className="fw-medium">
                Reporter Panel
              </Nav.Link>
            )}

            {isAuthenticated && hasRole('admin') && (
              <Nav.Link as={Link} to="/admin" className="fw-medium">
                Admin Panel
              </Nav.Link>
            )}
          </Nav>

          <Form className="d-flex me-3" onSubmit={handleSearch}>
            <InputGroup>
              <Form.Control
                type="search"
                placeholder="Search news..."
                className="me-2"
                aria-label="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
              <Button variant="outline-primary" type="submit">
                Search
              </Button>
            </InputGroup>
          </Form>

          <Nav>
            {isAuthenticated ? (
              <NavDropdown title={user?.username || 'User'} id="user-dropdown">
                <NavDropdown.Item as={Link} to="/profile">
                  Profile
                </NavDropdown.Item>
                <NavDropdown.Divider />
                <NavDropdown.Item onClick={handleLogout}>
                  Logout
                </NavDropdown.Item>
              </NavDropdown>
            ) : (
              <>
                <Nav.Link as={Link} to="/login" className="fw-medium">
                  Login
                </Nav.Link>
                <Nav.Link as={Link} to="/register" className="fw-medium">
                  Register
                </Nav.Link>
              </>
            )}
          </Nav>
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}

export default NavigationBar