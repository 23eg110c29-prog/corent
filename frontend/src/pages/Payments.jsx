import { useEffect, useState } from 'react'
import { getPaymentHistory } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function Payments() {
  const { token } = useAuth()
  const [history, setHistory] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadHistory()
  }, [])

  async function loadHistory() {
    try {
      const res = await getPaymentHistory(token)
      setHistory(res.data || [])
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  return (
    <div className="page-container anim-fade-in">
      <div className="page-header">
        <h1>Payment Ledger 💳</h1>
        <p className="subtitle">View and manage your transaction history</p>
      </div>

      <div className="ledger-container">
        {loading ? (
          <div className="loading">Loading transaction history...</div>
        ) : history.length === 0 ? (
          <div className="empty-state">
            <div className="empty-icon">💸</div>
            <p>No transactions found</p>
          </div>
        ) : (
          <div className="ledger-table-wrapper">
            <table className="ledger-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Type</th>
                  <th>Amount</th>
                  <th>Provider</th>
                  <th>Status</th>
                  <th>Transaction ID</th>
                </tr>
              </thead>
              <tbody>
                {history.map(p => (
                  <tr key={p.id}>
                    <td>{new Date(p.timestamp).toLocaleDateString()}</td>
                    <td><span className={`label type-${p.type?.toLowerCase()}`}>{p.type}</span></td>
                    <td className="amount">₹{p.amount}</td>
                    <td>{p.provider || 'N/A'}</td>
                    <td>
                      <span className={`status-badge stat-${p.status?.toLowerCase()}`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="txn-id">{p.transactionId}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
