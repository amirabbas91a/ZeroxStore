/** Placeholder cards shown while the catalog's first paint settles. */
export function SkeletonCard() {
  return (
    <div className="card card-skeleton glass" aria-hidden="true">
      <div className="card-art-wrap skeleton-block skeleton-art" />
      <div className="card-body">
        <div className="skeleton-block skeleton-line" style={{ width: '38%', height: 10 }} />
        <div className="skeleton-block skeleton-line" style={{ width: '72%', height: 18, marginTop: 12 }} />
        <div className="skeleton-block skeleton-line" style={{ width: '46%', height: 12, marginTop: 10 }} />
        <div className="skeleton-block skeleton-line" style={{ width: '100%', height: 10, marginTop: 16 }} />
        <div className="skeleton-block skeleton-line" style={{ width: '84%', height: 10, marginTop: 7 }} />
        <div className="skeleton-foot">
          <div className="skeleton-block skeleton-line" style={{ width: 74, height: 10 }} />
          <div className="skeleton-block skeleton-line" style={{ width: 84, height: 10 }} />
        </div>
      </div>
    </div>
  );
}

export function SkeletonGrid({ count = 6 }: { count?: number }) {
  return (
    <div className="card-grid" aria-hidden="true">
      {Array.from({ length: count }, (_, index) => (
        <SkeletonCard key={index} />
      ))}
    </div>
  );
}
