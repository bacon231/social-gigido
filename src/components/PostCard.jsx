import { useState } from "react";

function PostCard({ post, onLike, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    console.log("Render PostCard:", post.id);

    function startEdit() {
        setDraft(post.content);
        setEditing(true);
    }
    function save() {
        if (!draft.trim()) return;
        onEdit(post.id, draft.trim());
        setEditing(false);
    }

    return (
        <article className="post-card">
            <div className="post-meta"><strong>{post.author}</strong><span>{post.time}</span></div>
            {editing ? (
                <>
                    <textarea value={draft} onChange={e => setDraft(e.target.value)} maxLength={280} rows={3} autoFocus />
                    <div className="btn-group">
                        <button onClick={save} disabled={!draft.trim()}>Lưu</button>
                        <button className="secondary" onClick={() => setEditing(false)}>Hủy</button>
                    </div>
                </>
            ) : (
                <>
                    <p className="post-content">{post.content}</p>
                    <div className="post-actions">
                        <span>{post.likes} lượt thích</span>
                        <div className="btn-group">
                            <button onClick={() => onLike(post.id)}>{post.liked ? "♥ Bỏ thích" : "♡ Thích"}</button>
                            <button className="secondary" onClick={startEdit}>Sửa</button>
                            <button className="danger" onClick={() => window.confirm("Xóa bài viết này?") && onDelete(post.id)}>Xóa</button>
                        </div>
                    </div>
                </>
            )}
        </article>
    );
}
export default PostCard;