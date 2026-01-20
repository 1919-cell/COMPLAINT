import { useState, useEffect, useCallback } from 'react'
import { Link, useLocation } from 'react-router-dom'
import axios from 'axios'

const CheckStatus = () => {
  const [token, setToken] = useState('')
  const [complaint, setComplaint] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const location = useLocation()

  const handleCheck = useCallback(async (tokenToCheck) => {
    const checkToken = tokenToCheck || token
    
    if (!checkToken.trim()) {
      setError('Please enter a token')
      return
    }

    setError('')
    setComplaint(null)
    setLoading(true)

    try {
      const response = await axios.get(`/api/complaints/status/${checkToken.trim()}`)
      setComplaint(response.data)
    } catch (err) {
      console.error('Status check error:', err)
      setError(err.response?.data?.message || 'Complaint not found or invalid token')
    } finally {
      setLoading(false)
    }
  }, [token])

  useEffect(() => {
    
    if (location.state?.token) {
      setToken(location.state.token)
      // Auto-check status after a brief delay
      setTimeout(() => {
        handleCheck(location.state.token)
      }, 100)
    }
  }, [location.state?.token, handleCheck])

  const handleSubmit = (e) => {
    e.preventDefault()
    handleCheck()
  }

  const getStatusIcon = (status) => {
    switch(status) {
      case 'pending':
        return 'wait'
      case 'reviewed':
        return 'reviewed'
      case 'resolved':
        return 'solved'
      default:
        return 'N'
    }
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const getFileIcon = (mimetype) => {
    if (mimetype.startsWith('image/')) return 'I'
    if (mimetype.startsWith('video/')) return 'V'
    return 'N'
  }

  return (
    <div className="container auth-container">
      <h2>Check Complaint Status</h2>

      <div className="info-box" style={{ marginBottom: '24px' }}>
        <strong>Track your complaint:</strong>
        <br />
        Enter your token to check the status of your complaint and view any feedback from the admin.
        Your identity remains anonymous throughout the process.
      </div>

      {error && <div className="error">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Your Token</label>
          <input
            type="text"
            placeholder="Enter your complaint token"
            value={token}
            onChange={(e) => setToken(e.target.value)}
            required
            disabled={loading}
          />
          <small>Use the same token you used when submitting your complaint</small>
        </div>
        <button type="submit" className="btn" disabled={loading}>
          {loading ? ' Checking...' : 'Check Status'}
        </button>
      </form>

      {complaint && (
        <div className="status-result">
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: '24px',
            paddingBottom: '20px',
            borderBottom: '2px solid #e0e0e0'
          }}>
            <h3 style={{ margin: 0, color: '#2c3e50' }}>Complaint Details</h3>
            <span className={`status-badge ${complaint.status}`}>
              {getStatusIcon(complaint.status)} {complaint.status}
            </span>
          </div>

          <div className="complaint-text">
            <strong> Your Complaint:</strong>
            <p>{complaint.complaint}</p>
          </div>

          {complaint.files && complaint.files.length > 0 && (
            <div className="complaint-files">
              <h4> Attached Files ({complaint.files.length})</h4>
              <div className="file-preview">
                {complaint.files.map((file, index) => (
                  <div key={index} className="file-preview-item">
                    {file.mimetype.startsWith('image/') ? (
                      <img 
                        src={`http://localhost:5000/${file.path}`} 
                        alt={file.originalName}
                        onError={(e) => {
                          e.target.style.display = 'none'
                          e.target.nextSibling.style.display = 'flex'
                        }}
                      />
                    ) : file.mimetype.startsWith('video/') ? (
                      <video 
                        controls
                        src={`http://localhost:5000/${file.path}`}
                      />
                    ) : null}
                    <div className="file-type-icon" style={{ display: 'none' }}>
                      {getFileIcon(file.mimetype)}
                    </div>
                    <div style={{ 
                      padding: '8px', 
                      background: 'rgba(0,0,0,0.7)', 
                      color: 'white',
                      fontSize: '12px',
                      position: 'absolute',
                      bottom: 0,
                      left: 0,
                      right: 0
                    }}>
                      <div style={{ fontWeight: '600', marginBottom: '4px' }}>
                        {file.originalName}
                      </div>
                      <div style={{ fontSize: '11px', opacity: 0.9 }}>
                        {formatFileSize(file.size)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div style={{ 
            marginTop: '20px', 
            padding: '16px', 
            background: '#f8f9fa', 
            borderRadius: '8px',
            fontSize: '13px',
            color: '#7f8c8d',
            border: '1px solid #e9ecef'
          }}>
            <strong style={{ color: '#2c3e50' }}> Status Meanings:</strong>
            <ul style={{ marginTop: '8px', marginLeft: '20px', lineHeight: '1.8' }}>
              <li><strong> Pending:</strong> Your complaint has been received and is waiting for review</li>
              <li><strong> Reviewed:</strong> An admin has reviewed your complaint and may have provided feedback</li>
              <li><strong> Resolved:</strong> Your complaint has been addressed and resolved</li>
            </ul>
          </div>

          {complaint.feedback ? (
            <div className="feedback-section" style={{ marginTop: '24px' }}>
              <h4 style={{ 
                color: '#373c88ff', 
                display: 'flex', 
                alignItems: 'center',
                gap: '8px',
                marginBottom: '12px'
              }}>
                Admin Feedback:
              </h4>
              <div className="feedback-text">
                {complaint.feedback}
              </div>
            </div>
          ) : (
            <div style={{ 
              marginTop: '24px',
              padding: '20px',
              background: '#fff3cd',
              borderLeft: '4px solid #462179ff',
              borderRadius: '8px'
            }}>
              <p style={{ margin: 0, color: '#331f75ff', fontSize: '14px', lineHeight: '1.6' }}>
                 <strong>No feedback yet.</strong> The admin will review your complaint and respond soon. 
                Please check back later using your token
              </p>
            </div>
          )}

        </div>
      )}

      <p className="link-text" style={{ marginTop: '24px' }}>
        <Link to="/submit-complaint">Submit New Complaint</Link>
        {' | '}
        <Link to="/login">Back to Login</Link>
        {' | '}
        <Link to="/register">Register</Link>
      </p>
    </div>
  )
}

export default CheckStatus