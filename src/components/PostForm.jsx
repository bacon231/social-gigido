import { useState } from "react";
import Avatar from "./Avatar";

function PostForm({ user, onAdd, onCancel }) {
  const [content, setContent] = useState("");
  const valid = content.trim();

  function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
    onAdd(content.trim());
    setContent("");
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <div className="post-meta"><span className="who"><Avatar name={user.displayName} /><strong>{user.displayName}</strong></span></div>
      <textarea value={content} onChange={e => setContent(e.target.value)}
        onKeyDown={e => { if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) handleSubmit(e); }}
        placeholder={`${user.displayName} ơi, bạn đang nghĩ gì? (Ctrl + Enter để đăng)`} maxLength={280} rows={3} autoFocus />
      <div className="post-actions">
        <span>{content.length}/280</span>
        <div className="btn-group">
          <button disabled={!valid}>Đăng bài</button>
          <button type="button" className="secondary" onClick={onCancel}>Hủy</button>
        </div>
      </div>
    </form>
  );
}
export default PostForm;