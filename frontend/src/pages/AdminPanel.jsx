import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import {
  getAdminStats, getAdminUsers, deleteAdminUser, setAdminRole,
  getAdminVacancies, verifyAdminVacancy, deleteAdminVacancy,
  getAdminProperties, verifyAdminProperty, deleteAdminProperty
} from '../api/api'

export default function AdminPanel() {
  const { token } = useAuth()
  const [tab, setTab] = useState('stats')
  const [stats, setStats] = useState({})
  const [users, setUsers] = useState([])
  const [vacancies, setVacancies] = useState([])
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => { loadTab() }, [tab])

  async function loadTab() {
    setLoading(true)
    setError('')
    try {
      if (tab === 'stats') {
        const res = await getAdminStats(token)
        setStats(res.data || {})
      } else if (tab === 'users') {
        const res = await getAdminUsers(token)
        setUsers(res.data || [])
      } else if (tab === 'vacancies') {
        const res = await getAdminVacancies(token)
        setVacancies(res.data || [])
      } else if (tab === 'properties') {
        const res = await getAdminProperties(token)
        setProperties(res.data || [])
      }
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  async function handleUserDelete(id) {
    if (!confirm('Delete this user?')) return
    await deleteAdminUser(token, id)
    loadTab()
  }

  async function handleUserRole(id, role) {
    await setAdminRole(token, id, role)
    loadTab()
  }

  async function handleVerifyVac(id) { await verifyAdminVacancy(token, id); loadTab() }
  async function handleDeleteVac(id) { if (!confirm('Delete?')) return; await deleteAdminVacancy(token, id); loadTab() }
  async function handleVerifyProp(id) { await verifyAdminProperty(token, id); loadTab() }
  async function handleDeleteProp(id) { if (!confirm('Delete?')) return; await deleteAdminProperty(token, id); loadTab() }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🛡️ Admin <span className="gradient-text">Panel</span></h1>
        <p className="subtitle">Manage users, listings, and platform integrity</p>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="tab-bar">
        <button className={`tab ${tab==='stats'?'tab-active':''}`} onClick={()=>setTab('stats')}>📊 Stats</button>
        <button className={`tab ${tab==='users'?'tab-active':''}`} onClick={()=>setTab('users')}>👥 Users</button>
        <button className={`tab ${tab==='vacancies'?'tab-active':''}`} onClick={()=>setTab('vacancies')}>🛏️ Vacancies</button>
        <button className={`tab ${tab==='properties'?'tab-active':''}`} onClick={()=>setTab('properties')}>🏠 Properties</button>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner-large"></div></div>
      ) : (
        <>
          {/* STATS */}
          {tab === 'stats' && (
            <div className="admin-stats-grid">
              <div className="admin-stat-card">
                <span className="admin-stat-icon">👥</span>
                <span className="admin-stat-num">{stats.totalUsers || 0}</span>
                <span className="admin-stat-label">Users</span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-icon">🛏️</span>
                <span className="admin-stat-num">{stats.totalVacancies || 0}</span>
                <span className="admin-stat-label">Vacancies</span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-icon">🏠</span>
                <span className="admin-stat-num">{stats.totalProperties || 0}</span>
                <span className="admin-stat-label">Properties</span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-icon">🤝</span>
                <span className="admin-stat-num">{stats.totalRequests || 0}</span>
                <span className="admin-stat-label">Requests</span>
              </div>
              <div className="admin-stat-card">
                <span className="admin-stat-icon">⭐</span>
                <span className="admin-stat-num">{stats.totalReviews || 0}</span>
                <span className="admin-stat-label">Reviews</span>
              </div>
            </div>
          )}

          {/* USERS */}
          {tab === 'users' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Name</th><th>Phone</th><th>Role</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u.id}>
                      <td>{u.id}</td>
                      <td>{u.name}</td>
                      <td>{u.phone}</td>
                      <td>
                        <span className={`role-badge ${u.role === 'ADMIN' ? 'role-admin' : 'role-user'}`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="admin-actions">
                        {u.role === 'USER' ? (
                          <button className="btn btn-secondary btn-xs" onClick={() => handleUserRole(u.id, 'ADMIN')}>
                            Make Admin
                          </button>
                        ) : (
                          <button className="btn btn-secondary btn-xs" onClick={() => handleUserRole(u.id, 'USER')}>
                            Revoke Admin
                          </button>
                        )}
                        <button className="btn btn-danger btn-xs" onClick={() => handleUserDelete(u.id)}>
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* VACANCIES */}
          {tab === 'vacancies' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Title</th><th>Location</th><th>Rent</th><th>Verified</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {vacancies.map(v => (
                    <tr key={v.id}>
                      <td>{v.id}</td>
                      <td>{v.title}</td>
                      <td>{v.location || '—'}</td>
                      <td>₹{v.rent || '—'}</td>
                      <td>{v.verified ? <span className="verified-badge">✅ Verified</span> : <span className="unverified-badge">❌</span>}</td>
                      <td className="admin-actions">
                        {!v.verified && (
                          <button className="btn btn-accept btn-xs" onClick={() => handleVerifyVac(v.id)}>✅ Verify</button>
                        )}
                        <button className="btn btn-danger btn-xs" onClick={() => handleDeleteVac(v.id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* PROPERTIES */}
          {tab === 'properties' && (
            <div className="admin-table-wrap">
              <table className="admin-table">
                <thead>
                  <tr><th>ID</th><th>Title</th><th>City</th><th>Rent</th><th>Verified</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {properties.map(p => (
                    <tr key={p.id}>
                      <td>{p.id}</td>
                      <td>{p.title}</td>
                      <td>{p.city || '—'}</td>
                      <td>₹{p.rent || '—'}</td>
                      <td>{p.verified ? <span className="verified-badge">✅ Verified</span> : <span className="unverified-badge">❌</span>}</td>
                      <td className="admin-actions">
                        {!p.verified && (
                          <button className="btn btn-accept btn-xs" onClick={() => handleVerifyProp(p.id)}>✅ Verify</button>
                        )}
                        <button className="btn btn-danger btn-xs" onClick={() => handleDeleteProp(p.id)}>🗑️</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </>
      )}
    </div>
  )
}
