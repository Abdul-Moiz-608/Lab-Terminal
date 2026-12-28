/**
 * LibraryEntrance - the 3D landing scene: "entering a library".
 *
 * Built with pure CSS 3D transforms (perspective + preserve-3d),
 * no libraries and no images:
 *   - tall bookshelves receding in perspective on both sides,
 *     rows of colorful CSS book spines (some carry the real
 *     titles of books from the API),
 *   - an arched doorway at the far end with warm light glowing
 *     from inside and double doors that swing open,
 *   - a reflective floor and floating dust particles,
 *   - mouse-move parallax + a gentle idle sway,
 *   - "Enter the Library" zooms the camera through the doorway
 *     (scale/translate) and then scrolls into the store sections.
 *
 * The scene is decorative (aria-hidden); the heading and buttons
 * are real content, reachable immediately, and everything below
 * is accessible by scrolling without clicking Enter.
 * prefers-reduced-motion gets a static, elegant scene.
 */
import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

const SPINE_COLORS = [
  '#0f766e', '#b45309', '#1d4ed8', '#92400e', '#6d28d9',
  '#be123c', '#15803d', '#a16207', '#0e7490', '#7c2d12',
  '#334155', '#9d174d', '#166534', '#854d0e', '#3730a3',
];

/** Deterministic pseudo-random so the shelves look the same every render. */
function seeded(seed) {
  let value = seed;
  return () => {
    value = (value * 9301 + 49297) % 233280;
    return value / 233280;
  };
}

function buildShelfRows(seed, titles) {
  const rand = seeded(seed);
  return Array.from({ length: 5 }, (_, row) => {
    const spines = [];
    let width = 0;
    while (width < 100) {
      const w = 2.2 + rand() * 3.4;
      width += w;
      spines.push({
        width: w,
        height: 72 + rand() * 26,
        color: SPINE_COLORS[Math.floor(rand() * SPINE_COLORS.length)],
        lean: rand() > 0.92 ? (rand() > 0.5 ? 7 : -7) : 0,
        title: null,
      });
    }
    // Put a real book title on one spine per row where available.
    const title = titles[row % Math.max(titles.length, 1)];
    if (title && spines.length > 6) {
      const idx = 2 + Math.floor(rand() * (spines.length - 4));
      spines[idx] = { ...spines[idx], width: Math.max(spines[idx].width, 4.6), title };
    }
    return spines;
  });
}

function ShelfWall({ side, rows }) {
  return (
    <div className={`shelf-wall shelf-wall-${side}`}>
      {rows.map((spines, rowIndex) => (
        <div className="shelf-row" key={rowIndex}>
          <div className="shelf-spines">
            {spines.map((spine, i) => (
              <span
                key={i}
                className="spine"
                style={{
                  width: `${spine.width}%`,
                  height: `${spine.height}%`,
                  background: `linear-gradient(90deg, rgba(0,0,0,.45), ${spine.color} 28%, ${spine.color} 72%, rgba(0,0,0,.5))`,
                  transform: spine.lean ? `rotate(${spine.lean}deg)` : undefined,
                }}
              >
                {spine.title && <span className="spine-title">{spine.title}</span>}
              </span>
            ))}
          </div>
          <div className="shelf-board" />
        </div>
      ))}
    </div>
  );
}

const PARTICLES = Array.from({ length: 26 }, (_, i) => {
  const rand = seeded(700 + i * 37);
  return {
    left: `${6 + rand() * 88}%`,
    top: `${8 + rand() * 78}%`,
    size: 2 + rand() * 3.5,
    delay: `${(rand() * 9).toFixed(1)}s`,
    duration: `${7 + rand() * 8}s`,
  };
});

export default function LibraryEntrance({ books = [] }) {
  const heroRef = useRef(null);
  const [entering, setEntering] = useState(false);

  const titles = useMemo(() => books.map((b) => b.title), [books]);
  const leftRows = useMemo(() => buildShelfRows(1234, titles), [titles]);
  const rightRows = useMemo(() => buildShelfRows(9876, [...titles].reverse()), [titles]);

  function handleMouseMove(event) {
    const node = heroRef.current;
    if (!node) return;
    const rect = node.getBoundingClientRect();
    const x = (event.clientX - rect.left) / rect.width - 0.5;
    const y = (event.clientY - rect.top) / rect.height - 0.5;
    node.style.setProperty('--mx', x.toFixed(3));
    node.style.setProperty('--my', y.toFixed(3));
  }

  function handleEnter() {
    const target = document.getElementById('store-sections');
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced || entering) {
      target?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth' });
      return;
    }
    // Doors swing open while the camera zooms through the archway,
    // then we land on the store sections below.
    setEntering(true);
    setTimeout(() => {
      target?.scrollIntoView({ behavior: 'smooth' });
      setTimeout(() => setEntering(false), 1400);
    }, 950);
  }

  return (
    <section
      ref={heroRef}
      className={`library-hero ${entering ? 'library-hero-entering' : ''}`}
      onMouseMove={handleMouseMove}
    >
      {/* --- 3D scene (decorative) --- */}
      <div className="library-scene" aria-hidden="true">
        <div className="library-sway">
          <div className="library-world">
            <ShelfWall side="left" rows={leftRows} />
            <ShelfWall side="right" rows={rightRows} />

            <div className="library-back">
              <div className="library-sign">BookHaven</div>
              <div className="library-arch">
                <div className="library-arch-glow" />
                <div className="library-arch-interior">
                  <span className="arch-shelf arch-shelf-1" />
                  <span className="arch-shelf arch-shelf-2" />
                  <span className="arch-shelf arch-shelf-3" />
                </div>
                <div className="library-door library-door-left" />
                <div className="library-door library-door-right" />
              </div>
              <div className="library-lamps">
                <span className="library-lamp" />
                <span className="library-lamp" />
              </div>
            </div>

            <div className="library-floor" />
            <div className="library-ceiling" />
          </div>
        </div>

        <div className="library-particles">
          {PARTICLES.map((p, i) => (
            <span
              key={i}
              className="library-particle"
              style={{
                left: p.left,
                top: p.top,
                width: p.size,
                height: p.size,
                animationDelay: p.delay,
                animationDuration: p.duration,
              }}
            />
          ))}
        </div>
        <div className="library-vignette" />
      </div>

      {/* --- Real content over the scene --- */}
      <div className="library-hero-content">
        <p className="hero-eyebrow hero-anim" style={{ animationDelay: '0.05s' }}>
          Online Bookstore Management System
        </p>
        <h1 className="hero-anim" style={{ animationDelay: '0.15s' }}>
          Step inside the <span className="hero-accent">library</span>
        </h1>
        <p className="hero-text hero-anim" style={{ animationDelay: '0.28s' }}>
          Programming, fiction, science, history and business titles with live
          stock — browse the shelves, save favourites, and place your order in
          seconds.
        </p>
        <div className="hero-actions hero-anim" style={{ animationDelay: '0.42s' }}>
          <button type="button" className="btn btn-gold btn-large" onClick={handleEnter}>
            Enter the Library
          </button>
          <Link to="/books" className="btn btn-glass btn-large">
            Browse Books
          </Link>
        </div>
        <p className="hero-scroll-hint hero-anim" style={{ animationDelay: '0.6s' }}>
          <span className="hero-scroll-arrow" aria-hidden="true">↓</span> or scroll to explore
        </p>
      </div>
    </section>
  );
}
