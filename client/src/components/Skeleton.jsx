/** Skeleton loading placeholders shown while books are fetched. */

export function BookCardSkeleton() {
  return (
    <div className="book-card skeleton-card" aria-hidden="true">
      <div className="skeleton skeleton-cover" />
      <div className="book-card-body">
        <div className="skeleton skeleton-line skeleton-line-title" />
        <div className="skeleton skeleton-line skeleton-line-short" />
        <div className="skeleton skeleton-line" />
        <div className="skeleton skeleton-line skeleton-line-button" />
      </div>
    </div>
  );
}

export default function BookGridSkeleton({ count = 8 }) {
  return (
    <div className="book-grid" role="status" aria-label="Loading books">
      {Array.from({ length: count }, (_, i) => (
        <BookCardSkeleton key={i} />
      ))}
    </div>
  );
}
