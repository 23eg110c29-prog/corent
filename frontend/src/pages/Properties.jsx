import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { searchProperties, toggleFavorite, getMyFavorites, getListingReviews, postReview, getImages, sendInterest } from '../api/api'

const BACKEND = 'http://localhost:8080'

export default function Properties() {
  const { token } = useAuth()
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)
  const [favSet, setFavSet] = useState(new Set())
  const [reviewData, setReviewData] = useState({})
  const [imageData, setImageData] = useState({})
  const [expandedReview, setExpandedReview] = useState(null)
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' })
  const [interestSent, setInterestSent] = useState(new Set())
  const [filters, setFilters] = useState({
    city: '', location: '', minRent: '', maxRent: '', bhkType: '', propertyType: '', furnished: ''
  })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [propRes, favRes] = await Promise.all([
        searchProperties(token, filters),
        getMyFavorites(token)
      ])
      const props = propRes.data || []
      setProperties(props)

      const favs = favRes.data || []
      setFavSet(new Set(favs.filter(f => f.listingType === 'property').map(f => f.listingId)))

      const imgMap = {}; const revMap = {}
      await Promise.all(props.map(async p => {
        try {
          const [imgRes, revRes] = await Promise.all([
            getImages(token, 'property', p.id),
            getListingReviews(token, 'property', p.id)
          ])
          imgMap[p.id] = imgRes.data || []
          revMap[p.id] = revRes.data || {}
        } catch(e) {}
      }))
      setImageData(imgMap)
      setReviewData(revMap)
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function handleFav(id) {
    await toggleFavorite(token, 'property', id)
    setFavSet(prev => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  async function submitReview(propId) {
    await postReview(token, { listingType: 'property', listingId: propId, ...reviewForm })
    setReviewForm({ rating: 5, comment: '' })
    const revRes = await getListingReviews(token, 'property', propId)
    setReviewData(prev => ({ ...prev, [propId]: revRes.data || {} }))
  }

  function handleFilter(e) { setFilters({ ...filters, [e.target.name]: e.target.value }) }
  function handleSearch(e) { e.preventDefault(); loadAll() }

  return (
    <div className="page-container">
      <div className="page-header-row">
        <div>
          <h1>🏘️ Rental <span className="gradient-text">Properties</span></h1>
          <p className="subtitle">Find houses and apartments for rent</p>
        </div>
        <Link to="/post-property" className="btn btn-primary">+ List Property</Link>
      </div>

      <form className="filter-bar" onSubmit={handleSearch}>
        <input name="city" placeholder="🏙️ City..." value={filters.city} onChange={handleFilter} />
        <input name="location" placeholder="📍 Area..." value={filters.location} onChange={handleFilter} />
        <input name="minRent" type="number" placeholder="₹ Min" value={filters.minRent} onChange={handleFilter} />
        <input name="maxRent" type="number" placeholder="₹ Max" value={filters.maxRent} onChange={handleFilter} />
        <select name="bhkType" value={filters.bhkType} onChange={handleFilter}>
          <option value="">All BHK</option>
          <option value="1RK">1 RK</option><option value="1BHK">1 BHK</option>
          <option value="2BHK">2 BHK</option><option value="3BHK">3 BHK</option><option value="4BHK+">4 BHK+</option>
        </select>
        <select name="propertyType" value={filters.propertyType} onChange={handleFilter}>
          <option value="">All Types</option>
          <option value="apartment">Apartment</option><option value="house">House</option>
          <option value="villa">Villa</option><option value="pg">PG</option>
        </select>
        <button type="submit" className="btn btn-secondary">🔍 Search</button>
      </form>

      {loading ? (
        <div className="loading-container"><div className="spinner-large"></div><p>Loading...</p></div>
      ) : properties.length === 0 ? (
        <div className="empty-state"><span className="empty-icon">🏘️</span><h2>No properties found</h2>
          <p>Try different filters or list a property</p></div>
      ) : (
        <div className="listing-grid">
          {properties.map((p, i) => {
            const images = imageData[p.id] || []
            const rev = reviewData[p.id] || {}
            const avgRating = rev.averageRating || 0
            const totalReviews = rev.totalReviews || 0
            const reviews = rev.reviews || []
            return (
              <div key={p.id} className="listing-card" style={{ animationDelay: `${i * 0.08}s` }}>
                <div className="listing-image">
                  {images.length > 0 ? (
                    <ImageCarousel images={images} />
                  ) : p.imageUrl ? (
                    <img src={`${BACKEND}${p.imageUrl}`} alt={p.title} />
                  ) : (
                    <div className="listing-image-placeholder">🏠</div>
                  )}
                  {p.bhkType && <div className="listing-badge">{p.bhkType}</div>}
                  <button className={`fav-heart ${favSet.has(p.id)?'fav-active':''}`} onClick={()=>handleFav(p.id)}>
                    {favSet.has(p.id) ? '❤️' : '🤍'}
                  </button>
                </div>
                <div className="listing-body">
                  <div className="listing-title-row">
                    <h3>{p.title}</h3>
                    {p.verified && <span className="verified-tag">✅ Verified</span>}
                  </div>
                  {avgRating > 0 && (
                    <div className="rating-display">
                      <StarDisplay rating={avgRating} /> <span className="rating-text">{avgRating} ({totalReviews})</span>
                    </div>
                  )}
                  <div className="listing-meta">
                    {p.location && <span className="meta-item">📍 {p.location}{p.city?`, ${p.city}`:''}</span>}
                    {p.propertyType && <span className="meta-item capitalize">🏠 {p.propertyType}</span>}
                    {p.area && <span className="meta-item">📐 {p.area} sq.ft</span>}
                    {p.furnished && <span className="meta-item capitalize">🪑 {p.furnished}</span>}
                  </div>
                  {p.description && <p className="listing-desc">{p.description.slice(0,120)}...</p>}
                  {p.amenities && (
                    <div className="listing-tags">
                      {p.amenities.split(',').map((a,j)=><span key={j} className="tag capitalize">{a.trim()}</span>)}
                    </div>
                  )}
                  <div className="listing-footer">
                    <div>
                      <span className="listing-price">₹{p.rent?.toLocaleString()||'—'}<small>/mo</small></span>
                      {p.deposit && <span className="listing-deposit">Deposit: ₹{p.deposit.toLocaleString()}</span>}
                    </div>
                    <div className="listing-actions">
                      <button className="btn btn-secondary btn-sm" onClick={()=>setExpandedReview(expandedReview===p.id?null:p.id)}>
                        ⭐ Reviews
                      </button>
                      <button
                        className={`btn btn-sm ${interestSent.has(p.id) ? 'btn-sent' : 'btn-interest'}`}
                        disabled={interestSent.has(p.id)}
                        onClick={async () => {
                          try {
                            await sendInterest(token, 'property', p.id, 'I\'m interested in this property!')
                            setInterestSent(prev => new Set([...prev, p.id]))
                          } catch(e) { setInterestSent(prev => new Set([...prev, p.id])) }
                        }}
                      >
                        {interestSent.has(p.id) ? '✅ Sent' : '🤝 Interested'}
                      </button>
                      {p.contactPhone && <a href={`tel:${p.contactPhone}`} className="btn btn-secondary btn-sm">📞</a>}
                    </div>
                  </div>
                  {expandedReview === p.id && (
                    <div className="review-section">
                      <div className="review-form-inline">
                        <StarInput rating={reviewForm.rating} onChange={r=>setReviewForm({...reviewForm,rating:r})} />
                        <input placeholder="Write a review..." value={reviewForm.comment}
                          onChange={e=>setReviewForm({...reviewForm,comment:e.target.value})} className="review-input" />
                        <button className="btn btn-primary btn-sm" onClick={()=>submitReview(p.id)}>Post</button>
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
  return <span className="stars">{[1,2,3,4,5].map(s=><span key={s} className={s<=Math.round(rating)?'star-filled':'star-empty'}>★</span>)}</span>
}

function StarInput({ rating, onChange }) {
  return <span className="stars star-input">{[1,2,3,4,5].map(s=>(
    <span key={s} className={s<=rating?'star-filled':'star-empty'} onClick={()=>onChange(s)} style={{cursor:'pointer'}}>★</span>
  ))}</span>
}
