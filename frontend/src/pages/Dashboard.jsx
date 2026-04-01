import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getMatches, searchVacancies, searchProperties } from '../api/api'
import ListingMap from '../components/ListingMap'

export default function Dashboard() {
  const { user, token } = useAuth()
  const [matchCount, setMatchCount] = useState(0)
  const [topMatch, setTopMatch] = useState(null)
  const [vacancies, setVacancies] = useState([])
  const [properties, setProperties] = useState([])

  useEffect(() => {
    if (user?.id) {
      getMatches(token, user.id)
        .then(res => {
          const matches = res.data || []
          setMatchCount(matches.length)
          if (matches.length > 0) setTopMatch(matches[0])
        })
        .catch(() => {})

      searchVacancies(token, {})
        .then(res => setVacancies((res.data || []).slice(0, 5)))
        .catch(err => console.error(err))

      searchProperties(token, {})
        .then(res => setProperties((res.data || []).slice(0, 5)))
        .catch(err => console.error(err))
    }
  }, [token, user])

  const profileComplete = user && user.budgetMin && user.foodPreference && user.sleepSchedule

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Welcome back, <span className="gradient-text">{user?.name || 'User'}</span></h1>
        <p className="subtitle">Here's your roommate matching overview</p>
      </div>

      <div className="dashboard-grid">
        {/* Profile Status Card */}
        <div className="card card-glow">
          <div className="card-icon">👤</div>
          <h3>Profile Status</h3>
          <div className={`status-badge ${profileComplete ? 'status-complete' : 'status-incomplete'}`}>
            {profileComplete ? '✅ Complete' : '⚠️ Incomplete'}
          </div>
          {!profileComplete && (
            <p className="card-hint">Complete your profile to get better matches</p>
          )}
          <Link to="/profile" className="btn btn-secondary btn-sm">
            {profileComplete ? 'Edit Profile' : 'Complete Profile'}
          </Link>
        </div>

        {/* Matches Card */}
        <div className="card card-glow">
          <div className="card-icon">🤝</div>
          <h3>Your Matches</h3>
          <div className="stat-number">{matchCount}</div>
          <p className="card-hint">Compatible roommates found</p>
          <Link to="/matches" className="btn btn-secondary btn-sm">View Matches</Link>
        </div>

        {/* Top Match Card */}
        <div className="card card-glow card-accent">
          <div className="card-icon">⭐</div>
          <h3>Top Match</h3>
          {topMatch ? (
            <>
              <div className="top-match-name">{topMatch.user?.name || 'Unknown'}</div>
              <div className="match-score-large">
                <svg viewBox="0 0 36 36" className="score-ring">
                  <path
                    className="score-ring-bg"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className="score-ring-fill"
                    strokeDasharray={`${topMatch.score}, 100`}
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <text x="18" y="20.35" className="score-ring-text">{topMatch.score}%</text>
                </svg>
              </div>
              <div className="match-reasons-mini">
                {(topMatch.reasons || []).slice(0, 2).map((r, i) => (
                  <span key={i} className="reason-chip-sm">{r}</span>
                ))}
              </div>
            </>
          ) : (
            <p className="card-hint">Complete your profile to see matches</p>
          )}
        </div>
      </div>

      {/* Interactive Map */}
      <div className="dashboard-map-section">
        <div className="section-header">
          <h2>📍 Location Discovery</h2>
          <p>Find available rooms and rentals near you</p>
        </div>
        <ListingMap vacancies={vacancies} properties={properties} />
      </div>

      {/* Quick Actions */}
      <div className="quick-actions">
        <h2>Quick Actions</h2>
        <div className="actions-row">
          <Link to="/profile" className="action-card">
            <span className="action-icon">📝</span>
            <span>Edit Preferences</span>
          </Link>
          <Link to="/matches" className="action-card">
            <span className="action-icon">🔍</span>
            <span>Find Roommates</span>
          </Link>
        </div>
      </div>
    </div>
  )
}
