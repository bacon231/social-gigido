import { useState } from "react";

function PostForm({ onAdd, onCancel }) {
  const [author, setAuthor] = useState("");
  const [content, setContent] = useState("");
  const valid = author.trim() && content.trim();

  function handleSubmit(e) {
    e.preventDefault();
    if (!valid) return;
    onAdd(author.trim(), content.trim());
    setContent("");
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <input value={author} onChange={e => setAuthor(e.target.value)} placeholder="Tên của bạn" autoFocus />
      <textarea value={content} onChange={e => setContent(e.target.value)} placeholder="Bạn đang nghĩ gì?" maxLength={280} rows={3} />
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