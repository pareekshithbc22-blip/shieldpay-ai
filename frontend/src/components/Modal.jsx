import { useEffect, useId, useRef } from "react";
import { X } from "lucide-react";
import { useTr } from "../i18n.jsx";

/** Native dialog: the browser handles focus trapping, Escape and the backdrop. */
export default function Modal({ title, onClose, children }) {
  const tr = useTr();
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    dialog.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
      dialog.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      onCancel={(event) => {
        event.preventDefault();
        onClose();
      }}
      onMouseDown={(event) => event.target === ref.current && onClose()}
      className="m-auto w-[min(42rem,calc(100vw-1.5rem))] max-h-[90dvh] overflow-y-auto rounded-2xl border border-line p-0 shadow-2xl"
    >
      <div className="p-5 sm:p-7">
        <div className="mb-4 flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-2xl font-semibold leading-tight">{title}</h2>
          <button type="button" onClick={onClose} aria-label={tr("Close")} className="-m-2 grid size-11 shrink-0 place-items-center rounded-lg text-soft hover:text-ink">
            <X size={22} />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  );
}
