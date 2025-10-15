import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { listMessages, updateUsername } from '../services/api'

type Message = {
  id: string
  content: string
  author: { id: string; username: string }
  createdAt: string
  likes: number
  dislikes: number
}

type LocalUser = { id: string; username: string }

function getLocalUser(): LocalUser | null {
  try {
    const cached = localStorage.getItem('mt_user')
    return cached ? JSON.parse(cached) as LocalUser : null
  } catch {
    return null
  }
}

function updateLocalUser(user: LocalUser) {
  try {
    localStorage.setItem('mt_user', JSON.stringify(user))
  } catch {
    // ignore storage errors
  }
}

function clearLocalUser() {
  try {
    localStorage.removeItem('mt_user')
  } catch {
    // ignore storage errors
  }
}

export default function ProfilePage() {
  const navigate = useNavigate()
  const [user, setUser] = useState<LocalUser | null>(null)
  const [userMessages, setUserMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [editingUsername, setEditingUsername] = useState(false)
  const [newUsername, setNewUsername] = useState('')
  const [saveStatus, setSaveStatus] = useState<string | null>(null)

  useEffect(() => {
    const localUser = getLocalUser()
    setUser(localUser)
    setNewUsername(localUser?.username || '')

    // Load user's messages
    if (localUser) {
      loadUserMessages(localUser.id)
    } else {
      setLoading(false)
    }
  }, [])

  async function loadUserMessages(userId: string) {
    try {
      const allMessages = await listMessages()
      const filtered = allMessages.filter((m: Message) => m.author.id === userId)
      setUserMessages(filtered)
    } catch (error) {
      console.error('Failed to load messages:', error)
    } finally {
      setLoading(false)
    }
  }

  function getInitials(username: string) {
    return username.substring(0, 2).toUpperCase()
  }

  async function handleUsernameUpdate() {
    if (!user || !newUsername.trim() || newUsername === user.username) {
      setEditingUsername(false)
      return
    }

    setSaveStatus('Saving...')
    try {
      // Update in backend
      await updateUsername(user.id, newUsername.trim())
      
      // Update in local storage
      const updatedUser = { ...user, username: newUsername.trim() }
      updateLocalUser(updatedUser)
      setUser(updatedUser)
      
      // Dispatch custom event to notify other components
      window.dispatchEvent(new CustomEvent('usernameUpdated'))
      setEditingUsername(false)
      setSaveStatus('Username updated!')
      
      // Reload messages to show updated username
      await loadUserMessages(user.id)
      
      setTimeout(() => setSaveStatus(null), 2000)
    } catch (error) {
      console.error('Failed to update username:', error)
      setSaveStatus('Failed to update username')
      setTimeout(() => setSaveStatus(null), 3000)
    }
  }

  function handleLogout() {
    clearLocalUser()
    window.dispatchEvent(new CustomEvent('userLoggedOut'))
    navigate('/')
  }

  if (loading) return <p>Loading...</p>

  if (!user) {
    return (
      <div className="card">
        <h2>No Profile Found</h2>
        <p className="muted">Please post a message first to create your profile.</p>
      </div>
    )
  }

  return (
    <div className="grid">
      {/* Profile Card */}
      <div className="card">
        <div className="post-header">
          <div className="avatar" style={{ width: '60px', height: '60px', fontSize: '20px' }}>
            {getInitials(user.username)}
          </div>
          <div style={{ flex: 1 }}>
            {editingUsername ? (
              <div className="grid" style={{ gap: '8px' }}>
                <input
                  type="text"
                  value={newUsername}
                  onChange={(e) => setNewUsername(e.target.value)}
                  className="username-input"
                  placeholder="Enter username"
                  maxLength={30}
                  autoFocus
                />
                <div className="row">
                  <button className="btn" onClick={handleUsernameUpdate}>Save</button>
                  <button 
                    className="btn" 
                    style={{ background: 'transparent', color: 'var(--muted)' }}
                    onClick={() => {
                      setEditingUsername(false)
                      setNewUsername(user.username)
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div>
                <h2 style={{ margin: 0, marginBottom: '8px' }}>{user.username}</h2>
                <button 
                  className="btn" 
                  style={{ background: 'transparent', color: 'var(--primary)', padding: '4px 8px', fontSize: '14px' }}
                  onClick={() => setEditingUsername(true)}
                >
                  Edit Username
                </button>
              </div>
            )}
          </div>
        </div>
        {saveStatus && <p className="muted" style={{ marginTop: '12px' }}>{saveStatus}</p>}
        
        {/* Logout Button */}
        <div style={{ marginTop: '16px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
          <button 
            className="btn logout-btn" 
            onClick={handleLogout}
            style={{ fontSize: '14px', padding: '8px 16px' }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* User Stats */}
      <div className="card">
        <h3 style={{ margin: 0, marginBottom: '12px' }}>Your Activity</h3>
        <div className="row">
          <div className="stat-item">
            <span style={{ fontSize: '18px', fontWeight: '600' }}>{userMessages.length}</span>
            <span className="muted">Posts</span>
          </div>
          <div className="stat-item">
            <span style={{ fontSize: '18px', fontWeight: '600' }}>
              {userMessages.reduce((sum, m) => sum + m.likes, 0)}
            </span>
            <span className="muted">Total Likes</span>
          </div>
          <div className="stat-item">
            <span style={{ fontSize: '18px', fontWeight: '600' }}>
              {userMessages.reduce((sum, m) => sum + m.dislikes, 0)}
            </span>
            <span className="muted">Total Dislikes</span>
          </div>
        </div>
      </div>

      {/* User Messages */}
      <div className="card">
        <h3 style={{ margin: 0, marginBottom: '16px' }}>Your Posts</h3>
        {userMessages.length === 0 ? (
          <p className="muted">You haven't posted anything yet.</p>
        ) : (
          <div className="grid">
            {userMessages.map((m) => (
              <div key={m.id} className="user-message-item">
                <div className="post-content" style={{ marginBottom: '8px' }}>
                  {m.content}
                </div>
                <div className="row">
                  <span className="timestamp">{new Date(m.createdAt).toLocaleString()}</span>
                  <div style={{ marginLeft: 'auto' }} className="row">
                    <span className="muted">👍 {m.likes}</span>
                    <span className="muted">👎 {m.dislikes}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}