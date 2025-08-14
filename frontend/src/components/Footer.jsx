import React from 'react'
import { Link } from 'react-router-dom'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'

const Footer = () => {
  const categories = [
    { name: 'Sports', path: '/category/sports' },
    { name: 'Crime', path: '/category/crime' },
    { name: 'Politics', path: '/category/politics' },
    { name: 'Business', path: '/category/business' },
    { name: 'Entertainment', path: '/category/entertainment' },
  ]

  const quickLinks = [
    { name: 'About Us', path: '/about' },
    { name: 'Contact', path: '/contact' },
    { name: 'Privacy Policy', path: '/privacy' },
    { name: 'Terms of Service', path: '/terms' },
    { name: 'Advertise With Us', path: '/advertise' },
  ]

  return (
    <footer className="footer">
      <Container>
        <Row>
          <Col md={4} className="mb-4">
            <h5>NewsPortal</h5>
            <p>
              Your trusted source for the latest news and updates from around the world. 
              We deliver accurate, timely, and comprehensive news coverage.
            </p>
            <div className="social-links">
              <a href="#" className="text-white me-3">
                <i className="fab fa-facebook-f"></i>
              </a>
              <a href="#" className="text-white me-3">
                <i className="fab fa-twitter"></i>
              </a>
              <a href="#" className="text-white me-3">
                <i className="fab fa-instagram"></i>
              </a>
              <a href="#" className="text-white me-3">
                <i className="fab fa-linkedin-in"></i>
              </a>
            </div>
          </Col>
          
          <Col md={4} className="mb-4">
            <h5>Categories</h5>
            <ul className="footer-links">
              {categories.map((category) => (
                <li key={category.name}>
                  <Link to={category.path}>{category.name}</Link>
                </li>
              ))}
            </ul>
          </Col>
          
          <Col md={4} className="mb-4">
            <h5>Quick Links</h5>
            <ul className="footer-links">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link to={link.path}>{link.name}</Link>
                </li>
              ))}
            </ul>
          </Col>
        </Row>
        
        <Row>
          <Col className="text-center">
            <div className="footer-bottom">
              <p>&copy; 2024 NewsPortal. All rights reserved.</p>
            </div>
          </Col>
        </Row>
      </Container>
    </footer>
  )
}

export default Footer