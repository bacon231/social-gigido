import { useState } from "react";
import ReactionButton from "./ReactionButton";
import Comments from "./Comments";
import Avatar from "./Avatar";
import { REACTIONS, countReactions } from "../data/reactions";

function PostCard({ post, user, onReact, onEdit, onDelete, onAddComment, onDeleteComment }) {
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState("");
    const [showComments, setShowComments] = useState(false);
    const counts = countReactions(post);
    const used = REACTIONS.filter(r => counts[r.type] > 0);
    const total = used.reduce((sum, r) => sum + counts[r.type], 0);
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
            <div className="post-meta">
                <span className="who"><Avatar name={post.author} /><strong>{post.author}</strong></span>
                <span>{post.time}{post.edited && " · đã chỉnh sửa"}</span>
            </div>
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
                        <ReactionButton current={post.userReactions[user.username]} onSelect={type => onReact(post.id, type)} />
                        <button className="action" onClick={() => setShowComments(v => !v)} aria-expanded={showComments}>💬 Bình luận</button>
                        {post.isMine && (
                            <div className="btn-group">
                                <button className="secondary" onClick={startEdit}>Sửa</button>
                                <button className="danger" onClick={() => window.confirm("Xóa bài viết này?") && onDelete(post.id)}>Xóa</button>
                            </div>
                        )}
                    </div>
                    {showComments && (
                        <Comments comments={post.comments} user={user} isPostOwner={post.isMine}
                            onAdd={text => onAddComment(post.id, text)} onDelete={cid => onDeleteComment(post.id, cid)} />
                    )}
                </>
            )}
        </article>
    );
}
export default PostCard;