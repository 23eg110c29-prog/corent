import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { sendOtp, resetPassword } from '../api/api'

export default function ForgotPassword() {
  const [step, setStep] = useState(1) // 1=phone, 2=otp+newPassword
  const [phone, setPhone] = useState('')
  const [code, setCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  async function handleSendOtp(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await sendOtp(phone)
      setSuccess(res.message || 'OTP sent. Check your phone.')
      setStep(2)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  async function handleReset(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await resetPassword(phone, code, newPassword)
      setSuccess('Password reset! Redirecting to login...')
      setTimeout(() => navigate('/login'), 2000)
    } catch (err) {
      setError(err.message)
    } finally { setLoading(false) }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg">
        <div className="floating-shape shape-1"></div>
        <div className="floating-shape shape-2"></div>
        <div className="floating-shape shape-3"></div>
      </div>
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-logo">🔑</span>
          <h1>Reset Password</h1>
          <p>{step === 1 ? 'Enter your phone to get an OTP' : 'Enter OTP and new password'}</p>
        </div>

        {/* Step indicator */}
        <div className="otp-steps">
          <div className={`otp-step ${step >= 1 ? 'step-active' : ''}`}>
            <span className="step-num">1</span>
            <span>Phone</span>
          </div>
          <div className="step-line"></div>
          <div className={`otp-step ${step >= 2 ? 'step-active' : ''}`}>
            <span className="step-num">2</span>
            <span>Verify & Reset</span>
          </div>
        </div>

        {error && <div className="alert alert-error">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        {step === 1 ? (
          <form onSubmit={handleSendOtp} className="auth-form">
            <div className="form-group">
              <label htmlFor="phone">Phone Number</label>
              <input id="phone" type="tel" placeholder="Enter your registered phone" value={phone}
                onChange={(e) => setPhone(e.target.value)} required />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <span className="spinner"></span> : '📱 Send OTP'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleReset} className="auth-form">
            <div className="form-group">
              <label htmlFor="otp">Enter OTP</label>
              <div className="otp-input-group">
                {[0,1,2,3,4,5].map(i => (
                  <input
                    key={i}
                    className="otp-digit"
                    type="text"
                    maxLength="1"
                    value={code[i] || ''}
                    onChange={(e) => {
                      const val = e.target.value.replace(/\D/, '')
                      const newCode = code.split('')
                      newCode[i] = val
                      setCode(newCode.join(''))
                      if (val && e.target.nextElementSibling) e.target.nextElementSibling.focus()
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Backspace' && !code[i] && e.target.previousElementSibling)
                        e.target.previousElementSibling.focus()
                    }}
                  />
                ))}
              </div>
            </div>
            <div className="form-group">
              <label htmlFor="newPassword">New Password</label>
              <input id="newPassword" type="password" placeholder="Enter new password"
                value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={4} />
            </div>
            <button type="submit" className="btn btn-primary btn-full" disabled={loading}>
              {loading ? <span className="spinner"></span> : '🔒 Reset Password'}
            </button>
            <button type="button" className="btn btn-secondary btn-full" onClick={() => {setStep(1); setCode(''); setError('')}}>
              ← Resend OTP
            </button>
          </form>
        )}
        <div className="auth-footer">
          <p>Remember your password? <Link to="/login">Sign in</Link></p>
        </div>
      </div>
    </div>
  )
}
