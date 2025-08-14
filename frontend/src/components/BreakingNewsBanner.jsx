import React, { useState } from 'react'
import { useQuery } from 'react-query'
import { publicAPI } from '../utils/api'
import { Link } from 'react-router-dom'
import Badge from 'react-bootstrap/Badge'
import Button from 'react-bootstrap/Button'
import Spinner from 'react-bootstrap/Spinner'

const BreakingNewsBanner = () => {
  const [isVisible, setIsVisible] = useState(true)
  
  const { data: breakingNewsData, isLoading, error } = useQuery(
    'breaking-news',
    publicAPI.getBreakingNews,
    {
      refetchInterval: 300000, // Refetch every 5 minutes
      onError: (error) => {
        console.error('Failed to load breaking news:', error)
      }
    }
  )

  const breakingNews = breakingNewsData?.data

  // Don't show banner if breaking news is not active or not available
  if (!isVisible || !breakingNews || !breakingNews.isActive || !breakingNews.title) {
    return null
  }

  if (isLoading) {
    return (
      <div className="breaking-news-banner loading">
        <div className="d-flex justify-content-center align-items-center py-2">
          <Spinner animation="border" size="sm" variant="light" />
          <span className="ms-2 text-white">Loading breaking news...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return null
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 5: // Critical
        return 'danger'
      case 4: // Urgent
        return 'danger'
      case 3: // High
        return 'warning'
      case 2: // Medium
        return 'info'
      case 1: // Low
      default:
        return 'secondary'
    }
  }

  const getPriorityLabel = (priority) => {
    switch (priority) {
      case 5:
        return 'CRITICAL'
      case 4:
        return 'URGENT'
      case 3:
        return 'HIGH'
      case 2:
        return 'MEDIUM'
      case 1:
      default:
        return 'LOW'
    }
  }

  return (
    <div className={`breaking-news-banner priority-${breakingNews.priority}`}>
      <div className="container-fluid">
        <div className="d-flex align-items-center py-2">
          <div className="d-flex align-items-center me-3">
            <Badge bg={getPriorityColor(breakingNews.priority)} className="me-2">
              {getPriorityLabel(breakingNews.priority)}
            </Badge>
            <span className="breaking-news-label text-white fw-bold">
              BREAKING NEWS
            </span>
          </div>
          
          <div className="breaking-news-content flex-grow-1">
            <marquee behavior="scroll" direction="left" scrollamount="3">
              <span className="text-white">
                <strong>{breakingNews.title}:</strong> {breakingNews.content}
              </span>
            </marquee>
          </div>
          
          <div className="d-flex align-items-center ms-3">
            {breakingNews.linkUrl && (
              <Button
                as={Link}
                to={breakingNews.linkUrl}
                variant="outline-light"
                size="sm"
                className="me-2"
              >
                Read More
              </Button>
            )}
            <Button
              variant="outline-light"
              size="sm"
              onClick={() => setIsVisible(false)}
            >
              ×
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default BreakingNewsBanner