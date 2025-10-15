import { useEffect, useState } from 'react'
import { listMessages, likeMessage, dislikeMessage, clearReaction, createMessage } from '../services/api'

type Message = {
  id: string
  content: string
  author: { id: string; username: string }
  createdAt: string
  likes: number
  dislikes: number
}

type UserReaction = 'like' | 'dislike' | null

export default function HomePage() {
  const [messages, setMessages] = useState<Message[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [userReactions, setUserReactions] = useState<Record<string, UserReaction>>({})
  const [content, setContent] = useState('')
  const [postStatus, setPostStatus] = useState<string | null>(null)

  useEffect(() => {
    loadMessages()
    
    // Listen for focus events to refresh messages when returning to tab/page
    const handleFocus = () => loadMessages()
    window.addEventListener('focus', handleFocus)
    
    // Listen for storage changes to detect username updates
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'mt_user') {
        loadMessages()
      }
    }
    window.addEventListener('storage', handleStorageChange)
    
    // Listen for custom username update events
    const handleUsernameUpdate = () => loadMessages()
    window.addEventListener('usernameUpdated', handleUsernameUpdate)
    
    // Listen for logout events
    const handleLogout = () => loadMessages()
    window.addEventListener('userLoggedOut', handleLogout)
    
    return () => {
      window.removeEventListener('focus', handleFocus)
      window.removeEventListener('storage', handleStorageChange)
      window.removeEventListener('usernameUpdated', handleUsernameUpdate)
      window.removeEventListener('userLoggedOut', handleLogout)
    }
  }, [])

  async function loadMessages() {
    try {
      setLoading(true)
      const data = await listMessages()
      setMessages(data)
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'Failed to load messages'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }

  function getInitials(username: string) {
    return username.substring(0, 2).toUpperCase()
  }

  async function handleReaction(messageId: string, type: 'like' | 'dislike') {
    const currentReaction = userReactions[messageId]
    
    try {
      if (currentReaction === type) {
        // Toggle off - clear reaction
        await clearReaction(messageId)
        setUserReactions(prev => ({ ...prev, [messageId]: null }))
        
        // Update counts optimistically
        setMessages(prev => prev.map(m => {
          if (m.id === messageId) {
            return type === 'like' 
              ? { ...m, likes: Math.max(0, m.likes - 1) }
              : { ...m, dislikes: Math.max(0, m.dislikes - 1) }
          }
          return m
        }))
      } else {
        // Switch reaction or add new one
        if (type === 'like') {
          await likeMessage(messageId)
        } else {
          await dislikeMessage(messageId)
        }
        
        setUserReactions(prev => ({ ...prev, [messageId]: type }))
        
        // Update counts optimistically
        setMessages(prev => prev.map(m => {
          if (m.id === messageId) {
            let newLikes = m.likes
            let newDislikes = m.dislikes
            
            if (currentReaction === 'like') {
              newLikes = Math.max(0, newLikes - 1)
            } else if (currentReaction === 'dislike') {
              newDislikes = Math.max(0, newDislikes - 1)
            }
            
            if (type === 'like') {
              newLikes += 1
            } else {
              newDislikes += 1
            }
            
            return { ...m, likes: newLikes, dislikes: newDislikes }
          }
          return m
        }))
      }
    } catch (error) {
      console.error('Reaction failed:', error)
      // Could show a toast here
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    setPostStatus(null)
    try {
      await createMessage({ content })
      setContent('')
      setPostStatus('Posted!')
      // Refresh messages to show the new post
      await loadMessages()
      // Clear status after a moment
      setTimeout(() => setPostStatus(null), 2000)
    } catch {
      setPostStatus('Failed to post')
    }
  }

  if (loading) return <p>Loading…</p>
  if (error) return <p style={{ color: 'red' }}>{error}</p>

  return (
    <div className="grid">
      {/* Post Box */}
      <div className="card">
        <form onSubmit={handleSubmit}>
          <textarea
            className="textarea"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="Share what's on your mind..."
            maxLength={280}
            required
          />
          <div className="row" style={{ marginTop: '12px' }}>
            <span className="muted">{280 - content.length} characters left</span>
            <div style={{ marginLeft: 'auto' }}>
              <button className="btn" type="submit" disabled={!content.trim()}>Post</button>
            </div>
          </div>
          {postStatus && <p className="muted" style={{ marginTop: '8px', marginBottom: 0 }}>{postStatus}</p>}
        </form>
      </div>

      {/* Messages */}
      {messages.map((m) => (
        <div key={m.id} className="card">
          <div className="post-header">
            <div className="avatar">
              {getInitials(m.author.username)}
            </div>
            <div className="post-meta">
              <span className="username">{m.author.username}</span>
              <span>•</span>
              <span className="timestamp">{new Date(m.createdAt).toLocaleString()}</span>
            </div>
          </div>
          <div className="post-content">{m.content}</div>
          <div className="post-actions">
            <button 
              className={`reaction-btn ${userReactions[m.id] === 'like' ? 'active' : ''}`}
              onClick={() => handleReaction(m.id, 'like')}
            >
              👍 {m.likes}
            </button>
            <button 
              className={`reaction-btn ${userReactions[m.id] === 'dislike' ? 'active dislike' : ''}`}
              onClick={() => handleReaction(m.id, 'dislike')}
            >
              👎 {m.dislikes}
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
