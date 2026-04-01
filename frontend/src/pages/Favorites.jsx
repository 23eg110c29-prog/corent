import { useState, useEffect } from 'react'
import { useAuth } from '../context/AuthContext'
import { getMyFavorites, searchVacancies, searchProperties } from '../api/api'

const BACKEND = 'http://localhost:8080'

export default function Favorites() {
  const { token } = useAuth()
  const [favorites, setFavorites] = useState([])
  const [listings, setListings] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('all')

  useEffect(() => { loadFavorites() }, [])

  async function loadFavorites() {
    setLoading(true)
    try {
      const favRes = await getMyFavorites(token)
      const favs = favRes.data || []
      setFavorites(favs)

      // Fetch actual listing data
      const vacRes = await searchVacancies(token, {})
      const propRes = await searchProperties(token, {})
      const vacancies = vacRes.data || []
      const properties = propRes.data || []

      const enriched = favs.map(f => {
        if (f.listingType === 'vacancy') {
          const listing = vacancies.find(v => v.id === f.listingId)
          return { ...f, listing, type: 'vacancy' }
        } else {
          const listing = properties.find(p => p.id === f.listingId)
          return { ...f, listing, type: 'property' }
        }
      }).filter(f => f.listing)

      setListings(enriched)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  const filtered = tab === 'all' ? listings :
    listings.filter(l => l.type === tab)

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>❤️ My <span className="gradient-text">Favorites</span></h1>
        <p className="subtitle">Listings you've saved for later</p>
      </div>

      <div className="tab-bar">
        <button className={`tab ${tab === 'all' ? 'tab-active' : ''}`} onClick={() => setTab('all')}>
          All ({listings.length})
        </button>
        <button className={`tab ${tab === 'vacancy' ? 'tab-active' : ''}`} onClick={() => setTab('vacancy')}>
          🛏️ Rooms ({listings.filter(l => l.type === 'vacancy').length})
        </button>
        <button className={`tab ${tab === 'property' ? 'tab-active' : ''}`} onClick={() => setTab('property')}>
          🏠 Properties ({listings.filter(l => l.type === 'property').length})
        </button>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner-large"></div><p>Loading...</p></div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">❤️</span>
          <h2>No favorites yet</h2>
          <p>Heart listings you like to save them here</p>
        </div>
      ) : (
        <div className="listing-grid">
          {filtered.map((f, i) => {
            const l = f.listing
            return (
              <div key={f.id} className="listing-card" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="listing-image">
                  {l.imageUrl ? (
                    <img src={`${BACKEND}${l.imageUrl}`} alt={l.title} />
                  ) : (
                    <div className="listing-image-placeholder">{f.type === 'vacancy' ? '🛏️' : '🏠'}</div>
                  )}
                  <div className="listing-badge">{f.type === 'vacancy' ? 'Room' : 'Property'}</div>
                  <div className="fav-heart fav-active">❤️</div>
                </div>
                <div className="listing-body">
                  <h3>{l.title}</h3>
                  <div className="listing-meta">
                    {l.location && <span className="meta-item">📍 {l.location}</span>}
                    {l.roomType && <span className="meta-item">🏠 {l.roomType}</span>}
                    {l.bhkType && <span className="meta-item">🏠 {l.bhkType}</span>}
                  </div>
                  <div className="listing-footer">
                    <span className="listing-price">₹{l.rent?.toLocaleString() || '—'}<small>/mo</small></span>
                    {l.contactPhone && <a href={`tel:${l.contactPhone}`} className="btn btn-secondary btn-sm">📞 Call</a>}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
