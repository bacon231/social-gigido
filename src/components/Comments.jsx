import { useState } from "react";
import Avatar from "./Avatar";

function Comments({ comments, user, isPostOwner, onAdd, onDelete }) {
    const [text, setText] = useState("");

    function handleSubmit(e) {
        e.preventDefault();
        if (!text.trim()) return;
        onAdd(text.trim());
        setText("");
    }
    // Xóa được bình luận của mình, hoặc mọi bình luận trong bài của mình
    const canDelete = c => isPostOwner || (c.authorId ? c.authorId === user.username : true);

    return (
        <div className="comments">
            {comments.map(c => (
                <div key={c.id} className="comment">
                    <Avatar name={c.author} size={30} />
                    <div className="comment-body"><strong>{c.author}</strong><p>{c.text}</p></div>
                    {canDelete(c) && <button type="button" className="link" onClick={() => window.confirm("Xóa bình luận này?") && onDelete(c.id)}>Xóa</button>}
                </div>
            ))}
            <form className="comment-form" onSubmit={handleSubmit}>
                <input value={text} onChange={e => setText(e.target.value)} placeholder={`Bình luận với tên ${user.displayName}...`} />
                <button disabled={!text.trim()}>Gửi</button>
            </form>
        </div>
    );
}
export default Comments;