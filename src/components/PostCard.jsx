import { useState } from "react";
import ReactionButton from "./ReactionButton";
import Comments from "./Comments";
import { REACTIONS } from "../data/reactions";


function PostCard({ post, onReact, onAddComment, onDeleteComment, onEdit, onDelete }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [showComments, setShowComments] = useState(false);
    const used = REACTIONS.filter(r => post.reactions[r.type] > 0);
    const total = used.reduce((sum, r) => sum + post.reactions[r.type], 0);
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
                    <div className="post-stats">
                        <span>{used.map(r => r.emoji).join("")} {total}</span>
                        <span>{post.comments.length} bình luận</span>
                    </div>
                    <div className="post-actions">
                        <ReactionButton current={post.myReaction} onSelect={type => onReact(post.id, type)} />
                        <button className="action" onClick={() => setShowComments(v => !v)} aria-expanded={showComments}>
                            💬 Bình luận
                        </button>
                        <div className="btn-group">
                            {post.isMine && (
                                <>
                                    <button className="secondary" onClick={startEdit}>Sửa</button>
                                    <button className="danger" onClick={() => window.confirm("Xóa bài viết này?") && onDelete(post.id)}>Xóa</button>
                                </>
                            )}
                        </div>
                    </div>
                    {showComments && (
                        <Comments
                            comments={post.comments}
                            onAdd={(author, text) => onAddComment(post.id, author, text)}
                            onDelete={commentId => onDeleteComment(post.id, commentId)}
                        />
                    )}
                </>
            )}
        </article>
    );
}
export default PostCard;