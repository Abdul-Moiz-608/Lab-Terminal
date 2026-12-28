/** Toasts - stacked transient notifications (aria-live for screen readers). */
import { useShop } from '../context/ShopContext';

const ICONS = { success: '✓', error: '!', info: 'i' };

export default function Toasts() {
  const { toasts, dismissToast } = useShop();
  return (
    <div className="toasts" aria-live="polite">
      {toasts.map((toast) => (
        <div key={toast.id} className={`toast toast-${toast.type}`}>
          <span className="toast-icon" aria-hidden="true">
            {ICONS[toast.type] || ICONS.info}
          </span>
          <p>{toast.message}</p>
          <button
            type="button"
            className="toast-close"
            onClick={() => dismissToast(toast.id)}
            aria-label="Dismiss notification"
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
