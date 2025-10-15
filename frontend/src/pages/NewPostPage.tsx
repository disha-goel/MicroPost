import { useState } from 'react'
import { createMessage } from '../services/api'

export default function NewPostPage() {
  const [content, setContent] = useState('')
  const [status, setStatus] = useState<string | null>(null)

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    setStatus(null)
    try {
      await createMessage({ content })
      setContent('')
      setStatus('Posted!')
    } catch {
      setStatus('Failed to post')
    }
  }

  return (
    <div className="card">
      <form onSubmit={onSubmit} className="grid">
        <textarea
          className="textarea"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Share what's on your mind..."
          maxLength={280}
          rows={4}
          required
        />
        <div className="row">
          <span className="muted">{content.length} characters left</span>
          <span className="spacer" />
          <button className="btn" type="submit" disabled={!content.trim()}>Post</button>
        </div>
        {status && <p className="muted">{status}</p>}
      </form>
    </div>
  )
}
