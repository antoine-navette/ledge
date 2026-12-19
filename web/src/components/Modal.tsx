import { useEffect, useRef, ReactNode } from 'react';
import { useLocale } from '../hooks/useLocale.ts';

interface ModalProps {
    onClose: () => void;
    title: string;
    children: ReactNode;
}

// A native <dialog> opened as modal: the browser keeps the focus inside it, makes the page behind it inert, tells
// screen readers a dialog is open, and closes it on Escape. Rendered only while open: the parent's state decides,
// so every way of closing goes through onClose
const Modal = ({ onClose, title, children }: ModalProps) => {
    const { t } = useLocale();
    const dialogRef = useRef<HTMLDialogElement>(null);

    useEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog) return;

        dialog.showModal();
        // React's autoFocus runs while the dialog is still closed, so hidden, and can't take the focus: the field to
        // start with is marked instead, and focused once the dialog is open
        dialog.querySelector<HTMLElement>('[data-autofocus]')?.focus();
        // The page behind keeps scrolling otherwise, the dialog being inert to it but not the scroll
        document.body.style.overflow = 'hidden';

        return () => {
            dialog.close();
            document.body.style.overflow = '';
        };
    }, []);

    return (
        <dialog
            ref={dialogRef}
            // Escape: left to the parent, which unmounts the dialog, rather than closed by the browser behind its back
            onCancel={(e) => {
                e.preventDefault();
                onClose();
            }}
            // A click on the backdrop lands on the dialog itself, its content covering the rest
            onClick={(e) => {
                if (e.target === e.currentTarget) onClose();
            }}
            aria-labelledby="modal-title"
            className="m-auto p-0 w-[calc(100%-2rem)] max-w-md rounded-lg shadow-lg bg-white backdrop:bg-black/40"
        >
            <div className="p-6 relative">
                <button
                    type="button"
                    onClick={onClose}
                    className="absolute top-3 right-3 text-gray-400 hover:text-gray-800 cursor-pointer transition"
                    aria-label={t.common.close}
                >
                    ✕
                </button>

                <h2 id="modal-title" className="text-xl font-bold mb-6 text-gray-800">
                    {title}
                </h2>

                {children}
            </div>
        </dialog>
    );
};

export default Modal;
