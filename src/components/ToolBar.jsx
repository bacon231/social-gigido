function Toolbar({ query, onQueryChange, sort, onSortChange }) {
    return (
        <div className="toolbar">
            <input type="search" value={query} onChange={e => onQueryChange(e.target.value)} placeholder="Tìm theo tác giả hoặc nội dung..." />
            <select value={sort} onChange={e => onSortChange(e.target.value)}>
                <option value="newest">Mới nhất</option>
                <option value="oldest">Cũ nhất</option>
                <option value="likes">Nhiều cảm xúc nhất</option>
            </select>
        </div>
    );
}
export default Toolbar;