import { useEffect, useState } from "react";
import "./Responsive.css";

export default function MobileMenu() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    return () => document.body.classList.remove("menu-open");
  }, [open]);

  // close the menu after picking a chat or starting a new one
  useEffect(() => {
    const close = (e) => {
      if (e.target.closest(".fa-trash")) return;
      if (e.target.closest(".history li, .sidebar button")) setOpen(false);
    };
    document.addEventListener("click", close, true);
    return () => document.removeEventListener("click", close, true);
  }, []);

  return (
    <>
      <button className="menu-btn" aria-label="Menu" aria-expanded={open} onClick={() => setOpen(!open)}>
        <i className={`fa-solid ${open ? "fa-xmark" : "fa-bars"}`}></i>
      </button>
      {open && <div className="menu-backdrop" onClick={() => setOpen(false)}></div>}
    </>
  );
}
