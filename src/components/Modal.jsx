import { useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { useUI } from "../context/UIContext";
import "./Dialogs.css";

export function Modal({ title, children }) {
  const { closeDialog } = useUI();
  const ref = useRef(null);

  useEffect(() => {
    const el = ref.current;
    if (!el.open) el.showModal();
    return () => el.close();
  }, []);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-label={title}
      onCancel={(e) => {
        e.preventDefault();
        closeDialog();
      }}
      onClick={(e) => e.target === ref.current && closeDialog()}
    >
      <motion.div className="pixel-panel modal-panel" initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.18 }}>
        <header className="modal-header">
          <h2>{title}</h2>
          <button type="button" className="pixel-icon-btn modal-close" onClick={closeDialog} aria-label="Close">
            ✕
          </button>
        </header>
        {children}
      </motion.div>
    </dialog>
  );
}
