import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth } from '../hooks/useAuth'

const StudentDashboard = () => {
  const [tokens, setTokens] = useState([])
  const [loading, setLoading] = useState(false)
  const [newToken, setNewToken] = useState(null)
  const [error, setError] = useState('')
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    fetchTokens()
  }, [])

  const fetchTokens = async () => {
    try {
      const response = await axios.get('/api/tokens/my-tokens')
      setTokens(response.data.tokens)
    } catch (err) {
      console.error('Fetch tokens error:', err)
      setError('Failed to fetch tokens')
    }
  }

  const generateToken = async () => {
    setLoading(true)
    setError('')
    setNewToken(null)

    try {
      const response = await axios.post('/api/tokens/generate')
      setNewToken(response.data.token)
      fetchTokens()
    } catch (err) {
      console.error('Generate token error:', err)
      setError(err.response?.data?.message || 'Failed to generate token')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text)
    alert('Token copied to clipboard!')
  }

  return (
    <div className="container">
      <div className="dashboard-header">
        <div>
          <h1>Student Dashboard</h1>
          <p>Welcome, {user?.email}</p>
        </div>
        <button onClick={handleLogout} className="logout-btn">
          Logout
        </button>
      </div>

      <div className="dashboard-content">
        <div className="token-section">
          <h3>Generate Anonymous Token</h3>
          <p>Generate a unique token to submit your complaint anonymously.</p>
          <button onClick={generateToken} className="btn" disabled={loading}>
            {loading ? 'Generating...' : 'Generate New Token'}
          </button>

          {error && <div className="error" style={{ marginTop: '16px' }}>{error}</div>}

          {newToken && (
            <div className="token-display">
              <p><strong>Your New Token:</strong></p>
              <div className="token-value">{newToken}</div>
              <button 
                onClick={() => copyToClipboard(newToken)} 
                className="btn btn-secondary"
              >
                Copy Token
              </button>
              <p style={{ marginTop: '12px', fontSize: '14px', color: '#7f8c8d' }}>
                save this token 
              </p>
            </div>
          )}
        </div>
        <div className="tokens-list">
          <h3>Your Generated Tokens ({tokens.length})</h3>
          {tokens.length === 0 ? (
            <p style={{ color: '#7f8c8d', fontStyle: 'italic' }}>No tokens generated yet.</p>
          ) : (
            tokens.map((token) => (
              <div key={token._id} className={`token-item ${token.used ? 'used' : ''}`}>
                <div style={{ flex: 1 }}>
                  <div className="token-value">{token.token}</div>
                  <p style={{ fontSize: '12px', color: '#95a5a6', marginTop: '8px' }}>
                  Generated: {new Date(token.createdAt).toLocaleString()}
                  </p>
                </div>
                <span className={`badge ${token.used ? 'used' : 'unused'}`}>
                  {token.used ? ' Used' : 'Available'}
                </span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

export default StudentDashboard