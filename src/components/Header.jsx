import Avatar from "./Avatar";

function Header({ user, onLogout }) {
    return (
        <header className="header">
            <h1>Letters Social Mini</h1>
            <p>Bảng tin lớp Ứng dụng Web</p>
            {user && (
                <div className="user-bar">
                    <Avatar name={user.displayName} size={28} />
                    <span>{user.displayName}</span>
                    <button className="light" onClick={onLogout}>Đăng xuất</button>
                </div>
            )}
        </header>
    );
}
export default Header;