import { TOPICS } from "../data/topics";

function Toolbar({ query, onQueryChange, sort, onSortChange, topic, onTopicChange, mineOnly, onMineChange }) {
    return (
        <div className="toolbar">
            <input type="search" value={query} onChange={e => onQueryChange(e.target.value)} placeholder="Tìm theo tác giả, chủ đề, nội dung..." />
            <select value={topic} onChange={e => onTopicChange(e.target.value)} aria-label="Lọc chủ đề">
                <option value="all">Tất cả chủ đề</option>
                {TOPICS.map(t => <option key={t} value={t}>{t}</option>)}
                <option value="api">Bài từ API</option>
            </select>
            <select value={sort} onChange={e => onSortChange(e.target.value)} aria-label="Sắp xếp">
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="likes">Nhiều cảm xúc nhất</option>
            </select>
            <label className="check"><input type="checkbox" checked={mineOnly} onChange={e => onMineChange(e.target.checked)} /> Bài của tôi</label>
        </div>
    );
}
export default Toolbar;