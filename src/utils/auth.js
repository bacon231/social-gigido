const USERS_KEY = "letters-social-users";
const SESSION_KEY = "letters-social-session";

function read(key, fallback) {
    try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const publicUser = ({ username, displayName }) => ({ username, displayName });

async function hash(password, salt) {
    const text = salt + password;
    if (globalThis.crypto?.subtle) {
        const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
        return [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, "0")).join("");
    }
    let h = 5381; // dự phòng khi trình duyệt không hỗ trợ crypto.subtle
    for (const ch of text) h = ((h << 5) + h + ch.charCodeAt(0)) >>> 0;
    return "x" + h.toString(16);
}

export function getSessionUser() {
    const name = read(SESSION_KEY, null);
    const user = read(USERS_KEY, []).find(u => u.username === name);
    return user ? publicUser(user) : null;
}

export async function register({ displayName, username, password }) {
    username = username.trim().toLowerCase();
    displayName = displayName.trim();
    if (!displayName) throw new Error("Vui lòng nhập tên hiển thị.");
    if (!/^[a-z0-9_]{3,20}$/.test(username)) throw new Error("Tên đăng nhập 3-20 ký tự: chữ thường, số hoặc dấu _.");
    if (password.length < 6) throw new Error("Mật khẩu cần ít nhất 6 ký tự.");
    const users = read(USERS_KEY, []);
    if (users.some(u => u.username === username)) throw new Error("Tên đăng nhập đã tồn tại.");
    const salt = Math.random().toString(36).slice(2);
    const user = { username, displayName, salt, passwordHash: await hash(password, salt) };
    localStorage.setItem(USERS_KEY, JSON.stringify([...users, user]));
    localStorage.setItem(SESSION_KEY, JSON.stringify(username));
    return publicUser(user);
}

export async function login({ username, password }) {
    username = username.trim().toLowerCase();
    const user = read(USERS_KEY, []).find(u => u.username === username);
    if (!user || user.passwordHash !== await hash(password, user.salt)) {
        throw new Error("Sai tên đăng nhập hoặc mật khẩu.");
    }
    localStorage.setItem(SESSION_KEY, JSON.stringify(username));
    return publicUser(user);
}

export function logout() {
    localStorage.removeItem(SESSION_KEY);
}