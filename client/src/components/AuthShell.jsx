/**
 * AuthShell - split-screen layout for Login / Register.
 * Left: animated library panel (CSS book spines + warm glow).
 * Right: the form card passed as children.
 */
const SPINE_COLORS = [
  '#0f766e', '#b45309', '#1d4ed8', '#92400e', '#6d28d9',
  '#be123c', '#15803d', '#a16207', '#0e7490', '#7c2d12',
  '#9d174d', '#166534', '#854d0e', '#3730a3', '#0f766e', '#b45309',
];

export default function AuthShell({ title, subtitle, onSubmit, children }) {
  return (
    <main className="container auth-page">
      <div className="auth-shell">
        <aside className="auth-panel" aria-hidden="true">
          <div className="auth-panel-glow" />
          <div className="auth-panel-content">
            <p className="hero-eyebrow">BookHaven Library</p>
            <h2>Every great story begins with a first page.</h2>
            <p>
              Live stock, secure sessions and orders tracked from Pending to
              Delivered.
            </p>
          </div>
          <div className="auth-shelf">
            {SPINE_COLORS.map((color, i) => (
              <span
                key={i}
                className="auth-spine"
                style={{
                  background: `linear-gradient(90deg, rgba(0,0,0,.45), ${color} 30%, ${color} 70%, rgba(0,0,0,.5))`,
                  height: `${68 + ((i * 13) % 30)}%`,
                  animationDelay: `${i * 90}ms`,
                }}
              />
            ))}
          </div>
        </aside>

        <form className="auth-card" onSubmit={onSubmit}>
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
        </form>
      </div>
    </main>
  );
}
