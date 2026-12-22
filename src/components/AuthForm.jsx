import { useState } from "react";
import { login, register } from "../utils/auth";

function AuthForm({ onAuth }) {
  const [mode, setMode] = useState("login");
  const [form, setForm] = useState({ displayName: "", username: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const isRegister = mode === "register";
  const set = key => e => setForm(prev => ({ ...prev, [key]: e.target.value }));

  function switchMode() {
    setMode(isRegister ? "login" : "register");
    setError("");
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    if (isRegister && form.password !== form.confirm) {
      setError("Mật khẩu nhập lại không khớp.");
      return;
    }
    setBusy(true);
    try {
      onAuth(isRegister ? await register(form) : await login(form));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <form className="auth-card" onSubmit={handleSubmit}>
      <h2>{isRegister ? "Tạo tài khoản" : "Đăng nhập"}</h2>
      {isRegister && <input value={form.displayName} onChange={set("displayName")} placeholder="Tên hiển thị (vd: Nguyễn Văn A)" autoFocus />}
      <input value={form.username} onChange={set("username")} placeholder="Tên đăng nhập" autoComplete="username" autoFocus={!isRegister} />
      <input type={show ? "text" : "password"} value={form.password} onChange={set("password")} placeholder="Mật khẩu" autoComplete={isRegister ? "new-password" : "current-password"} />
      {isRegister && <input type={show ? "text" : "password"} value={form.confirm} onChange={set("confirm")} placeholder="Nhập lại mật khẩu" autoComplete="new-password" />}
      <label className="check"><input type="checkbox" checked={show} onChange={e => setShow(e.target.checked)} /> Hiện mật khẩu</label>
      {error && <p className="error" role="alert">{error}</p>}
      <button disabled={busy}>{isRegister ? "Đăng ký" : "Đăng nhập"}</button>
      <p className="switch">
        {isRegister ? "Đã có tài khoản?" : "Chưa có tài khoản?"}{" "}
        <button type="button" className="link-blue" onClick={switchMode}>{isRegister ? "Đăng nhập" : "Đăng ký"}</button>
      </p>
    </form>
  );
}
export default AuthForm;
