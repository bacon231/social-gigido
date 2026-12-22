const COLORS = ["#2563eb", "#db2777", "#059669", "#d97706", "#7c3aed", "#0891b2"];

function Avatar({ name, size = 36 }) {
  const color = COLORS[[...name].reduce((s, c) => s + c.charCodeAt(0), 0) % COLORS.length];
  const initial = name.trim().split(/\s+/).pop()[0]?.toUpperCase() || "?";
  return <span className="avatar" style={{ background: color, width: size, height: size, fontSize: size * 0.45 }}>{initial}</span>;
}
export default Avatar;
