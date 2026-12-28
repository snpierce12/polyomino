import React, { ReactNode, useEffect, useRef, useState } from 'react';
import './static/Popup.css';

const SLIDE_MS = 300; // matches the animation in Popup.css

interface ModalProps {
  label: string;
  onClose: () => void;
  closeLabel?: string;
  instant?: boolean; // already in place when it opens, rather than sliding in
  // `close` slides the screen away before calling onClose.
  children: (close: () => void) => ReactNode;
}

// A full-window screen that slides in over the game. The native dialog keeps
// keyboard focus inside it and hands focus back afterwards.
const Modal: React.FC<ModalProps> = ({ label, onClose, closeLabel = 'Back to puzzle', instant = false, children }) => {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (dialog && !dialog.open) dialog.showModal();
  }, []);

  useEffect(() => {
    if (!closing) return;
    const timeout = setTimeout(() => dialogRef.current?.close(), SLIDE_MS);
    return () => clearTimeout(timeout);
  }, [closing]);

  const close = () => setClosing(true);

  return (
    <dialog
      ref={dialogRef}
      className={`modal-main ${closing ? 'slide-out' : instant ? '' : 'slide-in'}`}
      aria-label={label}
      onCancel={e => {
        e.preventDefault(); // Escape: slide away rather than vanish
        close();
      }}
      onClose={onClose}
    >
      <div className="modal-bar">
        <button className="modal-close" onClick={close}>
          {closeLabel}
          <svg viewBox="0 0 10 10" aria-hidden="true">
            <path d="M1 1L9 9M9 1L1 9" />
          </svg>
        </button>
      </div>
      <div className="modal-body">{children(close)}</div>
    </dialog>
  );
};

export default Modal;
