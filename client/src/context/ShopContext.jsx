/**
 * Shop context: wishlist, quick-view modal and toast notifications.
 *
 * - Wishlist: saved in localStorage on this device only (no server
 *   table needed). Stores a small snapshot of each book so the
 *   drawer can render without an extra API call.
 * - Quick view: which book (if any) is open in the modal.
 * - Toasts: transient success/error/info messages, auto-dismissed.
 */
import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';

const ShopContext = createContext(null);
const WISHLIST_KEY = 'bookhaven-wishlist';
const RECENT_KEY = 'bookhaven-recently-viewed';

function loadWishlist() {
  try {
    const parsed = JSON.parse(localStorage.getItem(WISHLIST_KEY) || '[]');
    return Array.isArray(parsed) ? parsed.filter((b) => b && b.id) : [];
  } catch {
    return [];
  }
}

export function ShopProvider({ children }) {
  const [wishlist, setWishlist] = useState(loadWishlist);
  const [wishlistOpen, setWishlistOpen] = useState(false);
  const [quickViewBook, setQuickViewBook] = useState(null);
  const [toasts, setToasts] = useState([]);
  const toastId = useRef(0);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist));
    } catch {
      /* ignore quota/private-mode errors */
    }
  }, [wishlist]);

  const toast = useCallback((message, type = 'success') => {
    const id = ++toastId.current;
    setToasts((prev) => [...prev.slice(-3), { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3800);
  }, []);

  const dismissToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const isWishlisted = useCallback(
    (bookId) => wishlist.some((b) => b.id === bookId),
    [wishlist]
  );

  const toggleWishlist = useCallback(
    (book) => {
      setWishlist((prev) => {
        if (prev.some((b) => b.id === book.id)) {
          toast(`Removed "${book.title}" from your wishlist`, 'info');
          return prev.filter((b) => b.id !== book.id);
        }
        toast(`Saved "${book.title}" to your wishlist`);
        return [
          ...prev,
          {
            id: book.id,
            title: book.title,
            author: book.author,
            category: book.category,
            price: book.price,
            stock: book.stock,
          },
        ];
      });
    },
    [toast]
  );

  const clearWishlist = useCallback(() => setWishlist([]), []);

  const value = {
    wishlist,
    wishlistOpen,
    setWishlistOpen,
    isWishlisted,
    toggleWishlist,
    clearWishlist,
    quickViewBook,
    openQuickView: setQuickViewBook,
    closeQuickView: () => setQuickViewBook(null),
    toasts,
    toast,
    dismissToast,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
}

export function useShop() {
  const context = useContext(ShopContext);
  if (!context) throw new Error('useShop must be used inside <ShopProvider>');
  return context;
}

/** Recently-viewed book ids, saved on this device (most recent first). */
export function recordRecentlyViewed(bookId) {
  try {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]').filter(
      (id) => id !== bookId
    );
    ids.unshift(bookId);
    localStorage.setItem(RECENT_KEY, JSON.stringify(ids.slice(0, 8)));
  } catch {
    /* ignore */
  }
}

export function loadRecentlyViewedIds() {
  try {
    const ids = JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
    return Array.isArray(ids) ? ids : [];
  } catch {
    return [];
  }
}
