import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import axios from 'axios'

const SubmitComplaint = () => {
  const [formData, setFormData] = useState({
    token: '',
    complaint: ''
  })
  const [files, setFiles] = useState([])
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const [dragOver, setDragOver] = useState(false)
  const navigate = useNavigate()

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const selectedFiles = Array.from(e.target.files)
    handleFiles(selectedFiles)
  }

  const handleFiles = (selectedFiles) => {
    // Validate file types and sizes
    const validFiles = selectedFiles.filter(file => {
      const isImage = file.type.startsWith('image/')
      const isVideo = file.type.startsWith('video/')
      const isValidSize = file.size <= 50 * 1024 * 1024 // 50MB

      if (!isImage && !isVideo) {
        alert(`${file.name} is not a valid image or video file`)
        return false
      }
      if (!isValidSize) {
        alert(`${file.name} exceeds 50MB limit`)
        return false
      }
      return true
    })

    // Limit to 5 files total
    const newFiles = [...files, ...validFiles].slice(0, 5)
    setFiles(newFiles)
  }

  const removeFile = (index) => {
    setFiles(files.filter((_, i) => i !== index))
  }

  const handleDragOver = (e) => {
    e.preventDefault()
    setDragOver(true)
  }

  const handleDragLeave = () => {
    setDragOver(false)
  }

  const handleDrop = (e) => {
    e.preventDefault()
    setDragOver(false)
    const droppedFiles = Array.from(e.dataTransfer.files)
    handleFiles(droppedFiles)
  }

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B'
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB'
    return (bytes / (1024 * 1024)).toFixed(1) + ' MB'
  }

  const getFileIcon = (type) => {
    if (type.startsWith('image/')) return 'I'
    if (type.startsWith('video/')) return 'V'
    return 'N'
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setSuccess(false)

    if (!formData.token.trim()) {
      setError('Please enter a valid token')
      return
    }

    if (!formData.complaint.trim()) {
      setError('Please enter your complaint')
      return
    }

    setLoading(true)

    try {
      const submitData = new FormData()
      submitData.append('token', formData.token.trim())
      submitData.append('complaint', formData.complaint.trim())
      
     
      files.forEach((file) => {
        submitData.append('files', file)
      })

      await axios.post('/api/complaints/submit', submitData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })
      
      setSuccess(true)
      const submittedToken = formData.token
      setFormData({ token: '', complaint: '' })
      setFiles([])
      
      setTimeout(() => {
        navigate('/check-status', { state: { token: submittedToken } })
      }, 2000)
    } catch (err) {
      console.error('Submit error:', err)
      setError(err.response?.data?.message || 'Failed to submit complaint')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="container auth-container">
      <h2>Submit Anonymous Complaint</h2>
      
      <div className="info-box" style={{ marginBottom: '24px' }}>
        <strong>How to submit anonymously:</strong>
        <ol style={{ marginLeft: '20px', marginTop: '8px', lineHeight: '1.8' }}>
          <li>You need a token to submit anonymously</li>
          <li>If you don't have a token, <Link to="/register" style={{ color: '#1976d2', fontWeight: 'bold' }}>register as a student</Link> to generate one</li>
          <li>Your identity remains completely anonymous to administrators</li>
          <li>You can attach up to 5 images or videos as evidence</li>
        </ol>
      </div>

      {error && <div className="error">{error}</div>}
      {success && (
        <div className="success">
           Complaint submitted successfully
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Your Anonymous Token</label>
          <input
            type="text"
            name="token"
            placeholder="Enter your anonymous token"
            value={formData.token}
            onChange={handleChange}
            required
            disabled={loading || success}
          />
          <small>This token was generated from your student dashboard</small>
        </div>

        <div className="form-group">
          <label>Your Complaint</label>
          <textarea
            name="complaint"
            placeholder="Describe your complaint in detail... Be specific about the issue, when it occurred, and any relevant details."
            value={formData.complaint}
            onChange={handleChange}
            required
            disabled={loading || success}
            rows="6"
          />
          <small>Your complaint will be reviewed by administrators anonymously</small>
        </div>

        <div className="form-group">
          <label>Evidence (Optional - Images/Videos)</label>
          <div 
            className={`file-upload-area ${dragOver ? 'drag-over' : ''}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => document.getElementById('fileInput').click()}
          >
            <div className="file-upload-icon">file</div>
            <p style={{ marginBottom: '8px', fontWeight: '600' }}>
              Click or drag files here to upload
            </p>
            <p style={{ fontSize: '13px', color: '#7f8c8d' }}>
              Images and videos only • Max 5 files • 50MB each
            </p>
            <input
              id="fileInput"
              type="file"
              className="file-input"
              multiple
              accept="image/*,video/*"
              onChange={handleFileChange}
              disabled={loading || success || files.length >= 5}
            />
          </div>

          {files.length > 0 && (
            <div className="uploaded-files">
              <h4 style={{ marginBottom: '12px', color: '#34495e' }}>
                Selected Files ({files.length}/5)
              </h4>
              {files.map((file, index) => (
                <div key={index} className="file-item">
                  <div className="file-info">
                    <span className="file-icon">{getFileIcon(file.type)}</span>
                    <div className="file-details">
                      <div className="file-name">{file.name}</div>
                      <div className="file-size">{formatFileSize(file.size)}</div>
                    </div>
                  </div>
                  <button
                    type="button"
                    className="remove-file-btn"
                    onClick={() => removeFile(index)}
                    disabled={loading || success}
                  >
                    ✕ Remove
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        <button type="submit" className="btn" disabled={loading || success}>
          {loading ? 'Submitting...' : success ? 'Submitted ✓' : ' Submit Complaint'}
        </button>
      </form>

      <p className="link-text" style={{ marginTop: '24px' }}>
        <Link to="/check-status">Check Complaint Status</Link>
        {' | '}
        <Link to="/login">Back to Login</Link>
        {' | '}
        <Link to="/register">Register</Link>
      </p>
      </div>
  )
}

export default SubmitComplaint