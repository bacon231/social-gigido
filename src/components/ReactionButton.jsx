import { useEffect, useRef, useState } from "react";
import { REACTIONS } from "../data/reactions";

function ReactionButton({ current, onSelect }) {
    const [open, setOpen] = useState(false);
    const timer = useRef();
    useEffect(() => () => clearTimeout(timer.current), []);

    function schedule(value, delay) {
        clearTimeout(timer.current);
        timer.current = setTimeout(() => setOpen(value), delay);
    }
    function choose(type) {
        clearTimeout(timer.current);
        setOpen(false);
        onSelect(type);
    }

    const selected = REACTIONS.find(r => r.type === current);
    return (
        <div className="reaction-wrap" onMouseEnter={() => schedule(true, 300)} onMouseLeave={() => schedule(false, 400)}>
            {open && (
                <div className="reaction-picker">
                    {REACTIONS.map(({ type, emoji, label }) => (
                        <button key={type} type="button" title={label} aria-label={label} onClick={() => choose(type)}>
                            {emoji}
                        </button>
                    ))}
                </div>
            )}
            <button type="button" className={selected ? "action active" : "action"} onClick={() => choose(current || "like")}>
                {selected ? `${selected.emoji} ${selected.label}` : "👍 Thích"}
            </button>
        </div>
    );
}
export default ReactionButton;