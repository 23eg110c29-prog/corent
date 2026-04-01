import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMatches, getSentInterests, sendMatchChatRequest } from '../api/api'

export default function Matches() {
  const { user, token } = useAuth()
  const [matches, setMatches] = useState([])
  const [sentMatchRequests, setSentMatchRequests] = useState([])
  const [loading, setLoading] = useState(true)
  const [busyReceiverId, setBusyReceiverId] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    if (user?.id) {
      setLoading(true)
      getMatches(token, user.id)
        .then(res => {
          setMatches(res.data || [])
        })
        .catch(err => setError(err.message))
        .finally(() => setLoading(false))
    }
  }, [user, token])

  useEffect(() => {
    if (!token) return
    getSentInterests(token)
      .then(res => {
        const all = res.data || []
        setSentMatchRequests(all.filter(r => r.listingType === 'match'))
      })
      .catch(() => {})
  }, [token, matches.length])

  function matchRequestStatus(receiverId) {
    const forR = sentMatchRequests.filter(s => s.receiver?.id === receiverId)
    if (forR.length === 0) return null
    forR.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    return forR[0].status
  }

  async function handleRequestChat(receiverId) {
    setBusyReceiverId(receiverId)
    setError('')
    try {
      await sendMatchChatRequest(token, receiverId)
      const res = await getSentInterests(token)
      setSentMatchRequests((res.data || []).filter(r => r.listingType === 'match'))
    } catch (err) {
      setError(err.message || 'Could not send chat request')
    } finally {
      setBusyReceiverId(null)
    }
  }

  function getScoreColor(score) {
    if (score >= 80) return '#00e676'
    if (score >= 60) return '#66bb6a'
    if (score >= 40) return '#ffc107'
    return '#ff7043'
  }

  function getScoreLabel(score) {
    if (score >= 80) return 'Excellent'
    if (score >= 60) return 'Great'
    if (score >= 40) return 'Good'
    return 'Fair'
  }

  if (loading) {
    return (
      <div className="page-container">
        <div className="loading-container">
          <div className="spinner-large"></div>
          <p>Finding your best matches...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Your <span className="gradient-text">Matches</span></h1>
        <p className="subtitle">
          {matches.length > 0
            ? `Found ${matches.length} compatible roommate${matches.length > 1 ? 's' : ''}`
            : 'Complete your profile to see matches'}
        </p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {matches.length === 0 && !error && (
        <div className="empty-state">
          <span className="empty-icon">🔍</span>
          <h2>No matches yet</h2>
          <p>Fill in your profile preferences to start finding compatible roommates</p>
        </div>
      )}

      <div className="matches-grid">
        {matches.map((match, index) => (
          <div
            key={match.user?.id || index}
            className="match-card"
            style={{ animationDelay: `${index * 0.1}s` }}
          >
            <div className="match-card-header">
              <div className="match-avatar">
                {(match.user?.name || 'U').charAt(0).toUpperCase()}
              </div>
              <div className="match-info">
                <h3>{match.user?.name || 'Unknown'}</h3>
                <span className="match-phone">{match.user?.phone}</span>
              </div>
              <div className="match-score-badge" style={{ '--score-color': getScoreColor(match.score) }}>
                <svg viewBox="0 0 36 36" className="score-ring-sm">
                  <path
                    className="score-ring-bg"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="score-ring-fill"
                    style={{ stroke: getScoreColor(match.score) }}
                    strokeDasharray={`${match.score}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="score-ring-text">{match.score}%</text>
                </svg>
                <span className="score-label" style={{ color: getScoreColor(match.score) }}>
                  {getScoreLabel(match.score)}
                </span>
              </div>
            </div>

            {/* User Details */}
            <div className="match-details">
              {match.user?.preferredLocation && (
                <div className="detail-item">
                  <span className="detail-icon">📍</span>
                  <span>{match.user.preferredLocation}</span>
                </div>
              )}
              {(match.user?.budgetMin || match.user?.budgetMax) && (
                <div className="detail-item">
                  <span className="detail-icon">💰</span>
                  <span>₹{match.user.budgetMin || 0} - ₹{match.user.budgetMax || 0}</span>
                </div>
              )}
              {match.user?.foodPreference && (
                <div className="detail-item">
                  <span className="detail-icon">🍽️</span>
                  <span className="capitalize">{match.user.foodPreference}</span>
                </div>
              )}
              {match.user?.sleepSchedule && (
                <div className="detail-item">
                  <span className="detail-icon">🌙</span>
                  <span className="capitalize">{match.user.sleepSchedule}</span>
                </div>
              )}
            </div>

            {/* Match Reasons */}
            <div className="match-reasons">
              {(match.reasons || []).map((reason, i) => (
                <span key={i} className="reason-chip">{reason}</span>
              ))}
            </div>

            {match.user?.id && (
              <div className="match-card-actions">
                {(() => {
                  const st = matchRequestStatus(match.user.id)
                  if (st === 'PENDING') {
                    return (
                      <button type="button" className="btn btn-secondary btn-sm btn-full" disabled>
                        ⏳ Request sent — waiting for them
                      </button>
                    )
                  }
                  if (st === 'ACCEPTED') {
                    return (
                      <Link
                        to={`/messages?userId=${match.user.id}`}
                        className="btn btn-primary btn-sm btn-full"
                      >
                        💬 Open chat
                      </Link>
                    )
                  }
                  if (st === 'REJECTED') {
                    return (
                      <button
                        type="button"
                        className="btn btn-primary btn-sm btn-full"
                        disabled={busyReceiverId === match.user.id}
                        onClick={() => handleRequestChat(match.user.id)}
                      >
                        {busyReceiverId === match.user.id ? 'Sending…' : '↻ Send chat request again'}
                      </button>
                    )
                  }
                  return (
                    <button
                      type="button"
                      className="btn btn-primary btn-sm btn-full"
                      disabled={busyReceiverId === match.user.id}
                      onClick={() => handleRequestChat(match.user.id)}
                    >
                      {busyReceiverId === match.user.id ? 'Sending…' : '🤝 Request to chat'}
                    </button>
                  )
                })()}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
