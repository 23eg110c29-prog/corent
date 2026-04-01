import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createVacancy, uploadImages } from '../api/api'

export default function PostVacancy() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [imageFiles, setImageFiles] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', location: '',
    rent: '', vacancyCount: '1', roomType: '',
    furnished: '', foodPreference: '', smoking: '',
    drinking: '', genderPreference: 'any',
    contactPhone: user?.phone || '',
  })

  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      const payload = {
        ...form,
        rent: form.rent ? Number(form.rent) : null,
        vacancyCount: form.vacancyCount ? Number(form.vacancyCount) : 1,
        smoking: form.smoking !== '' ? form.smoking === 'true' : null,
        drinking: form.drinking !== '' ? form.drinking === 'true' : null,
      }

      const res = await createVacancy(token, payload)
      const vacancyId = res.data?.id

      if (imageFiles.length > 0 && vacancyId) {
        await uploadImages(token, 'vacancy', vacancyId, imageFiles)
      }

      navigate('/vacancies')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>Post a <span className="gradient-text">Room Vacancy</span></h1>
        <p className="subtitle">Let newcomers know you have a spot available</p>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📝</span>Listing Details</h2>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Looking for 1 roommate in Gachibowli 2BHK" required />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows="3" placeholder="Describe the room, apartment, rules, etc." className="form-textarea" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">🏠</span>Room Info</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Location / Area</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="e.g. Hyderabad, Gachibowli" />
            </div>
            <div className="form-group">
              <label>Rent per Person (₹)</label>
              <input name="rent" type="number" value={form.rent} onChange={handleChange} placeholder="8000" />
            </div>
            <div className="form-group">
              <label>Spots Available</label>
              <select name="vacancyCount" value={form.vacancyCount} onChange={handleChange}>
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="3">3</option>
                <option value="4">4+</option>
              </select>
            </div>
            <div className="form-group">
              <label>Room Type</label>
              <select name="roomType" value={form.roomType} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="1BHK">1 BHK</option>
                <option value="2BHK">2 BHK</option>
                <option value="3BHK">3 BHK</option>
                <option value="PG">PG</option>
                <option value="Hostel">Hostel</option>
              </select>
            </div>
            <div className="form-group">
              <label>Furnished</label>
              <select name="furnished" value={form.furnished} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="furnished">Furnished</option>
                <option value="semi-furnished">Semi-Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">🎯</span>Preferences</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Food Preference</label>
              <select name="foodPreference" value={form.foodPreference} onChange={handleChange}>
                <option value="">Any</option>
                <option value="veg">Vegetarian</option>
                <option value="nonveg">Non-Vegetarian</option>
              </select>
            </div>
            <div className="form-group">
              <label>Smoking</label>
              <select name="smoking" value={form.smoking} onChange={handleChange}>
                <option value="">No Preference</option>
                <option value="false">No Smoking</option>
                <option value="true">Smoking OK</option>
              </select>
            </div>
            <div className="form-group">
              <label>Gender Preference</label>
              <select name="genderPreference" value={form.genderPreference} onChange={handleChange}>
                <option value="any">Any</option>
                <option value="male">Male Only</option>
                <option value="female">Female Only</option>
              </select>
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input name="contactPhone" value={form.contactPhone} onChange={handleChange} placeholder="Your phone" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📷</span>Room Photos (up to 10)</h2>
          <div className="image-upload-area">
            <input type="file" accept="image/*" id="vacancy-image" multiple onChange={(e) => setImageFiles(Array.from(e.target.files))} />
            <label htmlFor="vacancy-image" className="upload-label">
              {imageFiles.length > 0 ? `📎 ${imageFiles.length} photo${imageFiles.length>1?'s':''} selected` : '📷 Click to upload photos of the room'}
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
          {saving ? <span className="spinner"></span> : '🚀 Post Vacancy'}
        </button>
      </form>
    </div>
  )
}
