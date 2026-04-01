import { useState } from 'react'
import { confirmPayment } from '../api/api'
import { useAuth } from '../context/AuthContext'

export default function PaymentGatewayMock({ payment, onSuccess, onClose }) {
  const { token } = useAuth()
  const [provider, setProvider] = useState('RAZORPAY') // RAZORPAY, PHONEPE, CRED
  const [step, setStep] = useState('CHOICE') // CHOICE, PROCESSING, SUCCESS
  
  const providers = [
    { id: 'RAZORPAY', name: 'Razorpay', color: '#3395FF', icon: '💳' },
    { id: 'PHONEPE', name: 'PhonePe', color: '#6739B7', icon: '📱' },
    { id: 'CRED', name: 'CRED', color: '#111111', icon: '💎' }
  ]

  async function handlePay() {
    setStep('PROCESSING')
    
    // Simulate network delay
    setTimeout(async () => {
      try {
        await confirmPayment(token, payment.id, 'SUCCESS', provider)
        setStep('SUCCESS')
        setTimeout(() => {
          onSuccess('SUCCESS')
          onClose()
        }, 2000)
      } catch (err) {
        setStep('CHOICE')
        alert('Payment failed. Try again.')
      }
    }, 2500)
  }

  return (
    <div className="payment-overlay">
      <div className={`payment-modal provider-${provider.toLowerCase()}`}>
        <button className="close-btn" onClick={onClose}>&times;</button>
        
        {step === 'CHOICE' && (
          <div className="payment-choice">
            <div className="payment-header">
              <div className="amount-display">
                <span>Paying</span>
                <h2>₹{payment.amount}</h2>
              </div>
              <div className="payment-for">
                {payment.type} for Booking #{payment.listingId}
              </div>
            </div>

            <div className="provider-selector">
              <label>Select Payment Method</label>
              <div className="provider-grid">
                {providers.map(p => (
                  <div 
                    key={p.id} 
                    className={`provider-card ${provider === p.id ? 'active' : ''}`}
                    onClick={() => setProvider(p.id)}
                    style={{ '--brand-color': p.color }}
                  >
                    <span className="p-icon">{p.icon}</span>
                    <span className="p-name">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <button className="pay-now-btn" onClick={handlePay}>
              Pay via {providers.find(p => p.id === provider).name}
            </button>
            <p className="secure-text">🔒 Secured by CoRent Multi-Gateway</p>
          </div>
        )}

        {step === 'PROCESSING' && (
          <div className="payment-processing">
            <div className="spinner"></div>
            <h3>Processing Payment...</h3>
            <p>Please do not refresh or close this window</p>
            <div className={`provider-badge ${provider.toLowerCase()}`}>
              {provider} Secure
            </div>
          </div>
        )}

        {step === 'SUCCESS' && (
          <div className="payment-success">
            <div className="success-icon">✔️</div>
            <h3>Payment Successful!</h3>
            <p>Transaction ID: {payment.transactionId}</p>
            <div className="confetti"></div>
          </div>
        )}
      </div>
    </div>
  )
}
