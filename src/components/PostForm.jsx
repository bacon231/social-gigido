import { useState } from "react";
import Avatar from "./Avatar";
import { TOPICS } from "../data/topics";

function PostForm({ user, onAdd, onCancel }) {
  const [content, setContent] = useState("");
  const [topic, setTopic] = useState(TOPICS[0]);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");
  const valid = content.trim() && !sending;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
    setSending(true);
    setError("");
    try {
      await onAdd({ content: content.trim(), topic });
      setContent("");
    } catch (err) {
      setError(err.message);
    } finally {
      setSending(false);
    }
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="post-meta">
        <span className="who"><Avatar name={user.displayName} /><strong>{user.displayName}</strong></span>
        <select value={topic} onChange={e => setTopic(e.target.value)} aria-label="Chủ đề">
          {TOPICS.map(t => <option key={t}>{t}</option>)}
        </select>
      </div>
      <textarea value={content} onChange={e => setContent(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit(e); }}
        placeholder={`${user.displayName} ơi, bạn đang nghĩ gì? (Ctrl + Enter để đăng)`} maxLength={280} rows={3} autoFocus />
      {error && <p className="error" role="alert">⚠️ {error}</p>}
      <div className="post-actions">
        <span>{content.length}/280</span>
        <div className="btn-group">
          <button disabled={!valid}>{sending ? "Đang đăng..." : "Đăng bài"}</button>
          <button type="button" className="secondary" onClick={onCancel} disabled={sending}>Hủy</button>
        </div>
      </div>
    </form>
  );
}
export default PostForm;