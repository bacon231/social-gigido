import { useState } from "react";

function Comments({ comments, onAdd, onDelete }) {
    const [author, setAuthor] = useState("");
    const [text, setText] = useState("");
    const valid = author.trim() && text.trim();

    function handleSubmit(e) {
        e.preventDefault();
        if (!valid) return;
        onAdd(author.trim(), text.trim());
        setText("");
    }

    return (
        <div className="comments">
            {comments.map(c => (
                <div key={c.id} className="comment">
                    <div className="comment-body"><strong>{c.author}</strong><p>{c.text}</p></div>
                    <button type="button" className="link" onClick={() => window.confirm("Xóa bình luận này?") && onDelete(c.id)}>Xóa</button>
                </div>
            ))}
            <form className="comment-form" onSubmit={handleSubmit}>
                <input value={author} onChange={e => setAuthor(e.target.value)} placeholder="Tên của bạn" />
                <input value={text} onChange={e => setText(e.target.value)} placeholder="Viết bình luận..." />
                <button disabled={!valid}>Gửi</button>
            </form>
        </div>
    );
}
export default Comments;