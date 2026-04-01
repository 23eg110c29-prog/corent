import { NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import NotificationBell from './NotificationBell'

export default function Navbar() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const isAdmin = user?.role === 'ADMIN'

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <nav className="navbar">
      <div className="navbar-brand">
        <span className="logo-icon">🏠</span>
        <span className="logo-text">CoRent</span>
      </div>
      <div className="navbar-links">
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          Home
        </NavLink>
        <NavLink to="/vacancies" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🛏️ Rooms
        </NavLink>
        <NavLink to="/properties" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🏘️ Rentals
        </NavLink>
        <NavLink to="/matches" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          🤝 Matches
        </NavLink>
        <NavLink to="/requests" className={({isActive})=>isActive?'nav-link active':'nav-link'}>📬 Requests</NavLink>
        <NavLink to="/messages" className={({isActive})=>isActive?'nav-link active':'nav-link'}>💬 Chat</NavLink>
        <NavLink to="/payments" className={({isActive})=>isActive?'nav-link active':'nav-link'}>💳 Payments</NavLink>
        <NavLink to="/favorites" className={({ isActive }) => isActive ? 'nav-link active' : 'nav-link'}>
          ❤️ Saved
        </NavLink>
        <NavLink to="/profile" className={({isActive})=>isActive?'nav-link active':'nav-link'}>👤 Profile</NavLink>
        {isAdmin && (
          <NavLink to="/admin" className={({ isActive }) => isActive ? 'nav-link active nav-admin' : 'nav-link nav-admin'}>
            🛡️ Admin
          </NavLink>
        )}
      </div>
      <div className="navbar-user">
        <span className="user-greeting">Hi, {user?.name || 'User'}</span>
        <div className="nav-actions">
          <NotificationBell />
          <button className="btn-logout" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  )
}
