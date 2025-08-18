// pages/NewsDetail.jsx
import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useQuery, useMutation, useQueryClient } from 'react-query'
import { newsAPI, userAPI, adAPI } from '../utils/api'
import { useAuth } from '../context/AuthContext'
import { toast } from 'react-hot-toast'
import Container from 'react-bootstrap/Container'
import Row from 'react-bootstrap/Row'
import Col from 'react-bootstrap/Col'
import Card from 'react-bootstrap/Card'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Form from 'react-bootstrap/Form'
import Spinner from 'react-bootstrap/Spinner'
import Image from 'react-bootstrap/Image'

// Ad Component for displaying different ad types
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
        </Card.Body>
      </Card>
    );
  } else if (ad.type === 'popup') {
    // Popup ads are handled separately
    return null;
  }
  return null;
};

const NewsDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isAuthenticated, user } = useAuth()
  const queryClient = useQueryClient()
  const [comment, setComment] = useState('')
  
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
    ['news-detail-banner-ads', id],
    () => adAPI.getAds({ type: 'banner', status: 'active', limit: 2 }),
    {
      onSuccess: (data) => {
        console.log('News detail banner ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load news detail banner ads:', error);
      }
    }
  );
  
  const { data: sidebarAds } = useQuery(
    ['news-detail-sidebar-ads', id],
    () => adAPI.getAds({ type: 'sidebar', status: 'active', limit: 2 }),
    {
      onSuccess: (data) => {
        console.log('News detail sidebar ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load news detail sidebar ads:', error);
      }
    }
  );
  
  const { data: videoAds } = useQuery(
    ['news-detail-video-ads', id],
    () => adAPI.getAds({ type: 'video', status: 'active', limit: 1 }),
    {
      onSuccess: (data) => {
        console.log('News detail video ads:', data);
      },
      onError: (error) => {
        console.error('Failed to load news detail video ads:', error);
      }
    }
  );
  
  const { data: popupAds } = useQuery(
    ['news-detail-popup-ads', id],
    () => adAPI.getAds({ type: 'popup', status: 'active', limit: 1 }),
    {
      onSuccess: (data) => {
        console.log('News detail popup ads:', data);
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
        console.error('Failed to load news detail popup ads:', error);
      }
    }
  );
  
  const { data: newsData, isLoading, error } = useQuery(
    ['news', id],
    () => newsAPI.getNewsById(id),
    {
      enabled: !!id,
    }
  )
  
  const likeMutation = useMutation(
    (newsId) => newsAPI.likeNews(newsId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['news', id])
        toast.success('News liked successfully!')
      },
      onError: (error) => {
        toast.error('Failed to like news')
      }
    }
  )
  
  const saveMutation = useMutation(
    (articleId) => userAPI.saveArticle(articleId),
    {
      onSuccess: () => {
        queryClient.invalidateQueries(['user', 'savedArticles'])
        toast.success('Article saved successfully!')
      },
      onError: (error) => {
        toast.error('Failed to save article')
      }
    }
  )
  
  const commentMutation = useMutation(
    ({ newsId, commentData }) => newsAPI.addComment(newsId, commentData),
    {
      onSuccess: () => {
        setComment('')
        queryClient.invalidateQueries(['news', id])
        toast.success('Comment added successfully!')
      },
      onError: (error) => {
        toast.error('Failed to add comment')
      }
    }
  )
  
  const handleLike = () => {
    if (!isAuthenticated) {
      toast.error('Please login to like news')
      return
    }
    likeMutation.mutate(id)
  }
  
  const handleSave = () => {
    if (!isAuthenticated) {
      toast.error('Please login to save articles')
      return
    }
    saveMutation.mutate(id)
  }
  
  const handleComment = (e) => {
    e.preventDefault()
    if (!isAuthenticated) {
      toast.error('Please login to comment')
      return
    }
    if (!comment.trim()) return
    commentMutation.mutate({
      newsId: id,
      commentData: { content: comment }
    })
  }
  
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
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
          <p>Failed to load news article. Please try again later.</p>
        </div>
      </Container>
    )
  }
  
  const news = newsData?.data
  if (!news) {
    return (
      <Container className="mt-5">
        <div className="alert alert-warning" role="alert">
          <h4 className="alert-heading">Not Found</h4>
          <p>The requested news article could not be found.</p>
        </div>
      </Container>
    )
  }
  
  return (
    <>
      {/* News Detail Header */}
      <div className="news-detail-header">
        <Container>
          <Badge className={`category-badge ${getCategoryBadgeClass(news.category)} mb-3`}>
            {news.category}
          </Badge>
          <h1 className="news-detail-title">{news.title}</h1>
          <div className="news-detail-meta">
            <div className="author-info">
              {news.author?.profile?.avatar ? (
                <Image
                  src={news.author.profile.avatar}
                  alt={news.author.username}
                  className="author-avatar"
                  roundedCircle
                />
              ) : (
                <div className="author-avatar-placeholder">
                  {news.author?.username?.[0]?.toUpperCase()}
                </div>
              )}
              <div className="author-details">
                <h6>{news.author?.username || 'Unknown Author'}</h6>
                <small>{formatDate(news.publishDate)}</small>
              </div>
            </div>
            <div className="news-stats">
              <span className="me-3">
                <i className="fas fa-eye me-1"></i>
                {news.statistics?.views || 0} views
              </span>
              <span className="me-3">
                <i className="fas fa-heart me-1"></i>
                {news.statistics?.likes || 0} likes
              </span>
              <span>
                <i className="fas fa-comment me-1"></i>
                {news.statistics?.comments || 0} comments
              </span>
            </div>
          </div>
        </Container>
      </div>
      
      <Container>
        <Row>
          <Col lg={8}>
            {/* News Content */}
            <Card className="mb-4">
              <Card.Body>
                {news.featuredImage && (
                  <Image
                    src={news.featuredImage.url}
                    alt={news.featuredImage.altText || news.title}
                    className="img-fluid rounded mb-4"
                  />
                )}
                
                <div className="news-content">
                  <p className="lead">{news.summary}</p>
                  
                  {news.content.split('\\n\\n').map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                </div>
                
                {/* Action Buttons */}
                <div className="d-flex gap-2 mt-4">
                  <Button
                    variant="outline-primary"
                    onClick={handleLike}
                    disabled={likeMutation.isLoading}
                  >
                    <i className="fas fa-heart me-2"></i>
                    Like ({news.statistics?.likes || 0})
                  </Button>
                  
                  <Button
                    variant="outline-secondary"
                    onClick={handleSave}
                    disabled={saveMutation.isLoading}
                  >
                    <i className="fas fa-bookmark me-2"></i>
                    Save
                  </Button>
                  
                  <Button variant="outline-info">
                    <i className="fas fa-share-alt me-2"></i>
                    Share
                  </Button>
                </div>
                
                {/* Tags */}
                {news.tags && news.tags.length > 0 && (
                  <div className="mt-4">
                    <h6>Tags:</h6>
                    <div className="d-flex flex-wrap gap-2">
                      {news.tags.map((tag, index) => (
                        <Badge key={index} bg="secondary" className="me-1">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </Card.Body>
            </Card>
            
            {/* Comments Section */}
            <Card className="comments-section">
              <Card.Body>
                <h4>Comments ({news.comments?.length || 0})</h4>
                
                {/* Comment Form */}
                {isAuthenticated && (
                  <Form onSubmit={handleComment} className="mb-4">
                    <Form.Group className="mb-3">
                      <Form.Label>Add a Comment</Form.Label>
                      <Form.Control
                        as="textarea"
                        rows={3}
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        placeholder="Share your thoughts..."
                      />
                    </Form.Group>
                    <Button
                      type="submit"
                      variant="primary"
                      disabled={commentMutation.isLoading || !comment.trim()}
                    >
                      {commentMutation.isLoading ? 'Posting...' : 'Post Comment'}
                    </Button>
                  </Form>
                )}
                
                {/* Comments List */}
                <div className="comments-list">
                  {news.comments?.map((comment) => (
                    <div key={comment._id} className="comment">
                      <div className="comment-header">
                        {comment.user?.profile?.avatar ? (
                          <Image
                            src={comment.user.profile.avatar}
                            alt={comment.user.username}
                            className="comment-avatar"
                            roundedCircle
                          />
                        ) : (
                          <div className="comment-avatar-placeholder">
                            {comment.user?.username?.[0]?.toUpperCase()}
                          </div>
                        )}
                        <div>
                          <h6 className="mb-0">{comment.user?.username || 'Anonymous'}</h6>
                          <small className="text-muted">
                            {formatDate(comment.createdAt)}
                          </small>
                        </div>
                      </div>
                      <p className="mb-0">{comment.content}</p>
                    </div>
                  ))}
                  
                  {news.comments?.length === 0 && (
                    <div className="text-center text-muted py-4">
                      <p>No comments yet. Be the first to comment!</p>
                    </div>
                  )}
                </div>
              </Card.Body>
            </Card>
            
            {/* Banner Ads Section - Moved below comments */}
            {bannerAds?.data?.ads && bannerAds.data.ads.length > 0 && (
              <div className="mb-4">
                <h4 className="mb-3">Sponsored Content</h4>
                <Row>
                  {bannerAds.data.ads.map((ad) => (
                    <Col md={6} key={ad._id}>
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
            
            {/* Video Ads Section - Moved below comments */}
            {videoAds?.data?.ads && videoAds.data.ads.length > 0 && (
              <div className="mb-4">
                <h4 className="mb-3">Sponsored Video</h4>
                {videoAds.data.ads.map((ad) => (
                  <AdComponent 
                    key={ad._id}
                    ad={ad} 
                    onImpression={trackAdImpression}
                    onClick={trackAdClick}
                  />
                ))}
              </div>
            )}
          </Col>
          
          <Col lg={4}>
            {/* Author Info */}
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>About the Author</Card.Title>
                <div className="text-center mb-3">
                  {news.author?.profile?.avatar ? (
                    <Image
                      src={news.author.profile.avatar}
                      alt={news.author.username}
                      className="author-avatar"
                      roundedCircle
                      style={{ width: '80px', height: '80px' }}
                    />
                  ) : (
                    <div className="author-avatar-placeholder" style={{ width: '80px', height: '80px' }}>
                      {news.author?.username?.[0]?.toUpperCase()}
                    </div>
                  )}
                  <h6 className="mt-2 mb-0">{news.author?.username}</h6>
                  <Badge bg="info" className="mt-1">
                    {news.author?.reporterType || 'Reporter'}
                  </Badge>
                </div>
                {news.author?.profile?.bio && (
                  <p className="text-muted small">{news.author.profile.bio}</p>
                )}
              </Card.Body>
            </Card>
            
            {/* Related Articles */}
            <Card className="mb-4">
              <Card.Body>
                <Card.Title>Related Articles</Card.Title>
                {/* Placeholder for related articles */}
                <p className="text-muted small">Related articles will appear here.</p>
              </Card.Body>
            </Card>
            
            {/* Sidebar Ads Section - Moved below author info and related articles */}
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
          </Col>
        </Row>
      </Container>
    </>
  )
}

export default NewsDetail