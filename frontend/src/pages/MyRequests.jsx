import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getSentInterests, getReceivedInterests, acceptInterest, rejectInterest, initiateCheckout } from '../api/api'
import PaymentGatewayMock from '../components/PaymentGatewayMock'

export default function MyRequests() {
  const { token } = useAuth()
  const [tab, setTab] = useState('received')
  const [sent, setSent] = useState([])
  const [received, setReceived] = useState([])
  const [loading, setLoading] = useState(true)
  const [showPayment, setShowPayment] = useState(false)
  const [activePayment, setActivePayment] = useState(null)

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    setLoading(true)
    try {
      const [sentRes, recvRes] = await Promise.all([
        getSentInterests(token),
        getReceivedInterests(token)
      ])
      setSent(sentRes.data || [])
      setReceived(recvRes.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function handleAccept(id) {
    await acceptInterest(token, id)
    loadAll()
  }

  async function handleReject(id) {
    await rejectInterest(token, id)
    loadAll()
  }

  async function startPayment(req) {
    // Initiate PENDING payment in DB
    try {
      const res = await initiateCheckout(token, {
        listingId: req.listingId,
        listingType: req.listingType.toUpperCase(),
        amount: 5000, // Mock security deposit
        type: 'DEPOSIT'
      })
      setActivePayment(res.data)
      setShowPayment(true)
    } catch (err) { alert('Checkout failed') }
  }

  const statusColors = {
    PENDING: 'status-pending',
    ACCEPTED: 'status-accepted',
    REJECTED: 'status-rejected'
  }

  const statusIcons = {
    PENDING: '⏳',
    ACCEPTED: '✅',
    REJECTED: '❌'
  }

  const list = tab === 'received' ? received : sent

  return (
    <div className="page-container">
      <div className="page-header">
        <h1>🤝 My <span className="gradient-text">Requests</span></h1>
        <p className="subtitle">Interest requests sent and received</p>
      </div>

      <div className="tab-bar">
        <button className={`tab ${tab === 'received' ? 'tab-active' : ''}`} onClick={() => setTab('received')}>
          📥 Received ({received.length})
        </button>
        <button className={`tab ${tab === 'sent' ? 'tab-active' : ''}`} onClick={() => setTab('sent')}>
          📤 Sent ({sent.length})
        </button>
      </div>

      {loading ? (
        <div className="loading-container"><div className="spinner-large"></div><p>Loading...</p></div>
      ) : list.length === 0 ? (
        <div className="empty-state">
          <span className="empty-icon">📬</span>
          <h2>No {tab} requests yet</h2>
          <p>{tab === 'received' ? 'When someone is interested in your listing, it appears here' : 'Send interest on listings to see your requests here'}</p>
        </div>
      ) : (
        <div className="request-list">
          {list.map((r, i) => (
            <div key={r.id} className="request-card" style={{ animationDelay: `${i * 0.06}s` }}>
              <div className="request-card-header">
                <div className="request-avatar">
                  {(tab === 'received' ? r.sender?.name : r.receiver?.name || '?')[0]?.toUpperCase()}
                </div>
                <div className="request-info">
                  <h3>{tab === 'received' ? r.sender?.name : r.receiver?.name || 'User'}</h3>
                  <p className="request-phone">📱 {tab === 'received' ? r.sender?.phone : r.receiver?.phone}</p>
                </div>
                <span className={`status-badge ${statusColors[r.status]}`}>
                  {statusIcons[r.status]} {r.status}
                </span>
              </div>

              <div className="request-listing">
                <span className="request-listing-type">
                  {r.listingType === 'match' ? '🤝' : r.listingType === 'vacancy' ? '🛏️' : '🏠'}
                </span>
                <span>
                  {r.listingType === 'match' ? 'Roommate chat request' : (r.listingTitle || 'Listing')}
                </span>
              </div>

              {r.message && <p className="request-message">💬 "{r.message}"</p>}

              <div className="request-footer">
                <span className="request-date">📅 {new Date(r.createdAt).toLocaleDateString()}</span>
                {tab === 'received' && r.status === 'PENDING' && (
                  <div className="request-actions">
                    <button className="btn btn-accept btn-sm" onClick={() => handleAccept(r.id)}>✅ Accept</button>
                    <button className="btn btn-reject btn-sm" onClick={() => handleReject(r.id)}>❌ Reject</button>
                  </div>
                )}
                {r.status === 'ACCEPTED' && r.listingType === 'match' && (
                  <div className="request-actions">
                    {tab === 'sent' && r.receiver?.id && (
                      <Link to={`/messages?userId=${r.receiver.id}`} className="btn btn-primary btn-sm">💬 Open chat</Link>
                    )}
                    {tab === 'received' && r.sender?.id && (
                      <Link to={`/messages?userId=${r.sender.id}`} className="btn btn-primary btn-sm">💬 Open chat</Link>
                    )}
                  </div>
                )}
                {r.status === 'ACCEPTED' && tab === 'sent' && r.listingType !== 'match' && (
                  <div className="request-actions">
                    <button className="btn btn-primary btn-sm" onClick={() => startPayment(r)}>💰 Pay Deposit</button>
                    {r.receiver?.phone && <a href={`tel:${r.receiver.phone}`} className="btn btn-secondary btn-sm">📞 Call</a>}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {showPayment && activePayment && (
        <PaymentGatewayMock 
          payment={activePayment} 
          onSuccess={() => loadAll()} 
          onClose={() => setShowPayment(false)} 
        />
      )}
    </div>
  )
}
