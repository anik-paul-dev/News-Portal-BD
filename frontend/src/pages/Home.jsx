// pages/Home.jsx
import React, { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { useQuery } from 'react-query'
import { newsAPI, adAPI } from '../utils/api'
import { toast } from 'react-hot-toast'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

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

const Home = () => {
  const [featuredNews, setFeaturedNews] = useState([])
  const [breakingNews, setBreakingNews] = useState([])
  const [trendingNews, setTrendingNews] = useState([])
  const [recentNews, setRecentNews] = useState([])
  const [loading, setLoading] = useState(true)
  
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
    'banner-ads',
    () => adAPI.getAds({ type: 'banner', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Banner ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load banner ads:', error);
      }
    }
  );
  
  const { data: sidebarAds } = useQuery(
    'sidebar-ads',
    () => adAPI.getAds({ type: 'sidebar', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Sidebar ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load sidebar ads:', error);
      }
    }
  );
  
  const { data: videoAds } = useQuery(
    'video-ads',
    () => adAPI.getAds({ type: 'video', status: 'active', limit: 10 }),
    {
      onSuccess: (data) => {
        console.log('Video ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load video ads:', error);
      }
    }
  );
  
  const { data: popupAds } = useQuery(
    'popup-ads',
    () => adAPI.getAds({ type: 'popup', status: 'active', limit: 1 }),
    {
      onSuccess: (data) => {
        console.log('Popup ads:', data);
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
        console.error('Failed to load popup ads:', error);
      }
    }
  );
  
  const { data: _newsData } = useQuery(
    ['news', { limit: 20 }],
    () => newsAPI.getNews({ limit: 20 }),
    {
      onSuccess: (data) => {
        const news = data.data.news
        setFeaturedNews(news.slice(0, 1))
        setRecentNews(news.slice(1, 7))
        setLoading(false)
      },
      onError: () => {
        toast.error('Failed to load news')
        setLoading(false)
      }
    }
  )
  
  const { data: _breakingData } = useQuery(
    'breaking-news',
    () => newsAPI.getBreakingNews({ limit: 5 }),
    {
      onSuccess: (data) => {
        setBreakingNews(data.data.news)
      }
    }
  )
  
  const { data: _trendingData } = useQuery(
    'trending-news',
    () => newsAPI.getTrendingNews({ limit: 5 }),
    {
      onSuccess: (data) => {
        setTrendingNews(data.data.news)
      }
    }
  )
  
  const categories = [
    { name: 'Sports', path: '/category/sports', color: 'primary' },
    { name: 'Crime', path: '/category/crime', color: 'danger' },
    { name: 'Politics', path: '/category/politics', color: 'warning' },
    { name: 'Business', path: '/category/business', color: 'success' },
    { name: 'Entertainment', path: '/category/entertainment', color: 'info' },
    { name: 'Technology', path: '/category/technology', color: 'dark' },
    { name: 'Health', path: '/category/health', color: 'danger' },
    { name: 'Education', path: '/category/education', color: 'primary' },
  ]
  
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
  
  if (loading) {
    return (
      <div className="loading-container">
        <Spinner animation="border" role="status">
          <span className="visually-hidden">Loading...</span>
        </Spinner>
      </div>
    )
  }
  
  return (
    <>
      {/* Breaking News Ticker */}
      {breakingNews && breakingNews.length > 0 && (
        <div className="breaking-news-ticker">
          <div className="breaking-news-content">
            {breakingNews.map((news) => (
              <span key={news._id} className="me-4">
                <strong>{news.title}</strong>
              </span>
            ))}
          </div>
        </div>
      )}
      
      {/* Hero Section */}
      <section className="hero-section">
        <Container>
          <div className="text-center">
            <h1 className="hero-title">Welcome to NewsPortal</h1>
            <p className="hero-subtitle">
              Your trusted source for the latest news and updates from around the world
            </p>
          </div>
        </Container>
      </section>
      
      <Container>
        {/* Category Pills */}
        <div className="category-pills">
          {categories.map((category) => (
            <Link
              key={category.name}
              to={category.path}
              className="category-pill"
            >
              {category.name}
            </Link>
          ))}
        </div>
        
        {/* Featured News */}
        <section className="featured-news">
          <Row>
            <Col lg={8}>
              {featuredNews && featuredNews.length > 0 && (
                <Card className="featured-news-main">
                  <Card.Img
                    variant="top"
                    src={featuredNews[0].featuredImage?.url || '/placeholder-news.svg'}
                    alt={featuredNews[0].title}
                  />
                  <Card.Body>
                    <Badge className={`category-badge ${getCategoryBadgeClass(featuredNews[0].category)}`}>
                      {featuredNews[0].category}
                    </Badge>
                    <Card.Title>{featuredNews[0].title}</Card.Title>
                    <Card.Text>{featuredNews[0].summary}</Card.Text>
                    <div className="news-meta">
                      <small className="text-muted">
                        By {featuredNews[0].author?.username || 'Unknown'}
                      </small>
                      <small className="text-muted">
                        {formatDate(featuredNews[0].publishDate)}
                      </small>
                    </div>
                    <Button
                      as={Link}
                      to={`/news/${featuredNews[0]._id}`}
                      variant="primary"
                      className="mt-3"
                    >
                      Read More
                    </Button>
                  </Card.Body>
                </Card>
              )}
            </Col>
            <Col lg={4}>
              <div className="featured-news-sidebar">
                {trendingNews && trendingNews.slice(0, 3).map((news) => (
                  <Card key={news._id}>
                    <Row className="g-0">
                      <Col md={4}>
                        <Card.Img
                          src={news.featuredImage?.url || '/placeholder-news.svg'}
                          alt={news.title}
                        />
                      </Col>
                      <Col md={8}>
                        <Card.Body>
                          <Badge 
                            className={`category-badge ${getCategoryBadgeClass(news.category)} mb-2`}
                          >
                            {news.category}
                          </Badge>
                          <Card.Title as="h6">{news.title}</Card.Title>
                          <small className="text-muted">
                            {formatDate(news.publishDate)}
                          </small>
                        </Card.Body>
                      </Col>
                    </Row>
                  </Card>
                ))}
              </div>
            </Col>
          </Row>
        </section>
        
        {/* Banner Ads Section */}
        {bannerAds?.data?.ads && bannerAds.data.ads.length > 0 && (
          <section className="banner-ads mb-4">
            <h2 className="mb-3">Sponsored Ads Content</h2>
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
          </section>
        )}
        
        {/* Recent News Grid */}
        <section className="recent-news">
          <h2 className="mb-4">Latest News</h2>
          <Row>
            {recentNews && recentNews.map((news) => (
              <Col md={6} lg={4} key={news._id} className="mb-4">
                <Card className="news-card h-100">
                  <Card.Img
                    variant="top"
                    src={news.featuredImage?.url || '/placeholder-news.svg'}
                    alt={news.title}
                  />
                  <Card.Body className="d-flex flex-column">
                    <Badge className={`category-badge ${getCategoryBadgeClass(news.category)} mb-2`}>
                      {news.category}
                    </Badge>
                    <Card.Title>{news.title}</Card.Title>
                    <Card.Text>{news.summary}</Card.Text>
                    <div className="news-meta mt-auto">
                      <small className="text-muted">
                        By {news.author?.username || 'Unknown'}
                      </small>
                      <small className="text-muted">
                        {formatDate(news.publishDate)}
                      </small>
                    </div>
                    <Button
                      as={Link}
                      to={`/news/${news._id}`}
                      variant="outline-primary"
                      size="sm"
                      className="mt-3"
                    >
                      Read More
                    </Button>
                  </Card.Body>
                </Card>
              </Col>
            ))}
          </Row>
        </section>
        
        {/* Video Ads Section */}
        {videoAds?.data?.ads && videoAds.data.ads.length > 0 && (
          <section className="video-ads mb-4">
            <h2 className="mb-3">Video Advertisements</h2>
            <Row>
              {videoAds.data.ads.map((ad) => (
                <Col md={6} lg={4} key={ad._id}>
                  <AdComponent 
                    ad={ad} 
                    onImpression={trackAdImpression}
                    onClick={trackAdClick}
                  />
                </Col>
              ))}
            </Row>
          </section>
        )}
        
        {/* Sidebar Ads and Trending News */}
        <Row>
          <Col lg={8}>
            {/* Additional content if needed */}
          </Col>
          <Col lg={4}>
            {/* Sidebar Ads */}
            {sidebarAds?.data?.ads && sidebarAds.data.ads.length > 0 && (
              <div className="sidebar-ads mb-4">
                <h4 className="mb-3">Sponsored Content</h4>
                {sidebarAds.data.ads.map((ad) => (
                  <AdComponent 
                    key={ad._id}
                    ad={ad} 
                    onImpression={trackAdImpression}
                    onClick={trackAdClick}
                  />
                ))}
              </div>
            )}
            
            {/* Trending News */}
            <div className="sidebar-widget">
              <h4>Trending News</h4>
              {trendingNews && trendingNews.map((news, index) => (
                <div key={news._id} className="trending-news-item">
                  <div className="trending-news-number">{index + 1}</div>
                  <div className="trending-news-content">
                    <h6>
                      <Link to={`/news/${news._id}`} className="text-decoration-none">
                        {news.title}
                      </Link>
                    </h6>
                    <small>{formatDate(news.publishDate)}</small>
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default Home