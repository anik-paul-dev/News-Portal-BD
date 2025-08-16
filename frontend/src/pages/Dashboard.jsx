// pages/Dashboard.jsx
import React, { useState, useEffect, useRef } from 'react'
import { useQuery } from 'react-query'
import { userAPI, adAPI } from '../utils/api'
import { toast } from 'react-hot-toast'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'
import { Link } from 'react-router-dom'

const AdComponent = ({ ad, onImpression, onClick }) => {
  const impressionTracked = useRef(false);
  const videoRef = useRef(null);
  
  useEffect(() => {
    if (!impressionTracked.current && ad._id) {
      onImpression(ad._id);
      impressionTracked.current = true;
    }
  }, [ad._id, onImpression]);

  const handleClick = () => {
    onClick(ad._id);
    window.open(ad.targetUrl, '_blank', 'noopener,noreferrer');
  };

  const handleVideoClick = (e) => {
    e.stopPropagation();
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
      } else {
        videoRef.current.pause();
      }
    }
  };

  // Render based on ad type
  if (ad.type === 'banner') {
    return (
      <Card className="mb-3 ad-banner" onClick={handleClick}>
        {ad.images && ad.images.length > 0 && (
          <Card.Img variant="top" src={ad.images[0].url} alt={ad.title} />
        )}
        <Card.Body>
          <Card.Title>{ad.title}</Card.Title>
          <Card.Text>{ad.description}</Card.Text>
          <Button variant="primary">Learn More</Button>
        </Card.Body>
      </Card>
    );
  } else if (ad.type === 'sidebar') {
    return (
      <Card className="mb-3 ad-sidebar" onClick={handleClick}>
        {ad.images && ad.images.length > 0 && (
          <Card.Img variant="top" src={ad.images[0].url} alt={ad.title} />
        )}
        <Card.Body>
          <Card.Title>{ad.title}</Card.Title>
          <Card.Text>{ad.description}</Card.Text>
          <Button variant="primary" size="sm">Learn More</Button>
        </Card.Body>
      </Card>
    );
  } else if (ad.type === 'video') {
    return (
      <Card className="mb-3 ad-video" onClick={handleClick}>
        <div className="video-container" onClick={handleVideoClick}>
          {ad.videoUrl ? (
            <video 
              ref={videoRef}
              src={ad.videoUrl}
              controls
              className="w-100"
              style={{ maxHeight: '200px' }}
              poster={ad.images && ad.images.length > 0 ? ad.images[0].url : undefined}
            />
          ) : (
            <div className="video-placeholder bg-secondary d-flex align-items-center justify-content-center" style={{ height: '200px' }}>
              <span className="text-white">No video available</span>
            </div>
          )}
        </div>
        <Card.Body>
          <Card.Title>{ad.title}</Card.Title>
          <Card.Text>{ad.description}</Card.Text>
          <Button variant="primary">Learn More</Button>
        </Card.Body>
      </Card>
    );
  } else if (ad.type === 'popup') {
    // Popup ads are handled separately
    return null;
  }
  return null;
};

