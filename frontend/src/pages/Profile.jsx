import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { updateUser, getUser } from '../api/api'

export default function Profile() {
  const { user, token, updateUserData } = useAuth()
  const [form, setForm] = useState({
    name: '', preferredLocation: '',
    budgetMin: '', budgetMax: '',
    smoking: '', drinking: '',
    sleepSchedule: '', cleanliness: '',
    foodPreference: '', latitude: '', longitude: '',
  })
  const [saving, setSaving] = useState(false)
  const [success, setSuccess] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    if (user?.id) {
      getUser(token, user.id).then(res => {
        const u = res.data
        setForm({
          name: u.name || '',
          preferredLocation: u.preferredLocation || '',
          budgetMin: u.budgetMin ?? '',
          budgetMax: u.budgetMax ?? '',
          smoking: u.smoking != null ? String(u.smoking) : '',
          drinking: u.drinking != null ? String(u.drinking) : '',
          sleepSchedule: u.sleepSchedule || '',
          cleanliness: u.cleanliness || '',
          foodPreference: u.foodPreference || '',
          latitude: u.latitude ?? '',
          longitude: u.longitude ?? '',
        })
      }).catch(() => {})
    }
  }, [user, token])

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      const payload = {
        name: form.name,
        preferredLocation: form.preferredLocation || null,
        budgetMin: form.budgetMin ? Number(form.budgetMin) : null,
        budgetMax: form.budgetMax ? Number(form.budgetMax) : null,
        smoking: form.smoking !== '' ? form.smoking === 'true' : null,
        drinking: form.drinking !== '' ? form.drinking === 'true' : null,
        sleepSchedule: form.sleepSchedule || null,
        cleanliness: form.cleanliness || null,
        foodPreference: form.foodPreference || null,
        latitude: form.latitude ? Number(form.latitude) : null,
        longitude: form.longitude ? Number(form.longitude) : null,
      }

      const res = await updateUser(token, user.id, payload)
      updateUserData(res.data)
      setSuccess('Profile saved successfully!')
      setTimeout(() => setSuccess(''), 3000)
    } catch (err) {
      setError(err.message || 'Failed to save')
    } finally {
      setSaving(false)
    }
  }

  function getLocation() {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setForm(f => ({
            ...f,
            latitude: pos.coords.latitude.toFixed(6),
            longitude: pos.coords.longitude.toFixed(6),
          }))
        },
        () => setError('Could not get location')
      )
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Your <span className="gradient-text">Profile</span></h1>
        <div style={{display:'flex', alignItems:'center', gap:'1rem'}}>
          <p className="subtitle">Set your preferences to find the best roommate match</p>
          <span className={`role-badge ${user?.role === 'ADMIN' ? 'role-admin' : 'role-user'}`} style={{fontSize:'0.75rem', height:'fit-content'}}>
            {user?.role}
          </span>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {/* Basic Info Section */}
        <div className="form-section">
          <h2 className="section-title">
            <span className="section-icon">👤</span>
            Basic Info
          </h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="name">Full Name</label>
              <input id="name" name="name" type="text" value={form.name} onChange={handleChange} placeholder="Your name" />
            </div>
            <div className="form-group">
              <label htmlFor="preferredLocation">Preferred Location</label>
              <input id="preferredLocation" name="preferredLocation" type="text" value={form.preferredLocation} onChange={handleChange} placeholder="e.g. Hyderabad, Gachibowli" />
            </div>
          </div>
        </div>

        {/* Budget Section */}
        <div className="form-section">
          <h2 className="section-title">
            <span className="section-icon">💰</span>
            Budget Range
          </h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="budgetMin">Minimum Budget (₹)</label>
              <input id="budgetMin" name="budgetMin" type="number" value={form.budgetMin} onChange={handleChange} placeholder="5000" />
            </div>
            <div className="form-group">
              <label htmlFor="budgetMax">Maximum Budget (₹)</label>
              <input id="budgetMax" name="budgetMax" type="number" value={form.budgetMax} onChange={handleChange} placeholder="15000" />
            </div>
          </div>
        </div>

        {/* Lifestyle Section */}
        <div className="form-section">
          <h2 className="section-title">
            <span className="section-icon">🎯</span>
            Lifestyle Preferences
          </h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="foodPreference">Food Preference</label>
              <select id="foodPreference" name="foodPreference" value={form.foodPreference} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="veg">Vegetarian</option>
                <option value="nonveg">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="any">No Preference</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="smoking">Smoking</label>
              <select id="smoking" name="smoking" value={form.smoking} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="false">Non-Smoker</option>
                <option value="true">Smoker</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="drinking">Drinking</label>
              <select id="drinking" name="drinking" value={form.drinking} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="false">Non-Drinker</option>
                <option value="true">Drinker</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="sleepSchedule">Sleep Schedule</label>
              <select id="sleepSchedule" name="sleepSchedule" value={form.sleepSchedule} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="early">Early Bird (before 10 PM)</option>
                <option value="moderate">Moderate (10 PM - 12 AM)</option>
                <option value="late">Night Owl (after 12 AM)</option>
              </select>
            </div>
            <div className="form-group">
              <label htmlFor="cleanliness">Cleanliness Level</label>
              <select id="cleanliness" name="cleanliness" value={form.cleanliness} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="high">High — Very tidy</option>
                <option value="medium">Medium — Reasonably clean</option>
                <option value="low">Low — Relaxed about mess</option>
              </select>
            </div>
          </div>
        </div>

        {/* Location Section */}
        <div className="form-section">
          <h2 className="section-title">
            <span className="section-icon">📍</span>
            Location
          </h2>
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="latitude">Latitude</label>
              <input id="latitude" name="latitude" type="number" step="any" value={form.latitude} onChange={handleChange} placeholder="17.385" />
            </div>
            <div className="form-group">
              <label htmlFor="longitude">Longitude</label>
              <input id="longitude" name="longitude" type="number" step="any" value={form.longitude} onChange={handleChange} placeholder="78.486" />
            </div>
          </div>
          <button type="button" className="btn btn-secondary btn-sm" onClick={getLocation} style={{ marginTop: '0.5rem' }}>
            📍 Auto-detect Location
          </button>
        </div>

        {user?.role === 'USER' && (
          <div className="form-section" style={{border:'1px dashed #fbbf24', background:'rgba(251,191,36,0.05)'}}>
            <h2 className="section-title" style={{color:'#fbbf24'}}>🛡️ Admin Setup</h2>
            <p style={{fontSize:'0.82rem', color:'var(--text-secondary)', marginBottom:'0.75rem'}}>
              If you are the first user, you can initialize your account as an Admin.
            </p>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              style={{borderColor:'#fbbf24', color:'#fbbf24'}}
              onClick={async () => {
                try {
                  const res = await fetch('http://localhost:8080/admin/init', {
                    method: 'POST',
                    headers: { 'Authorization': `Bearer ${token}` }
                  })
                  const data = await res.json()
                  if (res.ok) {
                    updateUserData(data.data)
                    setSuccess('You are now an Admin!')
                  } else {
                    setError(data.message || 'Setup failed')
                  }
                } catch(e) { setError('Setup failed') }
              }}
            >
              Initialize Admin Role
            </button>
          </div>
        )}

        <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
          {saving ? <span className="spinner"></span> : '💾 Save Profile'}
        </button>
      </form>
    </div>
  )
}
