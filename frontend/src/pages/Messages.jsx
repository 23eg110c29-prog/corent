import { useState, useEffect, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { getChatContacts, getChatHistory } from '../api/api'
import SockJS from 'sockjs-client'
import Stomp from 'stompjs'

export default function Messages() {
  const { user, token } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()
  const [contacts, setContacts] = useState([])
  const [activeContact, setActiveContact] = useState(null)
  const [messages, setMessages] = useState([])
  const [newMessage, setNewMessage] = useState('')
  const [loading, setLoading] = useState(true)
  const stompClient = useRef(null)
  const scrollRef = useRef(null)

  useEffect(() => {
    loadContacts()
    if (token && user?.phone) {
      connectWebSocket()
    }
    return () => { if (stompClient.current) stompClient.current.disconnect() }
  }, [token, user?.phone])

  // Open thread from /messages?userId= only if they're an allowed contact (e.g. after accepted request)
  useEffect(() => {
    if (loading || !user?.id) return
    const raw = searchParams.get('userId')
    if (!raw) return
    const id = Number(raw)
    if (!Number.isFinite(id) || id === user.id) {
      setSearchParams({}, { replace: true })
      return
    }
    const existing = contacts.find(c => c.id === id)
    if (existing) {
      setActiveContact(existing)
    }
    setSearchParams({}, { replace: true })
  }, [loading, searchParams, user?.id, contacts, setSearchParams])

  useEffect(() => {
    if (activeContact) loadHistory(activeContact.id)
  }, [activeContact])

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight
  }, [messages])

  async function loadContacts() {
    try {
      const res = await getChatContacts(token)
      setContacts(res.data || [])
    } catch (err) { console.error(err) }
    finally { setLoading(false) }
  }

  async function loadHistory(otherId) {
    try {
      const res = await getChatHistory(token, otherId)
      setMessages(res.data || [])
    } catch (err) { console.error(err) }
  }

  function connectWebSocket() {
    if (!token || !user?.phone) return
    const socket = new SockJS('http://localhost:8080/ws')
    const client = Stomp.over(socket)
    client.debug = null // Disable console spam
    client.connect({ Authorization: `Bearer ${token}` }, () => {
      stompClient.current = client
      client.subscribe(`/user/${user.phone}/queue/messages`, (msg) => {
        const data = JSON.parse(msg.body)
        setMessages(prev => [...prev, data])
        // If not from current active contact, maybe show a badge in contacts list
        loadContacts() 
      })
    }, (err) => {
      console.error('WS Error:', err)
      // Only retry with fresh check
      setTimeout(() => connectWebSocket(), 5000)
    })
  }

  function handleSend(e) {
    e.preventDefault()
    if (!newMessage.trim() || !activeContact || !stompClient.current) return

    const payload = {
      senderId: user.id,
      receiverId: activeContact.id,
      content: newMessage.trim()
    }

    stompClient.current.send('/app/chat.send', {}, JSON.stringify(payload))
    setNewMessage('')
  }

  return (
    <div className="messages-layout">
      {/* SIDEBAR */}
      <div className="chat-sidebar">
        <div className="sidebar-header">
          <h2>💬 Messages</h2>
        </div>
        <div className="contact-list">
          {loading ? (
            <div className="p-4 text-center">Loading...</div>
          ) : contacts.length === 0 ? (
            <div className="empty-contacts">No conversations yet</div>
          ) : (
            contacts.map(c => (
              <div 
                key={c.id} 
                className={`contact-item ${activeContact?.id === c.id ? 'active' : ''}`}
                onClick={() => setActiveContact(c)}
              >
                <div className="contact-avatar">{c.name[0].toUpperCase()}</div>
                <div className="contact-info">
                  <div className="contact-name">{c.name}</div>
                  <div className="contact-status">Online</div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* CHAT WINDOW */}
      <div className="chat-window">
        {activeContact ? (
          <>
            <div className="chat-header">
              <div className="contact-avatar small">{activeContact.name[0].toUpperCase()}</div>
              <div>
                <h3>{activeContact.name}</h3>
                <span className="status-online">● Online</span>
              </div>
            </div>

            <div className="chat-messages" ref={scrollRef}>
              {messages.map((m, i) => (
                <div key={i} className={`message-bubble ${m.sender?.id === user.id ? 'sent' : 'received'}`}>
                  <div className="bubble-content">{m.content}</div>
                  <div className="bubble-time">
                    {new Date(m.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </div>
                </div>
              ))}
            </div>

            <form className="chat-input-area" onSubmit={handleSend}>
              <input 
                type="text" 
                placeholder="Type a message..." 
                value={newMessage}
                onChange={(e) => setNewMessage(e.target.value)}
              />
              <button type="submit" className="btn btn-primary">Send</button>
            </form>
          </>
        ) : (
          <div className="chat-placeholder">
            <div className="placeholder-icon">💬</div>
            <h2>Your Conversations</h2>
            <p>Select a contact to start chatting</p>
          </div>
        )}
      </div>
    </div>
  )
}