const Dashboard = () => {
  const { data: dashboardData, isLoading, error } = useQuery(
    'user-dashboard',
    userAPI.getDashboard,
    {
      onError: (error) => {
        toast.error('Failed to load dashboard data')
      }
    }
  )
  
  // Ad tracking functions
  const trackAdImpression = async (adId) => {
    try {
      await adAPI.trackImpression(adId);
    } catch (error) {
      console.error('Failed to track ad impression:', error);
    }
  };
  
  const trackAdClick = async (adId) => {
    try {
      await adAPI.trackClick(adId);
    } catch (error) {
      console.error('Failed to track ad click:', error);
    }
  };

  // Fetch ads by type
  const { data: bannerAds } = useQuery(
    'dashboard-banner-ads',
    () => adAPI.getAds({ type: 'banner', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Dashboard banner ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load dashboard banner ads:', error);
      }
    }
  );
  
  const { data: sidebarAds } = useQuery(
    'dashboard-sidebar-ads',
    () => adAPI.getAds({ type: 'sidebar', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Dashboard sidebar ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load dashboard sidebar ads:', error);
      }
    }
  );
  
  const { data: videoAds } = useQuery(
    'dashboard-video-ads',
    () => adAPI.getAds({ type: 'video', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Dashboard video ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load dashboard video ads:', error);
      }
    }
  );
  
  const { data: popupAds } = useQuery(
    'dashboard-popup-ads',
    () => adAPI.getAds({ type: 'popup', status: 'active', limit: 1 }),
    {
      onSuccess: (data) => {
        console.log('Dashboard popup ads:', data);
        // Show popup ad if available
        if (data?.data?.ads?.length > 0) {
          const ad = data.data.ads[0];
          // Track impression for popup
          trackAdImpression(ad._id);
          
          // Create centered popup
          const width = 600;
          const height = 500;
          const left = (window.innerWidth - width) / 2;
          const top = (window.innerHeight - height) / 2;
          
          const popup = window.open('', '_blank', `width=${width},height=${height},left=${left},top=${top}`);
          if (popup) {
            popup.document.write(`
              <html>
                <head>
                  <title>Advertisement</title>
                  <style>
                    body { margin: 0; padding: 20px; font-family: Arial, sans-serif; text-align: center; }
                    .popup-container { max-width: 100%; margin: 0 auto; }
                    img { max-width: 100%; height: auto; max-height: 400px; }
                    .close-btn { margin-top: 20px; padding: 8px 16px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; }
                  </style>
                </head>
                <body>
                  <div class="popup-container">
                    ${ad.videoUrl ? 
                      `<video src="${ad.videoUrl}" controls style="max-width: 100%; max-height: 400px;"></video>` :
                      ad.images && ad.images.length > 0 ? 
                      `<img src="${ad.images[0].url}" alt="${ad.title}">` : 
                      `<h2>${ad.title}</h2>`
                    }
                    <p>${ad.description}</p>
                    <button class="close-btn" onclick="window.close()">Close</button>
                  </div>
                </body>
              </html>
            `);
            
            // Track click when popup is closed
            popup.onbeforeunload = () => {
              trackAdClick(ad._id);
            };
          }
        }
      },
      onError: (error) => {
        console.error('Failed to load dashboard popup ads:', error);
      }
    }
  );
  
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
          <p>Failed to load dashboard. Please try again later.</p>
        </div>
      </Container>
    )
  }
  
  const dashboard = dashboardData?.data || {}
  
  return (
    <Container>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h1>Dashboard</h1>
        <Button as={Link} to="/profile" variant="outline-primary">
          Edit Profile
        </Button>
      </div>
      
      {/* Statistics Cards */}
      <Row className="mb-4">
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.readArticles || 0}</div>
              <div className="stat-label">Articles Read</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.statistics?.savedArticles || 0}</div>
              <div className="stat-label">Saved Articles</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.breakingNews?.length || 0}</div>
              <div className="stat-label">Breaking News</div>
            </Card.Body>
          </Card>
        </Col>
        <Col md={6} lg={3}>
          <Card className="stat-card">
            <Card.Body>
              <div className="stat-number">{dashboard.trendingNews?.length || 0}</div>
              <div className="stat-label">Trending News</div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
      
      {/* Banner Ads */}
      {bannerAds?.data?.ads && bannerAds.data.ads.length > 0 && (
        <div className="mb-4">
          <h2 className="mb-3">Sponsored Content</h2>
          <Row>
            {bannerAds.data.ads.map((ad) => (
              <Col md={6} lg={4} key={ad._id}>
                <AdComponent 
                  ad={ad} 
                  onImpression={trackAdImpression}
                  onClick={trackAdClick}
                />
              </Col>
            ))}
          </Row>
        </div>
      )}
      
      <Row>
        {/* Recommended News */}
        <Col lg={8}>
          <Card className="mb-4">
            <Card.Body>
              <Card.Title className="mb-4">Recommended for You</Card.Title>
              {dashboard.recommendedNews && dashboard.recommendedNews.length > 0 ? (
                <div className="recommended-news">
                  {dashboard.recommendedNews.slice(0, 5).map((article) => (
                    <div key={article._id} className="recommended-news-item mb-3 pb-3 border-bottom">
                      <Row className="g-3">
                        <Col md={4}>
                          {article.featuredImage && (
                            <img
                              src={article.featuredImage.url}
                              alt={article.title}
                              className="img-fluid rounded"
                              style={{ height: '120px', objectFit: 'cover' }}
                            />
                          )}
                        </Col>
                        <Col md={8}>
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <Badge className={`category-badge ${getCategoryBadgeClass(article.category)}`}>
                              {article.category}
                            </Badge>
                            <small className="text-muted">
                              {formatDate(article.publishDate)}
                            </small>
                          </div>
                          <h6 className="mb-2">
                            <Link 
                              to={`/news/${article._id}`} 
                              className="text-decoration-none text-dark"
                            >
                              {article.title}
                            </Link>
                          </h6>
                          <p className="text-muted small mb-2">{article.summary}</p>
                          <div className="d-flex justify-content-between align-items-center">
                            <small className="text-muted">
                              By {article.author?.username || 'Unknown'}
                            </small>
                            <small className="text-muted">
                              <i className="fas fa-eye me-1"></i>
                              {article.statistics?.views || 0}
                            </small>
                          </div>
                        </Col>
                      </Row>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No recommended articles available.</p>
                  <p className="text-muted small">
                    Update your preferences to get personalized recommendations.
                  </p>
                </div>
              )}
            </Card.Body>
          </Card>
          
          {/* Recent Reading History */}
          <Card>
            <Card.Body>
              <Card.Title className="mb-4">Recent Reading History</Card.Title>
              {dashboard.recentReading && dashboard.recentReading.length > 0 ? (
                <div className="reading-history">
                  {dashboard.recentReading.map((item, index) => (
                    <div key={index} className="reading-history-item mb-3 pb-3 border-bottom">
                      <div className="d-flex justify-content-between align-items-start mb-2">
                        <Badge className={`category-badge ${getCategoryBadgeClass(item.article.category)}`}>
                          {item.article.category}
                        </Badge>
                        <small className="text-muted">
                          Read on {formatDate(item.readAt)}
                        </small>
                      </div>
                      <h6 className="mb-2">
                        <Link 
                          to={`/news/${item.article._id}`} 
                          className="text-decoration-none text-dark"
                        >
                          {item.article.title}
                        </Link>
                      </h6>
                      <p className="text-muted small mb-2">{item.article.summary}</p>
                      <div className="d-flex justify-content-between align-items-center">
                        <small className="text-muted">
                          By {item.article.author?.username || 'Unknown'}
                        </small>
                        <small className="text-muted">
                          <i className="fas fa-eye me-1"></i>
                          {item.article.statistics?.views || 0}
                        </small>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted">No reading history yet.</p>
                  <Button as={Link} to="/" variant="outline-primary">
                    Start Reading
                  </Button>
                </div>
              )}
            </Card.Body>
          </Card>
        </Col>
        
        {/* Sidebar */}
        <Col lg={4}>
          {/* Breaking News */}
          {dashboard.breakingNews && dashboard.breakingNews.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Breaking News</Card.Title>
                {dashboard.breakingNews.map((article) => (
                  <div key={article._id} className="breaking-news-item mb-3 pb-3 border-bottom">
                    <Badge className={`category-badge ${getCategoryBadgeClass(article.category)} mb-2`}>
                      {article.category}
                    </Badge>
                    <h6 className="mb-2">
                      <Link 
                        to={`/news/${article._id}`} 
                        className="text-decoration-none text-dark"
                      >
                        {article.title}
                      </Link>
                    </h6>
                    <small className="text-muted">
                      {formatDate(article.publishDate)}
                    </small>
                  </div>
                ))}
              </Card.Body>
            </Card>
          )}
          
          {/* Sidebar Ads */}
          {sidebarAds?.data?.ads && sidebarAds.data.ads.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Sponsored Content</Card.Title>
                {sidebarAds.data.ads.map((ad) => (
                  <AdComponent 
                    key={ad._id}
                    ad={ad} 
                    onImpression={trackAdImpression}
                    onClick={trackAdClick}
                  />
                ))}
              </Card.Body>
            </Card>
          )}
          
          {/* Video Ads */}
          {videoAds?.data?.ads && videoAds.data.ads.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Video Advertisements</Card.Title>
                {videoAds.data.ads.map((ad) => (
                  <AdComponent 
                    key={ad._id}
                    ad={ad} 
                    onImpression={trackAdImpression}
                    onClick={trackAdClick}
                  />
                ))}
              </Card.Body>
            </Card>
          )}
          
          {/* Trending News */}
          {dashboard.trendingNews && dashboard.trendingNews.length > 0 && (
            <Card className="mb-4">
              <Card.Body>
                <Card.Title className="mb-3">Trending Now</Card.Title>
                {dashboard.trendingNews.map((article, index) => (
                  <div key={article._id} className="trending-news-item d-flex align-items-start mb-3">
                    <div className="trending-number me-3">
                      <Badge bg="danger" pill>{index + 1}</Badge>
                    </div>
                    <div className="flex-grow-1">
                      <h6 className="mb-1">
                        <Link 
                          to={`/news/${article._id}`} 
                          className="text-decoration-none text-dark"
                        >
                          {article.title}
                        </Link>
                      </h6>
                      <small className="text-muted">
                        {formatDate(article.publishDate)}
                      </small>
                    </div>
                  </div>
                ))}
              </Card.Body>
            </Card>
          )}
          
          {/* Quick Actions */}
          <Card>
            <Card.Body>
              <Card.Title className="mb-3">Quick Actions</Card.Title>
              <div className="d-grid gap-2">
                <Button as={Link} to="/" variant="outline-primary">
                  Browse All News
                </Button>
                <Button as={Link} to="/profile" variant="outline-secondary">
                  Manage Preferences
                </Button>
                <Button as={Link} to="/saved-articles" variant="outline-info">
                  View Saved Articles
                </Button>
              </div>
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  )
}

export default Dashboard