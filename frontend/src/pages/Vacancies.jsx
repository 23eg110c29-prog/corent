import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { searchVacancies, toggleFavorite, getMyFavorites, getListingReviews, postReview, getImages, sendInterest } from '../api/api'

const BACKEND = 'http://localhost:8080'

export default function Vacancies() {
  const { token, user } = useAuth()
  const [vacancies, setVacancies] = useState([])
  const [loading, setLoading] = useState(true)
  const [favSet, setFavSet] = useState(new Set())
  const [reviewData, setReviewData] = useState({})
  const [imageData, setImageData] = useState({})
  const [expandedReview, setExpandedReview] = useState(null)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [interestSent, setInterestSent] = useState(new Set())
  const [filters, setFilters] = useState({
    location: '', minRent: '', maxRent: '', roomType: '', genderPreference: ''
  })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [vacRes, favRes] = await Promise.all([
        searchVacancies(token, filters),
        getMyFavorites(token)
      ])
      const vacs = vacRes.data || []
      setVacancies(vacs)

      const favs = favRes.data || []
      setFavSet(new Set(favs.filter(f => f.listingType === 'vacancy').map(f => f.listingId)))

      // Load images + reviews for each
      const imgMap = {}; const revMap = {}
      await Promise.all(vacs.map(async v => {
        try {
          const [imgRes, revRes] = await Promise.all([
            getImages(token, 'vacancy', v.id),
            getListingReviews(token, 'vacancy', v.id)
          ])
          imgMap[v.id] = imgRes.data || []
          revMap[v.id] = revRes.data || {}
        } catch(e) {}
      }))
      setImageData(imgMap)
      setReviewData(revMap)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function handleFav(id) {
    await toggleFavorite(token, 'vacancy', id)
    setFavSet(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function submitReview(vacancyId) {
    await postReview(token, { listingType: 'vacancy', listingId: vacancyId, ...reviewForm })
    setReviewForm({ rating: 5, comment: '' })
    // Reload reviews
    const revRes = await getListingReviews(token, 'vacancy', vacancyId)
    setReviewData(prev => ({ ...prev, [vacancyId]: revRes.data || {} }))
  }

  function handleFilter(e) { setFilters({ ...filters, [e.target.name]: e.target.value }) }
  function handleSearch(e) { e.preventDefault(); loadAll() }

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>🛏️ Room <span className="gradient-text">Vacancies</span></h1>
          <p className="subtitle">Find a room with existing roommates</p>
        </div>
        <Link to="/post-vacancy" className="btn btn-primary">+ Post Vacancy</Link>
      </div>

      <form className="filter-bar" onSubmit={handleSearch}>
        <input name="location" placeholder="📍 Location..." value={filters.location} onChange={handleFilter} />
        <input name="minRent" type="number" placeholder="₹ Min Rent" value={filters.minRent} onChange={handleFilter} />
        <input name="maxRent" type="number" placeholder="₹ Max Rent" value={filters.maxRent} onChange={handleFilter} />
        <select name="roomType" value={filters.roomType} onChange={handleFilter}>
          <option value="">All Room Types</option>
          <option value="1BHK">1 BHK</option><option value="2BHK">2 BHK</option>
          <option value="3BHK">3 BHK</option><option value="PG">PG</option><option value="Hostel">Hostel</option>
        </select>
        <select name="genderPreference" value={filters.genderPreference} onChange={handleFilter}>
          <option value="">Any Gender</option>
          <option value="male">Male</option><option value="female">Female</option>
        </select>
        <button type="submit" className="btn btn-secondary">🔍 Search</button>
      </form>

      {loading ? (
        <div className="loading-container"><div className="spinner-large"></div><p>Loading...</p></div>
      ) : vacancies.length === 0 ? (
        <div className="empty-state"><span className="empty-icon">🏠</span><h2>No vacancies found</h2>
          <p>Try different filters or post a vacancy</p></div>
      ) : (
        <div className="listing-grid">
          {vacancies.map((v, i) => {
            const images = imageData[v.id] || []
            const rev = reviewData[v.id] || {}
            const avgRating = rev.averageRating || 0
            const totalReviews = rev.totalReviews || 0
            const reviews = rev.reviews || []
            return (
              <div key={v.id} className="listing-card" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="listing-image">
                  {images.length > 0 ? (
                    <ImageCarousel images={images} />
                  ) : v.imageUrl ? (
                    <img src={`${BACKEND}${v.imageUrl}`} alt={v.title} />
                  ) : (
                    <div className="listing-image-placeholder">🛏️</div>
                  )}
                  <div className="listing-badge">{v.vacancyCount || 1} spot{(v.vacancyCount||1)>1?'s':''}</div>
                  <button className={`fav-heart ${favSet.has(v.id)?'fav-active':''}`} onClick={()=>handleFav(v.id)}>
                    {favSet.has(v.id) ? '❤️' : '🤍'}
                  </button>
                </div>
                <div className="listing-body">
                  <div className="listing-title-row">
                    <h3>{v.title}</h3>
                    {v.verified && <span className="verified-tag">✅ Verified</span>}
                  </div>
                  {avgRating > 0 && (
                    <div className="rating-display">
                      <StarDisplay rating={avgRating} /> <span className="rating-text">{avgRating} ({totalReviews})</span>
                    </div>
                  )}
                  <div className="listing-meta">
                    {v.location && <span className="meta-item">📍 {v.location}</span>}
                    {v.roomType && <span className="meta-item">🏠 {v.roomType}</span>}
                    {v.furnished && <span className="meta-item capitalize">🪑 {v.furnished}</span>}
                  </div>
                  {v.description && <p className="listing-desc">{v.description.slice(0,100)}...</p>}
                  <div className="listing-tags">
                    {v.foodPreference && <span className="tag">🍽️ {v.foodPreference}</span>}
                    {v.smoking!=null && <span className="tag">{v.smoking?'🚬 OK':'🚭 No'}</span>}
                    {v.genderPreference && <span className="tag">👤 {v.genderPreference}</span>}
                  </div>
                  <div className="listing-footer">
                    <span className="listing-price">₹{v.rent?.toLocaleString()||'—'}<small>/mo</small></span>
                    <div className="listing-actions">
                      <button className="btn btn-secondary btn-sm" onClick={()=>setExpandedReview(expandedReview===v.id?null:v.id)}>
                        ⭐ Reviews
                      </button>
                      <button
                        className={`btn btn-sm ${interestSent.has(v.id) ? 'btn-sent' : 'btn-interest'}`}
                        disabled={interestSent.has(v.id)}
                        onClick={async () => {
                          try {
                            await sendInterest(token, 'vacancy', v.id, 'I\'m interested in this room!')
                            setInterestSent(prev => new Set([...prev, v.id]))
                          } catch(e) { setInterestSent(prev => new Set([...prev, v.id])) }
                        }}
                      >
                        {interestSent.has(v.id) ? '✅ Sent' : '🤝 Interested'}
                      </button>
                      {user && v.postedBy && v.postedBy.id !== user.id && (
                        <Link to={`/messages?userId=${v.postedBy.id}`} className="btn btn-secondary btn-sm">💬 Chat</Link>
                      )}
                      {v.contactPhone && <a href={`tel:${v.contactPhone}`} className="btn btn-secondary btn-sm">📞</a>}
                    </div>
                  </div>
                  {expandedReview === v.id && (
                    <div className="review-section">
                      <div className="review-form-inline">
                        <StarInput rating={reviewForm.rating} onChange={r=>setReviewForm({...reviewForm,rating:r})} />
                        <input placeholder="Write a review..." value={reviewForm.comment}
                          onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})} className="review-input" />
                        <button className="btn btn-primary btn-sm" onClick={()=>submitReview(v.id)}>Post</button>
                      </div>
                      {reviews.map(r => (
                        <div key={r.id} className="review-item">
                          <div className="review-header">
                            <span className="review-author">{r.reviewer?.name||'User'}</span>
                            <StarDisplay rating={r.rating} />
                          </div>
                          <p className="review-comment">{r.comment}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}

function ImageCarousel({ images }) {
  const [idx, setIdx] = useState(0)
  const imgs = images.map(i => `${BACKEND}${i.imageUrl}`)
  return (
    <div className="carousel">
      <img src={imgs[idx]} alt="listing" />
      {imgs.length > 1 && (
        <>
          <button className="carousel-btn carousel-prev" onClick={e=>{e.stopPropagation();setIdx((idx-1+imgs.length)%imgs.length)}}>‹</button>
          <button className="carousel-btn carousel-next" onClick={e=>{e.stopPropagation();setIdx((idx+1)%imgs.length)}}>›</button>
          <div className="carousel-dots">
            {imgs.map((_,i)=><span key={i} className={`dot ${i===idx?'dot-active':''}`}/>)}
          </div>
        </>
      )}
    </div>
  )
}

function StarDisplay({ rating }) {
  return (
    <span className="stars">
      {[1,2,3,4,5].map(s => <span key={s} className={s <= Math.round(rating) ? 'star-filled' : 'star-empty'}>★</span>)}
    </span>
  )
}

function StarInput({ rating, onChange }) {
  return (
    <span className="stars star-input">
      {[1,2,3,4,5].map(s => (
        <span key={s} className={s <= rating ? 'star-filled' : 'star-empty'} onClick={()=>onChange(s)} style={{cursor:'pointer'}}>★</span>
      ))}
    </span>
  )
}
