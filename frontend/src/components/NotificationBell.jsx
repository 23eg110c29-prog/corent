import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getNotifications, getUnreadNotificationCount, markNotificationAsRead, markAllNotificationsAsRead } from '../api/api'
import SockJS from 'sockjs-client'
import Stomp from 'stompjs'

export default function NotificationBell() {
  const { user, token } = useAuth()
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [showDropdown, setShowDropdown] = useState(false)
  const dropdownRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (token && user) {
      loadNotifications()
      connectWebSocket()
    }
  }, [token, user])

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setShowDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  async function loadNotifications() {
    try {
      const resCount = await getUnreadNotificationCount(token)
      setUnreadCount(resCount.data || 0)
      
      const resList = await getNotifications(token)
      setNotifications(resList.data || [])
    } catch (err) { console.error(err) }
  }

  function connectWebSocket() {
    if (!token || !user?.phone) return
    try {
      const socket = new SockJS('http://localhost:8080/ws')
      const client = Stomp.over(socket)
      client.debug = null
      client.connect(
        { Authorization: `Bearer ${token}` },
        () => {
          client.subscribe(`/user/${user.phone}/queue/notifications`, (msg) => {
            const data = JSON.parse(msg.body)
            setNotifications(prev => [data, ...prev])
            setUnreadCount(c => c + 1)
          })
        },
        (err) => console.error('Notification WebSocket:', err)
      )
    } catch (e) {
      console.error('Notification WebSocket setup:', e)
    }
  }

  async function handleMarkRead(n) {
    if (!n.isRead) {
      await markNotificationAsRead(token, n.id)
      setUnreadCount(c => Math.max(0, c - 1))
      setNotifications(prev => prev.map(item => item.id === n.id ? { ...item, isRead: true } : item))
    }
    if (n.link) {
      navigate(n.link)
      setShowDropdown(false)
    }
  }

  async function handleMarkAllRead() {
    await markAllNotificationsAsRead(token)
    setUnreadCount(0)
    setNotifications(prev => prev.map(item => ({ ...item, isRead: true })))
  }

  return (
    <div className="notification-wrapper" ref={dropdownRef}>
      <button className="nav-icon-btn" onClick={() => setShowDropdown(!showDropdown)}>
        <span className="icon">🔔</span>
        {unreadCount > 0 && <span className="notification-badge">{unreadCount}</span>}
      </button>

      {showDropdown && (
        <div className="notification-dropdown">
          <div className="dropdown-header">
            <h3>Notifications</h3>
            {unreadCount > 0 && <button onClick={handleMarkAllRead}>Mark all as read</button>}
          </div>
          <div className="dropdown-body">
            {notifications.length === 0 ? (
              <div className="empty-notifications">No notifications yet</div>
            ) : (
              notifications.map(n => (
                <div 
                  key={n.id} 
                  className={`notification-item ${n.isRead ? 'read' : 'unread'} type-${n.type?.toLowerCase()}`}
                  onClick={() => handleMarkRead(n)}
                >
                  <div className="noti-icon">
                    {n.type === 'SUCCESS' ? '✅' : n.type === 'WARNING' ? '⚠️' : n.type === 'MESSAGE' ? '💬' : 'ℹ️'}
                  </div>
                  <div className="noti-content">
                    <div className="noti-title">{n.title}</div>
                    <div className="noti-msg">{n.message}</div>
                    <div className="noti-time">{new Date(n.timestamp).toLocaleString()}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
