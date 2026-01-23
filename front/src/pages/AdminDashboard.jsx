import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'

const API_BASE_URL = import.meta.env.PROD
  ? 'https://complaint-e50e.onrender.com/api'  // Updated production URL
  : 'http://localhost:5000/api';               // Local development remains the same



const AdminDashboard = () => {
  const [complaints, setComplaints] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [feedbackForm, setFeedbackForm] = useState({})
  const [submitting, setSubmitting] = useState({})
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchComplaints()
  }, [])

  const fetchComplaints = async () => {
    try {
      const response = await axios.get('/complaints/all')
      setComplaints(response.data.complaints)
      setLoading(false)
    } catch (err) {
      console.error('Fetch complaints error:', err)
      setError('Failed to fetch complaints')
      setLoading(false)
    }
  }

  const handleFeedbackChange = (complaintId, field, value) => {
    setFeedbackForm({
      ...feedbackForm,
      [complaintId]: {
        ...feedbackForm[complaintId],
        [field]: value
      }
    })
  }

  const submitFeedback = async (complaintId) => {
    const data = feedbackForm[complaintId]
    
    if (!data?.feedback || data.feedback.trim() === '') {
      alert('Please enter feedback before submitting')
      return
    }

    setSubmitting({ ...submitting, [complaintId]: true })

    try {
      await axios.put(`/complaints/feedback/${complaintId}`, {
        feedback: data.feedback,
        status: data.status || 'reviewed'
      })
      
      alert('Feedback sent successfully')
      await fetchComplaints()
      
      const newFeedbackForm = { ...feedbackForm }
      delete newFeedbackForm[complaintId]
      setFeedbackForm(newFeedbackForm)
    } catch (err) {
      console.error('Submit feedback error:', err)
      alert(err.response?.data?.message || 'Failed to send feedback')
    } finally {
      setSubmitting({ ...submitting, [complaintId]: false })
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh',
        color: '#6b7280',
        fontSize: '16px',
        fontWeight: '500'
      }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: '40px', marginBottom: '16px', opacity: 0.6 }}>⏳</div>
          <div>Loading complaints...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Admin Dashboard</h1>
          <p>Welcome, {user?.email}</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Sign Out
        </button>
      </div>

      <div className="dashboard-content">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
          <h2 style={{ fontSize: '22px', fontWeight: '600', color: '#1f2937' }}>
            All Complaints ({complaints.length})
          </h2>
          <button onClick={fetchComplaints} className="btn btn-small btn-secondary">
            Refresh
          </button>
        </div>

        {error && <div className="error">{error}</div>}

        {complaints.length === 0 ? (
          <div className="info-box">
            <strong>No Complaints Yet</strong>
            No complaints have been submitted. Complaints will appear here once students submit them.
          </div>
        ) : (
          <div className="complaints-list">
            {complaints.map((complaint) => (
              <div key={complaint._id} className={`complaint-card ${complaint.status}`}>
                <div className="complaint-header">
                  <span className="complaint-token">Token: {complaint.token}</span>
                  <span className={`status-badge ${complaint.status}`}>
                    {complaint.status.charAt(0).toUpperCase() + complaint.status.slice(1)}
                  </span>
                </div>

                <div className="complaint-text">
                  <strong>Complaint Details</strong>
                  <p>{complaint.complaint}</p>
                </div>

                {complaint.files && complaint.files.length > 0 && (
                  <div className="complaint-files">
                    <h4>Attached Evidence ({complaint.files.length} file{complaint.files.length > 1 ? 's' : ''})</h4>
                    <div className="file-preview">
                      {complaint.files.map((file, index) => (
                        <div key={index} className="file-preview-item" style={{ position: 'relative' }}>
                          {file.mimetype.startsWith('image/') ? (
                            <img 
                              src={`${API_BASE_URL}/${file.path}`} 
                              alt={file.originalName}
                              onError={(e) => {
                                e.target.style.display = 'none'
                                e.target.nextSibling.style.display = 'flex'
                              }}
                            />
                          ) : file.mimetype.startsWith('video/') ? (
                            <video 
                              controls
                              src={`${API_BASE_URL}/${file.path}`}
                            />
                          ) : null}
                          <div className="file-type-icon" style={{ display: 'none' }}>
                            file
                          </div>
                          <div style={{ 
                            padding: '10px', 
                            background: 'rgba(0,0,0,0.75)', 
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

                <p style={{ fontSize: '13px', color: '#9ca3af', marginTop: '16px' }}>
                  Submitted on {new Date(complaint.createdAt).toLocaleDateString()} at {new Date(complaint.createdAt).toLocaleTimeString()}
                </p>

                {complaint.feedback && (
                  <div className="feedback-section">
                    <h4>Your Previous Feedback</h4>
                    <div className="feedback-text">{complaint.feedback}</div>
                  </div>
                )}

                <div className="feedback-form">
                  <h4 style={{ marginBottom: '12px', color: '#374151', fontSize: '16px', fontWeight: '600' }}>
                    {complaint.feedback ? 'Update Feedback' : 'Send Feedback'}
                  </h4>
                  
                  <div className="form-group">
                    <label>Feedback Message</label>
                    <textarea
                      placeholder="Enter your response to the student..."
                      value={feedbackForm[complaint._id]?.feedback || ''}
                      onChange={(e) =>
                        handleFeedbackChange(complaint._id, 'feedback', e.target.value)
                      }
                      rows="4"
                    />
                  </div>

                  <div className="form-group">
                    <label>Complaint Status</label>
                    <select
                      value={feedbackForm[complaint._id]?.status || complaint.status}
                      onChange={(e) =>
                        handleFeedbackChange(complaint._id, 'status', e.target.value)
                      }
                    >
                      <option value="pending">Pending</option>
                      <option value="reviewed">Reviewed</option>
                      <option value="resolved">Resolved</option>
                    </select>
                  </div>

                  <div className="feedback-actions">
                    <button
                      onClick={() => submitFeedback(complaint._id)}
                      className="btn btn-small"
                      disabled={submitting[complaint._id]}
                    >
                      {submitting[complaint._id] ? 'Sending...' : 'Send Feedback'}
                    </button>
                    <button
                      onClick={() => {
                        const newForm = { ...feedbackForm }
                        delete newForm[complaint._id]
                        setFeedbackForm(newForm)
                      }}
                      className="btn btn-small btn-secondary"
                      disabled={submitting[complaint._id]}
                    >
                      Clear Form
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default AdminDashboard
