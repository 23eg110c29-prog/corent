import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { createProperty, uploadImages } from '../api/api'

export default function PostProperty() {
  const { token, user } = useAuth()
  const navigate = useNavigate()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [imageFiles, setImageFiles] = useState([])
  const [form, setForm] = useState({
    title: '', description: '', propertyType: '',
    bhkType: '', rent: '', deposit: '', area: '',
    furnished: '', location: '', city: '', address: '',
    amenities: '', contactPhone: user?.phone || '',
    contactName: user?.name || '',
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
        deposit: form.deposit ? Number(form.deposit) : null,
        area: form.area ? Number(form.area) : null,
      }

      const res = await createProperty(token, payload)
      const propertyId = res.data?.id

      if (imageFiles.length > 0 && propertyId) {
        await uploadImages(token, 'property', propertyId, imageFiles)
      }

      navigate('/properties')
    } catch (err) {
      setError(err.message)
    } finally {
      setSaving(false)
    }
  }

  const amenityOptions = ['WiFi', 'Parking', 'Gym', 'AC', 'Washing Machine', 'Lift', 'Security', 'Power Backup', 'Water Supply', 'Garden']

  function toggleAmenity(amenity) {
    const current = form.amenities ? form.amenities.split(',').map(a => a.trim()).filter(Boolean) : []
    const lower = amenity.toLowerCase()
    if (current.includes(lower)) {
      setForm({ ...form, amenities: current.filter(a => a !== lower).join(',') })
    } else {
      setForm({ ...form, amenities: [...current, lower].join(',') })
    }
  }

  function isAmenitySelected(amenity) {
    const current = form.amenities ? form.amenities.split(',').map(a => a.trim()) : []
    return current.includes(amenity.toLowerCase())
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>List a <span className="gradient-text">Property</span></h1>
        <p className="subtitle">Help people find their next home</p>
      </div>

      <form onSubmit={handleSubmit} className="profile-form">
        {error && <div className="alert alert-error">{error}</div>}

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📝</span>Property Details</h2>
          <div className="form-grid">
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Title</label>
              <input name="title" value={form.title} onChange={handleChange} placeholder="e.g. Spacious 2BHK in Madhapur with parking" required />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Description</label>
              <textarea name="description" value={form.description} onChange={handleChange} rows="3" placeholder="Describe the property, surroundings, rules..." className="form-textarea" />
            </div>
            <div className="form-group">
              <label>Property Type</label>
              <select name="propertyType" value={form.propertyType} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="apartment">Apartment</option>
                <option value="house">Independent House</option>
                <option value="villa">Villa</option>
                <option value="pg">PG</option>
                <option value="hostel">Hostel</option>
              </select>
            </div>
            <div className="form-group">
              <label>BHK Type</label>
              <select name="bhkType" value={form.bhkType} onChange={handleChange}>
                <option value="">Select...</option>
                <option value="1RK">1 RK</option>
                <option value="1BHK">1 BHK</option>
                <option value="2BHK">2 BHK</option>
                <option value="3BHK">3 BHK</option>
                <option value="4BHK+">4 BHK+</option>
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
            <div className="form-group">
              <label>Area (sq.ft)</label>
              <input name="area" type="number" value={form.area} onChange={handleChange} placeholder="1200" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">💰</span>Pricing</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Monthly Rent (₹)</label>
              <input name="rent" type="number" value={form.rent} onChange={handleChange} placeholder="15000" required />
            </div>
            <div className="form-group">
              <label>Security Deposit (₹)</label>
              <input name="deposit" type="number" value={form.deposit} onChange={handleChange} placeholder="50000" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📍</span>Location</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>City</label>
              <input name="city" value={form.city} onChange={handleChange} placeholder="Hyderabad" />
            </div>
            <div className="form-group">
              <label>Area / Locality</label>
              <input name="location" value={form.location} onChange={handleChange} placeholder="Gachibowli" />
            </div>
            <div className="form-group" style={{ gridColumn: '1 / -1' }}>
              <label>Full Address</label>
              <input name="address" value={form.address} onChange={handleChange} placeholder="Flat 101, Building Name, Street..." />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">✨</span>Amenities</h2>
          <div className="amenity-grid">
            {amenityOptions.map(a => (
              <button
                key={a}
                type="button"
                className={`amenity-chip ${isAmenitySelected(a) ? 'amenity-active' : ''}`}
                onClick={() => toggleAmenity(a)}
              >
                {a}
              </button>
            ))}
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📞</span>Contact</h2>
          <div className="form-grid">
            <div className="form-group">
              <label>Contact Name</label>
              <input name="contactName" value={form.contactName} onChange={handleChange} placeholder="Your name" />
            </div>
            <div className="form-group">
              <label>Contact Phone</label>
              <input name="contactPhone" value={form.contactPhone} onChange={handleChange} placeholder="Phone number" />
            </div>
          </div>
        </div>

        <div className="form-section">
          <h2 className="section-title"><span className="section-icon">📷</span>Property Photos (up to 10)</h2>
          <div className="image-upload-area">
            <input type="file" accept="image/*" id="property-image" multiple onChange={(e) => setImageFiles(Array.from(e.target.files))} />
            <label htmlFor="property-image" className="upload-label">
              {imageFiles.length > 0 ? `📎 ${imageFiles.length} photo${imageFiles.length>1?'s':''} selected` : '📷 Click to upload photos of the property'}
            </label>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-full" disabled={saving}>
          {saving ? <span className="spinner"></span> : '🚀 List Property'}
        </button>
      </form>
    </div>
  )
}
