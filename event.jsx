// event.jsx — Event detail page

const ACCENT = '#dc2626';

function getEventId() {
  const params = new URLSearchParams(window.location.search);
  return params.get('id') || 't1';
}

function fmtDateRange(start, end) {
  const s = new Date(start), e = new Date(end);
  const opts = { month: 'short', day: 'numeric' };
  const startStr = s.toLocaleDateString('en-US', opts);
  const endStr = e.toLocaleDateString('en-US', s.getMonth() === e.getMonth() ? { day: 'numeric' } : opts);
  const yr = e.getFullYear();
  return `${startStr} – ${endStr}, ${yr}`;
}

function fmtFullDate(d) {
  return new Date(d).toLocaleDateString('en-US', {
    weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
  });
}

function OrgAvatar({ name, size = 22 }) {
  const initials = (name || '?').split(/\s+/).filter(Boolean).slice(0, 2)
    .map(w => w[0]).join('').toUpperCase();
  const palette = ['#0f766e','#1d4ed8','#7c2d12','#9333ea','#0891b2','#be123c','#15803d','#a16207'];
  const hash = [...(name || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
  const bg = palette[hash % palette.length];
  return (
    <span style={{
      width: size, height: size, borderRadius: '50%',
      background: bg, color: '#fff',
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
      fontSize: Math.round(size * 0.4), fontWeight: 700, flexShrink: 0,
      letterSpacing: '-0.02em', lineHeight: 1,
    }}>{initials || '?'}</span>
  );
}

function Star({ size = 12 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/></svg>
  );
}

// Rounded-corner star — used for Featured/award badges where a softer
// shape reads better than the sharp default rating star.
function RoundedStar({ size = 14, color = '#f59e0b' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color}
      strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
    </svg>
  );
}

// ── App ─────────────────────────────────────────────────────
function App() {
  const id = getEventId();
  const t = window.TOURNAMENTS.find(x => x.id === id) || window.TOURNAMENTS[0];

  return (
    <div style={{
      minHeight: '100vh', background: '#f8fafc',
      fontFamily: 'Inter, ui-sans-serif, system-ui, sans-serif', color: '#0f172a',
    }}>
      <TopBar />
      <ReviewBanner t={t} />
      <Hero t={t} />

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '32px 24px 80px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(0, 1fr) 380px',
          gap: 36, alignItems: 'flex-start',
        }}>
          {/* LEFT — content */}
          <div>
            <KeyFacts t={t} />
            <About t={t} />
            <Milestones t={t} />
            <LocationBlock t={t} />
            <Reviews t={t} />
          </div>

          {/* RIGHT — floating contact panel */}
          <aside style={{ position: 'sticky', top: 24 }}>
            <ContactPanel t={t} />
          </aside>
        </div>
      </main>
    </div>
  );
}

// ── TopBar ──────────────────────────────────────────────────
function TopBar() {
  return (
    <header style={{ borderBottom: '1px solid #e2e8f0', background: '#fff' }}>
      <div style={{
        maxWidth: 1480, margin: '0 auto', padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <a href="home.html" style={{ display: 'flex', alignItems: 'center', textDecoration: 'none' }}>
            <img src="tg-logo.svg" alt="Tournament Guru"
              style={{ height: 42, width: 'auto' }} />
          </a>
          <nav style={{ display: 'flex', gap: 22 }}>
            {['Find Events','Host an Event','Coaches','Reviews','Resources'].map((n, i) => (
              <a key={n} href={n === 'Find Events' ? 'index.html' : '#'} style={{
                fontSize: 13.5, color: i === 0 ? '#0f172a' : '#475569',
                fontWeight: i === 0 ? 700 : 500,
                textDecoration: 'none',
                paddingBottom: 6,
                borderBottom: i === 0 ? `2px solid ${ACCENT}` : '2px solid transparent',
              }}>{n}</a>
            ))}
          </nav>
        </div>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 9,
          padding: '6px 12px 6px 6px',
          border: '1px solid #e2e8f0', borderRadius: 999,
        }}>
          <div style={{
            width: 28, height: 28, borderRadius: '50%',
            background: 'linear-gradient(135deg, #fb923c, #dc2626)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            color: '#fff', fontSize: 11, fontWeight: 700,
          }}>FL</div>
          <div style={{ fontSize: 12 }}>
            <div style={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.1 }}>Franco</div>
            <div style={{ color: '#94a3b8', fontSize: 10.5 }}>Coach</div>
          </div>
        </div>
      </div>
    </header>
  );
}

// ── Post-event review prompt ────────────────────────────────
// Once the event has concluded, lead with a prominent red bar that nudges
// attendees to review — Franco shares the event link by email to collect them.
function ReviewBanner({ t }) {
  const concluded = new Date(t.dateEnd) < new Date();
  const [dismissed, setDismissed] = React.useState(false);
  if (!concluded || dismissed) return null;
  return (
    <div style={{ background: ACCENT, color: '#fff' }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto', padding: '12px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 16, flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" stroke="#fff"
            strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" style={{ flexShrink: 0 }}>
            <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
          </svg>
          <div style={{ minWidth: 0 }}>
            <div style={{ fontWeight: 800, fontSize: 15,
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif" }}>
              {t.name} has wrapped — were you there?
            </div>
            <div style={{ fontSize: 12.5, opacity: .92 }}>
              Your review helps thousands of coaches and parents pick their next tournament.
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexShrink: 0 }}>
          <button style={{
            background: '#fff', color: ACCENT, border: 0,
            padding: '10px 18px', borderRadius: 10,
            fontSize: 13.5, fontWeight: 800, cursor: 'pointer',
            fontFamily: 'inherit', whiteSpace: 'nowrap',
          }}>Write a review</button>
          <button onClick={() => setDismissed(true)} aria-label="Dismiss"
            style={{
              background: 'rgba(255,255,255,.15)', color: '#fff', border: 0,
              width: 34, height: 34, borderRadius: 999, cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Hero media gallery ──────────────────────────────────────
// Per the redesign notes the hero leads with EVENT MEDIA — field & action
// photos that sell the event — not the org logo. Airbnb-style layout: one
// large tile + a 2×2 set, with a "Show all photos" control opening a lightbox.
const GALLERY_POOL = ['field','city','forest','prairie','mountain','beach','desert','lake','indoor'];

function hashStr(s) {
  return [...(s || '')].reduce((a, c) => a + c.charCodeAt(0), 0);
}

// Lead with the event's own scene photo, then fill from the soccer-field pool
// so every tile shows a distinct image (CardArt handles photo + SVG fallback).
function galleryScenes(t) {
  const lead = GALLERY_POOL.includes(t.scene) ? t.scene : 'field';
  return [lead, ...GALLERY_POOL.filter(s => s !== lead)];
}

function GridIcon({ size = 15 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/>
      <rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>
    </svg>
  );
}

function HeroGallery({ t }) {
  const scenes = galleryScenes(t);
  const tiles = scenes.slice(0, 5);
  const total = 16 + (hashStr(t.id) % 13); // deterministic 16–28 "photos"
  const [open, setOpen] = React.useState(false);

  return (
    <>
      <div className="ev-gallery">
        {tiles.map((s, i) => (
          <button key={i} className="ev-gallery-tile" onClick={() => setOpen(true)}
            aria-label="Open photo gallery">
            <CardArt scene={s} style={{ position: 'absolute', inset: 0 }} />
          </button>
        ))}

        {t.featured && (
          <div style={{
            position: 'absolute', top: 16, left: 16, zIndex: 2,
            background: '#fff', color: '#0f172a',
            fontSize: 12, fontWeight: 800, letterSpacing: '.1em',
            textTransform: 'uppercase',
            padding: '7px 16px 7px 12px', borderRadius: 999,
            boxShadow: '0 4px 14px rgba(15,23,42,.16)',
            display: 'inline-flex', alignItems: 'center', gap: 9,
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
            pointerEvents: 'none',
          }}>
            <RoundedStar size={16} color="#f59e0b"/> Featured
          </div>
        )}

        <button className="ev-gallery-more" onClick={() => setOpen(true)}>
          <GridIcon/> Show all {total} photos
        </button>
      </div>

      {open && <GalleryModal t={t} scenes={scenes} total={total} onClose={() => setOpen(false)} />}
    </>
  );
}

// Lightbox — opens when the user clicks any tile or the "Show all photos"
// control. Closes on backdrop click, the Close button, or Escape.
function GalleryModal({ t, scenes, total, onClose }) {
  React.useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') onClose(); };
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [onClose]);

  return (
    <div onClick={onClose} style={{
      position: 'fixed', inset: 0, zIndex: 100,
      background: 'rgba(15,23,42,.72)', backdropFilter: 'blur(2px)',
      overflowY: 'auto', padding: 24,
    }}>
      <div onClick={(e) => e.stopPropagation()} style={{
        maxWidth: 1000, margin: '0 auto', background: '#fff', borderRadius: 18,
        overflow: 'hidden', boxShadow: '0 24px 60px rgba(0,0,0,.4)',
      }}>
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '16px 20px', borderBottom: '1px solid #e2e8f0',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
        }}>
          <div style={{ fontSize: 16, fontWeight: 700,
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif" }}>
            {t.name} · {total} photos
          </div>
          <button className="ev-btn-ghost" onClick={onClose}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
            </svg>
            Close
          </button>
        </div>
        <div style={{
          padding: 16, display: 'grid', gap: 10, gridTemplateColumns: 'repeat(2, 1fr)',
        }}>
          {scenes.map((s, i) => (
            <div key={i} style={{
              position: 'relative', height: 240, borderRadius: 12, overflow: 'hidden',
              gridColumn: i === 0 ? '1 / -1' : 'auto',
            }}>
              <CardArt scene={s} style={{ position: 'absolute', inset: 0 }} />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

// ── Hero ────────────────────────────────────────────────────
function Hero({ t }) {
  return (
    <div style={{ background: '#fff', borderBottom: '1px solid #e2e8f0' }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '20px 24px 0' }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
        }}>
          <button onClick={() => window.history.length > 1 ? window.history.back() : (window.location.href = 'index.html')}
            aria-label="Back"
            style={{
              width: 36, height: 36, borderRadius: 999,
              border: '1px solid #e2e8f0', background: '#fff',
              cursor: 'pointer',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
              color: '#0f172a',
              fontFamily: 'inherit',
              transition: 'background .15s, border-color .15s',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = '#f8fafc'; e.currentTarget.style.borderColor = '#94a3b8'; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.borderColor = '#e2e8f0'; }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
              <line x1="19" y1="12" x2="5" y2="12"/>
              <polyline points="12 19 5 12 12 5"/>
            </svg>
          </button>
          <div style={{ fontSize: 12.5, color: '#64748b', display: 'flex', gap: 6, alignItems: 'center' }}>
            <a href="index.html" style={{ color: '#64748b', textDecoration: 'none' }}>Find Events</a>
            <span>›</span>
            <span style={{ color: '#94a3b8' }}>{t.region}</span>
            <span>›</span>
            <span style={{ color: '#0f172a', fontWeight: 600 }}>{t.name}</span>
          </div>
        </div>

        {/* Event media gallery — the hero leads with field/action photos that
            sell the event (per redesign notes), not the org logo. */}
        <HeroGallery t={t} />

        <div style={{
          padding: '24px 0 22px',
          display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between',
          gap: 24, flexWrap: 'wrap',
        }}>
          {/* Calendar card sits first, before the title (per request) */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 18, minWidth: 0 }}>
            <CalendarDate start={t.dateStart} end={t.dateEnd} accent={ACCENT} />
            <div style={{ minWidth: 0, maxWidth: 660 }}>
              <h1 style={{
                fontSize: 40, fontWeight: 800, color: '#0f172a',
                letterSpacing: '-0.03em', lineHeight: 1.05,
                marginTop: 0,
                fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
                textWrap: 'balance',
              }}>{t.name}</h1>
              <div style={{
                marginTop: 12, display: 'flex', alignItems: 'center', gap: 14,
                fontSize: 14, color: '#475569', flexWrap: 'wrap',
              }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#0f172a', fontWeight: 600 }}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M12 22s7-7.58 7-13a7 7 0 10-14 0c0 5.42 7 13 7 13z"/>
                    <circle cx="12" cy="9" r="2.5"/>
                  </svg>
                  {t.city}, {t.state}
                </span>
                <span style={{ color: '#cbd5e1' }}>·</span>
                <StarRow rating={t.rating} count={t.reviews} />
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  background: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe',
                  padding: '3px 11px', borderRadius: 999, fontSize: 12.5, fontWeight: 700,
                }}>
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z"/><path d="M9 12l2 2 4-4"/>
                  </svg>
                  {t.sanctioned}
                </span>
              </div>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 10 }}>
            <button className="ev-btn-ghost"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M4 12v8a2 2 0 002 2h12a2 2 0 002-2v-8M16 6l-4-4-4 4M12 2v14"/>
              </svg>
              Share
            </button>
            <button className="ev-btn-ghost"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
              </svg>
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Key facts grid ─────────────────────────────────────────
// Each stat sits in its own tile with a soft colored icon chip — "labels with
// round colored backgrounds" per the redesign notes, more visual, less plain.
function KeyFacts({ t }) {
  const ageRange = `${t.age[0]}–${t.age[t.age.length-1]}`;
  const facts = [
    { label: 'Age group', value: ageRange,  tint: '#eff6ff', fg: '#2563eb', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="8" r="4"/><path d="M4 21c0-4 4-7 8-7s8 3 8 7"/></svg>) },
    { label: 'Gender',    value: t.gender,  tint: '#fdf2f8', fg: '#db2777', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M8 12h8M12 8v8"/></svg>) },
    { label: 'Format',    value: t.format,  tint: '#eef2ff', fg: '#4f46e5', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9"/><path d="M12 3v18M3 12h18"/></svg>) },
    { label: 'Surface',   value: t.surface, tint: '#ecfdf5', fg: '#059669', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M3 20h18M5 20V8l7-5 7 5v12"/></svg>) },
    { label: 'Level',     value: t.level,   tint: '#fffbeb', fg: '#d97706', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/></svg>) },
    { label: 'Teams',     value: t.teams,   tint: '#ecfeff', fg: '#0891b2', icon: (<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2M9 11a4 4 0 100-8 4 4 0 000 8zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"/></svg>) },
  ];

  return (
    <section style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18,
      padding: 8,
    }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, 1fr)', gap: 6 }}>
        {facts.map((f) => (
          <div key={f.label} className="ev-fact" style={{
            padding: '14px 14px 16px', borderRadius: 12, minWidth: 0,
            transition: 'background .12s',
          }}>
            <span style={{
              width: 38, height: 38, borderRadius: 11, marginBottom: 12,
              background: f.tint, color: f.fg,
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>{f.icon}</span>
            <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 700,
              textTransform: 'uppercase', letterSpacing: '.06em' }}>
              {f.label}
            </div>
            <div style={{
              fontSize: 18, fontWeight: 800, color: '#0f172a', marginTop: 3,
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
              letterSpacing: '-0.02em',
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
            }}>{f.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

// ── About ──────────────────────────────────────────────────
function About({ t }) {
  const paragraphs = (t.description || t.tagline || t.name).split('\n\n');
  return (
    <Section title="About this tournament">
      {paragraphs.map((para, i) => (
        <p key={i} style={{
          margin: i ? '12px 0 0' : 0,
          fontSize: 15, lineHeight: 1.6, color: '#334155',
          whiteSpace: 'pre-line',
        }}>{para}</p>
      ))}
      <div style={{
        marginTop: 16, padding: 14,
        background: '#f8fafc', borderRadius: 12,
        display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 14,
      }}>
        {[
          { label: '3-game minimum', icon: '⚽' },
          { label: 'Certified refs', icon: '✓' },
          { label: 'Trophies for finalists', icon: '🏆' },
        ].map(f => (
          <div key={f.label} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: '#fff', border: '1px solid #e2e8f0',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 14,
            }}>{f.icon}</div>
            <div style={{ fontSize: 13, color: '#0f172a', fontWeight: 600 }}>{f.label}</div>
          </div>
        ))}
      </div>
    </Section>
  );
}

// ── Milestones & deadlines ─────────────────────────────────
// Timeline of key dates derived from the event start (no per-game schedule
// minutiae) — registration, documents, check-in. Replaces the old day-by-day
// schedule per Fireflies: simpler, premium-optional, easier for EDs.

// One node on the timeline rail. State drives the shape: a green check for
// completed, an accent flag for the event itself, a ringed accent dot for the
// next open deadline, and a hollow dot for everything still upcoming.
function MilestoneDot({ status }) {
  // position:relative + the white ring keeps the node painted ABOVE the
  // connector line, with a clean gap where the rail meets each dot.
  const base = {
    position: 'relative', zIndex: 1, display: 'grid', placeItems: 'center',
    margin: '0 auto', borderRadius: 999, flexShrink: 0,
  };
  if (status === 'done') {
    return (
      <span style={{ ...base, marginTop: 17, width: 18, height: 18, background: '#16a34a',
        boxShadow: '0 0 0 3px #fff' }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff"
          strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
      </span>
    );
  }
  if (status === 'event') {
    return (
      <span style={{ ...base, marginTop: 16, width: 20, height: 20, background: ACCENT,
        boxShadow: '0 0 0 3px #fff, 0 0 0 6px rgba(220,38,38,.13)' }}>
        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff"
          strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 21V4M5 4h11l-2 4 2 4H5"/></svg>
      </span>
    );
  }
  if (status === 'next') {
    return (
      <span style={{ ...base, marginTop: 19, width: 14, height: 14, background: '#fff',
        border: `3px solid ${ACCENT}`, boxShadow: '0 0 0 3px #fff, 0 0 0 6px rgba(220,38,38,.12)' }} />
    );
  }
  return (
    <span style={{ ...base, marginTop: 20, width: 12, height: 12, background: '#fff',
      border: '2.5px solid #cbd5e1', boxShadow: '0 0 0 3px #fff' }} />
  );
}

function Milestones({ t }) {
  const start = new Date(t.dateStart);
  const mk = (days) => { const d = new Date(start); d.setDate(d.getDate() + days); return d; };
  const now = new Date();

  const items = [
    { date: mk(-45), label: 'Early-bird pricing ends', desc: 'Lock in the lower team fee before it steps up.' },
    { date: mk(-21), label: 'Registration deadline',   desc: 'Last day to enter a team in the bracket.' },
    { date: mk(-7),  label: 'Rosters & documents due', desc: 'Upload player cards, medical releases, and final rosters.' },
    { date: mk(-1),  label: 'Team check-in',           desc: 'Confirm your team with the tournament director.' },
    { date: start,   label: 'Tournament kicks off',    desc: 'First whistle — group stage begins.', event: true },
  ];

  // The first still-open deadline gets the "Next up" treatment to pull the eye forward.
  const nextIdx = items.findIndex(m => !m.event && m.date >= now);
  const statusOf = (m, i) =>
    m.event ? 'event' : m.date < now ? 'done' : i === nextIdx ? 'next' : 'upcoming';

  const fmtDay = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const fmtDow = (d) => d.toLocaleDateString('en-US', { weekday: 'long' });

  const BADGE = {
    done:     { text: 'Done',      color: '#15803d', bg: '#f0fdf4', border: '#dcfce7' },
    next:     { text: 'Next up',   color: ACCENT,    bg: '#fef2f2', border: '#fecaca' },
    upcoming: { text: 'Upcoming',  color: '#64748b', bg: '#f8fafc', border: '#e2e8f0' },
    event:    { text: 'Event day', color: '#fff',    bg: ACCENT,    border: ACCENT },
  };

  return (
    <Section title="Key dates & deadlines">
      <div style={{
        background: '#fff', border: '1px solid #e2e8f0', borderRadius: 18, padding: '8px 16px',
      }}>
        {items.map((m, i) => {
          const last = i === items.length - 1;
          const status = statusOf(m, i);
          const badge = BADGE[status];
          return (
            <div key={i} className="ev-milestone" style={{
              display: 'grid', gridTemplateColumns: '108px 30px 1fr auto',
              columnGap: 16, alignItems: 'stretch',
            }}>
              {/* date — bold day over muted weekday */}
              <div style={{ padding: '16px 0' }}>
                <div style={{
                  fontSize: 14.5, fontWeight: 800, letterSpacing: '-0.01em',
                  fontVariantNumeric: 'tabular-nums',
                  fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
                  color: status === 'event' ? ACCENT : status === 'done' ? '#94a3b8' : '#0f172a',
                }}>{fmtDay(m.date)}</div>
                <div style={{ fontSize: 11.5, color: '#94a3b8', fontWeight: 600, marginTop: 1 }}>
                  {fmtDow(m.date)}
                </div>
              </div>

              {/* rail — progress-colored connector + node */}
              <div style={{ position: 'relative' }}>
                {!last && <span style={{
                  position: 'absolute', left: '50%', transform: 'translateX(-50%)',
                  top: i === 0 ? 30 : 0, bottom: 0, width: 2, borderRadius: 2,
                  background: '#e2e8f0',
                }} />}
                <MilestoneDot status={status} />
              </div>

              {/* content */}
              <div style={{ padding: '16px 0', minWidth: 0 }}>
                <div style={{
                  fontSize: 15.5, fontWeight: 700, letterSpacing: '-0.01em',
                  fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
                  color: status === 'done' ? '#475569' : '#0f172a',
                }}>{m.label}</div>
                <div style={{ fontSize: 13, color: '#94a3b8', marginTop: 3, lineHeight: 1.5 }}>{m.desc}</div>
              </div>

              {/* status badge */}
              <div style={{ padding: '18px 0', display: 'flex', alignItems: 'flex-start' }}>
                <span style={{
                  display: 'inline-flex', alignItems: 'center', gap: 5,
                  fontSize: 11, fontWeight: 700, whiteSpace: 'nowrap',
                  padding: '4px 11px', borderRadius: 999,
                  color: badge.color, background: badge.bg, border: `1px solid ${badge.border}`,
                }}>
                  {status === 'done' && (
                    <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                      strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                  )}
                  {status === 'next' && (
                    <span style={{ width: 6, height: 6, borderRadius: 999, background: ACCENT }} />
                  )}
                  {badge.text}
                </span>
              </div>
            </div>
          );
        })}
      </div>

      {/* infotip — icon + pastel background */}
      <div style={{
        marginTop: 12, display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '12px 14px', background: '#eff6ff', border: '1px solid #dbeafe', borderRadius: 12,
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0, marginTop: 1 }}>
          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
        </svg>
        <div style={{ fontSize: 13, color: '#1e3a5f', lineHeight: 1.5 }}>
          Deadlines are set by the event director and may be updated.
        </div>
      </div>
    </Section>
  );
}

// ── Venue map ──────────────────────────────────────────────
// Same Leaflet / OpenStreetMap basemap as the landing-page map, but rendered
// with a single soccer-ball pin for this event's primary venue.
const VENUE_LATLNG = {
  t1: [38.6270, -90.1994], t2: [38.6630, -90.5770], t3: [38.7881, -90.4974],
  t4: [38.5780, -90.3270], t5: [38.7120, -90.3650], t6: [36.1627, -86.7816],
  t7: [36.0331, -86.7828], t8: [36.2680, -86.7050], t9: [39.1031, -84.5120],
  t10: [39.2010, -84.4530], t11: [39.1100, -94.6300], t12: [39.8403, -88.9548],
};

// Soccer-ball marker (same artwork as the landing-page map's ballIcon).
const ballSvg = (c) => `<svg width="40" height="40" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="evb"><circle cx="12" cy="12" r="10.25"/></clipPath></defs>
  <circle cx="12" cy="12" r="10.25" fill="#ffffff" stroke="${c}" stroke-width="1.7"/>
  <g clip-path="url(#evb)">
    <g fill="${c}">
      <path d="M12 8.4 15.42 10.89 14.12 14.91 9.88 14.91 8.58 10.89Z"/>
      <path d="M12 5 9.15 2.93 10.24 -0.43 13.76 -0.43 14.85 2.93Z"/>
      <path d="M18.66 9.84 19.75 6.48 23.27 6.48 24.36 9.84 21.51 11.91Z"/>
      <path d="M16.12 17.66 19.64 17.66 20.73 21.02 17.88 23.09 15.03 21.02Z"/>
      <path d="M7.88 17.66 8.97 21.02 6.12 23.09 3.27 21.02 4.36 17.66Z"/>
      <path d="M5.34 9.84 2.49 11.91 -0.36 9.84 0.73 6.48 4.25 6.48Z"/>
    </g>
    <g stroke="${c}" stroke-width="1.35" stroke-linecap="round">
      <path d="M12 8.4 12 5"/><path d="M15.42 10.89 18.66 9.84"/><path d="M14.12 14.91 16.12 17.66"/>
      <path d="M9.88 14.91 7.88 17.66"/><path d="M8.58 10.89 5.34 9.84"/>
    </g>
  </g>
</svg>`;

function VenueMap({ t }) {
  const ref = React.useRef(null);
  const mapRef = React.useRef(null);
  React.useEffect(() => {
    if (!window.L || !ref.current || mapRef.current) return;
    const coords = VENUE_LATLNG[t.id] || [39.5, -98.35];
    const map = L.map(ref.current, { center: coords, zoom: 12, scrollWheelZoom: false });
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19, subdomains: 'abc', detectRetina: true,
      attribution: '&copy; OpenStreetMap contributors',
    }).addTo(map);
    const icon = L.divIcon({
      html: `<div style="filter:drop-shadow(0 2px 5px rgba(0,0,0,.4))">${ballSvg(ACCENT)}</div>`,
      className: 'ev-venue-pin', iconSize: [40, 40], iconAnchor: [20, 20],
    });
    L.marker(coords, { icon }).addTo(map);
    mapRef.current = map;
    setTimeout(() => map.invalidateSize(), 60); // recalc once layout settles
    return () => { map.remove(); mapRef.current = null; };
  }, [t.id]);
  return <div ref={ref} className="ev-map" aria-label="Venue map" />;
}

// ── Facilities & what's included ───────────────────────────
function LocationBlock({ t }) {
  const coords = VENUE_LATLNG[t.id];
  const mapsHref = coords
    ? `https://www.google.com/maps/search/?api=1&query=${coords[0]},${coords[1]}`
    : '#';
  const included = [
    'Free parking on-site',
    'Concessions & food trucks',
    'Athletic trainer at each field',
    'Live bracket updates app',
    'Photographer & video highlights',
    'Restrooms & changing rooms',
    'Player wristbands & lanyards',
    'Tournament shirts available',
  ];
  return (
    <Section title="Facilities">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, alignItems: 'stretch' }}>
        {/* Left: interactive map, rounded, single soccer-ball pin */}
        <VenueMap t={t} />

        {/* Right: venue details */}
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <div style={{ fontSize: 14.5, color: '#334155' }}>
            <b style={{ color: '#0f172a' }}>Heritage Park Sports Complex</b> · primary venue<br/>
            12345 Park Way, {t.city}, {t.state}
          </div>
          <div style={{ marginTop: 8, fontSize: 13, color: '#64748b', lineHeight: 1.5 }}>
            Some age groups may be assigned to nearby satellite fields — exact field
            assignments are published once the schedule is finalized.
          </div>
          <div style={{ marginTop: 14 }}>
            <FactItem k="Nearest airport" v="SAN — 8 mi" />
          </div>
          <a href={mapsHref} target="_blank" rel="noopener" className="ev-btn-ghost"
            style={{ marginTop: 'auto', alignSelf: 'flex-start',
              display: 'inline-flex', alignItems: 'center', gap: 7, textDecoration: 'none' }}>
            Open in Google Maps
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M7 17L17 7M9 7h8v8"/></svg>
          </a>
        </div>
      </div>

      {/* What's included */}
      <div style={{ marginTop: 24 }}>
        <h3 style={{
          fontSize: 15, fontWeight: 700, color: '#0f172a', margin: '0 0 12',
          fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em',
        }}>What's included</h3>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px 24px' }}>
          {included.map(i => (
            <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 14, color: '#334155' }}>
              <span style={{ color: '#15803d', display: 'flex' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12"/>
                </svg>
              </span>
              {i}
            </div>
          ))}
        </div>
      </div>
    </Section>
  );
}

function FactItem({ k, v }) {
  return (
    <div style={{ padding: 10, background: '#f8fafc', borderRadius: 10 }}>
      <div style={{ fontSize: 11, color: '#94a3b8', fontWeight: 600,
        textTransform: 'uppercase', letterSpacing: '.06em' }}>{k}</div>
      <div style={{ fontSize: 14, color: '#0f172a', fontWeight: 600, marginTop: 2 }}>{v}</div>
    </div>
  );
}

// ── Host ───────────────────────────────────────────────────

// ── Reviews ────────────────────────────────────────────────
function Reviews({ t }) {
  const reviews = [
    { name: 'Marco D.',       role: 'U14 Boys coach',  rating: 5, date: '2 weeks ago',
      text: "Hands-down the best-run tournament we've been to this year. Bracket play started on time, every game. Refs were sharp." },
    { name: 'Sarah K.',       role: 'Director, FC Pulse', rating: 5, date: '1 month ago',
      text: "Brought four teams, all four had great competition. Field quality was excellent. Already signed up for next year." },
    { name: 'James W.',       role: 'U12 Girls coach', rating: 4, date: '2 months ago',
      text: "Solid event with good organization. Concessions could be improved, but the soccer was top-notch." },
    { name: 'Priya N.',       role: 'Parent',          rating: 5, date: '3 months ago',
      text: "Loved how welcoming the volunteers were. Kids had a blast, families had things to do between games." },
  ];

  const breakdown = [
    { label: 'Field quality',  value: 4.9 },
    { label: 'Organization',   value: 4.8 },
    { label: 'Competition',    value: 4.9 },
    { label: 'Communication',  value: 4.6 },
    { label: 'Value',          value: 4.5 },
  ];

  // Time-based review display: upcoming events borrow reviews from the
  // parent/umbrella tournament; concluded events prompt attendees to review.
  const now = new Date();
  const upcoming = new Date(t.dateStart) > now;
  const concluded = new Date(t.dateEnd) < now;

  return (
    <Section title={
      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 10 }}>
        <Star size={20}/>
        <b style={{ color: '#0f172a' }}>{t.rating}</b>
        <span style={{ color: '#94a3b8', fontWeight: 500, fontSize: 16 }}>· {t.reviews} reviews</span>
      </span>
    }>
      {upcoming && (
        <div style={{
          marginBottom: 20, padding: '12px 14px',
          background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 12,
          display: 'flex', alignItems: 'center', gap: 11,
          fontSize: 13.5, color: '#475569', lineHeight: 1.5,
        }}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#64748b"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
            <circle cx="12" cy="12" r="9"/><path d="M12 8h.01M11 12h1v4h1"/>
          </svg>
          <span>This event hasn't happened yet — the reviews below are carried over from{' '}
            <b style={{ color: '#0f172a' }}>past editions of this tournament</b>.</span>
        </div>
      )}

      {concluded && (
        <div style={{
          marginBottom: 20, padding: '14px 16px',
          background: ACCENT, borderRadius: 12,
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          gap: 14, flexWrap: 'wrap', color: '#fff',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="#fff" stroke="#fff"
              strokeWidth="2" strokeLinejoin="round" strokeLinecap="round" style={{ flexShrink: 0 }}>
              <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
            </svg>
            <div>
              <div style={{ fontWeight: 800, fontSize: 15,
                fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif" }}>
                Were you at {t.name}?
              </div>
              <div style={{ fontSize: 12.5, opacity: .92, marginTop: 1 }}>
                Tell other coaches and parents how the weekend actually went.
              </div>
            </div>
          </div>
          <button style={{
            background: '#fff', color: ACCENT, border: 0,
            padding: '10px 18px', borderRadius: 10,
            fontSize: 13.5, fontWeight: 800, cursor: 'pointer',
            fontFamily: 'inherit', whiteSpace: 'nowrap', flexShrink: 0,
          }}>
            Write a review
          </button>
        </div>
      )}

      <div style={{
        display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24,
      }}>
        {breakdown.map(b => (
          <div key={b.label}>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between',
              fontSize: 13.5, color: '#0f172a' }}>
              <span style={{ fontWeight: 600 }}>{b.label}</span>
              <span style={{ fontWeight: 700, fontFamily: "'Bricolage Grotesque', sans-serif" }}>{b.value.toFixed(1)}</span>
            </div>
            <div style={{ marginTop: 5, height: 4, background: '#e2e8f0', borderRadius: 999, overflow: 'hidden' }}>
              <div style={{ width: `${(b.value/5)*100}%`, height: '100%', background: '#0f172a', borderRadius: 999 }}/>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
        {reviews.map((r, i) => (
          <div key={i} style={{
            padding: 16, border: '1px solid #e2e8f0', borderRadius: 14,
            background: '#fff',
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <OrgAvatar name={r.name} size={36}/>
              <div>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a' }}>{r.name}</div>
                <div style={{ fontSize: 11.5, color: '#94a3b8' }}>{r.role}</div>
              </div>
            </div>
            <div style={{ marginTop: 10, display: 'flex', alignItems: 'center', gap: 8,
              fontSize: 12, color: '#94a3b8' }}>
              <span style={{ display: 'inline-flex', gap: 1 }}>
                {Array.from({ length: 5 }).map((_, j) => (
                  <svg key={j} width="12" height="12" viewBox="0 0 24 24" fill={j < r.rating ? '#f59e0b' : '#e2e8f0'} stroke={j < r.rating ? '#f59e0b' : '#e2e8f0'} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/></svg>
                ))}
              </span>
              <span>·</span>
              <span>{r.date}</span>
            </div>
            <p style={{ marginTop: 10, marginBottom: 0, fontSize: 13.5, color: '#334155',
              lineHeight: 1.55 }}>{r.text}</p>
          </div>
        ))}
      </div>
      <button className="ev-btn-ghost" style={{ marginTop: 18 }}>
        Show all {t.reviews} reviews
      </button>
    </Section>
  );
}

// Landing-page rating style (mirrors home.jsx <Stars/>): 5 stars with a
// half-star, bold Bricolage number, then "(N reviews)".
function StarRow({ rating, count, size = 14 }) {
  const full = Math.floor(rating);
  const hasHalf = rating - full >= 0.4 && rating - full < 0.9;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: size < 13 ? 5 : 8 }}>
      <span style={{ display: 'inline-flex', gap: 2 }}>
        {Array.from({ length: 5 }).map((_, i) => {
          const color = (i < full || (i === full && hasHalf)) ? '#f59e0b' : '#e2e8f0';
          return (
            <svg key={i} width={size} height={size} viewBox="0 0 24 24" fill={color} stroke={color}
              strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
            </svg>
          );
        })}
      </span>
      <span style={{ fontSize: size < 13 ? 12 : 13, fontWeight: 800, color: '#0f172a',
        fontFamily: "'Bricolage Grotesque', sans-serif", letterSpacing: '-0.01em' }}>
        {rating.toFixed(1)}
      </span>
      {count != null && (
        <span style={{ fontSize: 12, color: '#94a3b8', fontWeight: 600 }}>
          ({count.toLocaleString()} reviews)
        </span>
      )}
    </span>
  );
}

// Deterministic placeholder contact details derived from the host (the real
// values come from the client's Bubble data per event director).
function hostContact(t) {
  const slug = (t.host || 'events').toLowerCase().replace(/[^a-z0-9]+/g, '');
  const h = hashStr(t.host + t.id);
  const area = 200 + (h % 800);
  const pre = 200 + ((h * 3) % 800);
  const line = (h * 7) % 10000;
  return {
    phone: `(${area}) ${pre}-${String(line).padStart(4, '0')}`,
    email: `events@${slug}.com`,
  };
}

// Other events by the same organizer — prefer the org's own events, then fall
// back to same-region and the rest so the list is always populated.
function otherEventsByOrg(t, n = 3) {
  const all = window.TOURNAMENTS;
  const sameHost = all.filter(x => x.id !== t.id && x.host === t.host);
  const sameRegion = all.filter(x => x.id !== t.id && x.host !== t.host && x.region === t.region);
  const rest = all.filter(x => x.id !== t.id && x.host !== t.host && x.region !== t.region);
  return sameHost.concat(sameRegion, rest).slice(0, n);
}

// ── Floating contact panel ──────────────────────────────────
function ContactPanel({ t }) {
  const { phone, email } = hostContact(t);
  const others = otherEventsByOrg(t, 3);
  return (
    <div style={{
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16,
      padding: 20, boxShadow: '0 4px 20px rgba(15,23,42,.06)',
    }}>
      {/* Host */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <OrgAvatar name={t.host} size={44} />
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 10.5, color: '#94a3b8', fontWeight: 700,
            textTransform: 'uppercase', letterSpacing: '.06em' }}>Hosted by</div>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', marginTop: 1,
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em',
            whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {t.host}
          </div>
        </div>
      </div>

      {/* Host credibility — landing-page star style; "since 2014" removed */}
      <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', flexWrap: 'wrap',
        gap: '4px 10px', fontSize: 13, color: '#475569' }}>
        <StarRow rating={4.9} count={1240} />
        <span style={{ color: '#cbd5e1' }}>·</span>
        <span style={{ fontWeight: 600 }}>43 events</span>
      </div>

      {/* Direct contact info — phone & email, shown clearly up front */}
      <div style={{ marginTop: 14, display: 'grid', gap: 8 }}>
        {[
          { label: 'Call', value: phone, href: `tel:${phone.replace(/[^0-9]/g, '')}`,
            icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 01-2.18 2 19.79 19.79 0 01-8.63-3.07 19.5 19.5 0 01-6-6 19.79 19.79 0 01-3.07-8.67A2 2 0 014.11 2h3a2 2 0 012 1.72c.13.96.36 1.9.7 2.81a2 2 0 01-.45 2.11L8.09 9.91a16 16 0 006 6l1.27-1.27a2 2 0 012.11-.45c.9.34 1.85.57 2.81.7A2 2 0 0122 16.92z"/></svg>) },
          { label: 'Email', value: email, href: `mailto:${email}`,
            icon: (<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/></svg>) },
        ].map((c) => (
          <a key={c.label} href={c.href} className="ev-contact-row" style={{
            display: 'flex', alignItems: 'center', gap: 11, textDecoration: 'none', color: '#0f172a',
          }}>
            <span style={{
              width: 36, height: 36, borderRadius: 10, flexShrink: 0,
              background: '#f1f5f9', color: '#475569',
              display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            }}>{c.icon}</span>
            <span style={{ minWidth: 0 }}>
              <span style={{ display: 'block', fontSize: 10.5, color: '#94a3b8', fontWeight: 700,
                textTransform: 'uppercase', letterSpacing: '.06em' }}>{c.label}</span>
              <span style={{ display: 'block', fontSize: 14, fontWeight: 600,
                whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{c.value}</span>
            </span>
          </a>
        ))}
      </div>
      <p style={{ marginTop: 10, marginBottom: 0, fontSize: 13.5, color: '#475569', lineHeight: 1.55 }}>
        One of the longest-running tournament organizers in the {t.region.toLowerCase()}, known
        for tight schedules, fair brackets, and a weekend-long player experience. Most teams come
        back year after year.
      </p>

      {/* Other events by this organizer — stylized rating instead of price */}
      <div style={{ marginTop: 18 }}>
        <div style={{ fontSize: 11, fontWeight: 700, color: '#94a3b8',
          textTransform: 'uppercase', letterSpacing: '.06em', marginBottom: 8 }}>
          Other events by this organization
        </div>
        <div style={{ border: '1px solid #e2e8f0', borderRadius: 12, overflow: 'hidden' }}>
          {others.map((s, i) => (
            <a key={s.id} href={`event.html?id=${s.id}`} style={{
              display: 'grid', gridTemplateColumns: '40px 1fr', gap: 10, alignItems: 'center',
              textDecoration: 'none', padding: '10px 12px',
              borderTop: i === 0 ? 'none' : '1px solid #f1f5f9',
            }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 40, height: 40, borderRadius: 9, overflow: 'hidden', position: 'relative' }}>
                <CardArt scene={s.scene} logo={s.logo} style={{ position: 'absolute', inset: 0 }} />
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a',
                    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                    fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em' }}>
                    {s.name}
                  </span>
                  {s.featured && (
                    <span style={{
                      display: 'inline-flex', alignItems: 'center', gap: 3, flexShrink: 0,
                      background: '#fffbeb', color: '#b45309', border: '1px solid #fde68a',
                      padding: '1px 7px 1px 5px', borderRadius: 999,
                      fontSize: 9.5, fontWeight: 800, textTransform: 'uppercase', letterSpacing: '.04em',
                    }}>
                      <RoundedStar size={10} color="#f59e0b" /> Featured
                    </span>
                  )}
                </div>
                <div style={{ marginTop: 3, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <StarRow rating={s.rating} size={11} />
                  <span style={{ fontSize: 11.5, color: '#94a3b8' }}>{fmtDateRange(s.dateStart, s.dateEnd)}</span>
                </div>
              </div>
            </a>
          ))}
        </div>
      </div>

      {/* Primary: contact the host */}
      <button className="ev-btn-primary" style={{
        marginTop: 16, width: '100%', padding: '14px 18px', fontSize: 15,
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z"/>
        </svg>
        Contact host
      </button>
      <button className="ev-btn-ghost" style={{
        marginTop: 10, width: '100%', padding: '12px 18px',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 8,
      }}>
        Visit registration page
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M7 17L17 7M9 7h8v8"/>
        </svg>
      </button>
      {/* Infotip — icon + pastel background */}
      <div style={{
        marginTop: 14, display: 'flex', alignItems: 'flex-start', gap: 10,
        padding: '12px 14px', background: '#eff6ff', border: '1px solid #dbeafe',
        borderRadius: 12,
      }}>
        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#2563eb"
          strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
          style={{ flexShrink: 0, marginTop: 1 }}>
          <circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/>
        </svg>
        <div style={{ fontSize: 13, color: '#1e3a5f', lineHeight: 1.5 }}>
          Questions about brackets, housing, or schedule? The event director usually replies within a day.
        </div>
      </div>
    </div>
  );
}

// ── Other events by this organization ──────────────────────
function OrgEvents({ t }) {
  // Prefer the organizer's own other events; fall back to same-region, then the
  // rest, so the section is always populated.
  const sameHost = window.TOURNAMENTS.filter(x => x.id !== t.id && x.host === t.host);
  const sameRegion = window.TOURNAMENTS.filter(x => x.id !== t.id && x.host !== t.host && x.region === t.region);
  const rest = window.TOURNAMENTS.filter(x => x.id !== t.id && x.host !== t.host && x.region !== t.region);
  const others = sameHost.concat(sameRegion, rest).slice(0, 3);

  const statBadge = (children) => (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      background: '#fff', border: '1px solid #e2e8f0', borderRadius: 999,
      padding: '4px 10px', fontSize: 12, fontWeight: 700, color: '#0f172a',
    }}>{children}</span>
  );

  return (
    <Section title="Other events by this organization">
      <div style={{
        background: '#fff', border: '1px solid #e2e8f0', borderRadius: 16, overflow: 'hidden',
      }}>
        {/* Org credibility header — gives new/unreviewed events a track record */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 14, flexWrap: 'wrap',
          padding: '16px 18px', borderBottom: '1px solid #f1f5f9',
          background: 'linear-gradient(180deg, #f8fafc, #fff)',
        }}>
          <OrgAvatar name={t.host} size={48} />
          <div style={{ minWidth: 0, flex: 1 }}>
            <div style={{
              fontSize: 16, fontWeight: 700, color: '#0f172a',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em',
            }}>{t.host}</div>
            <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              {statBadge('43 events hosted')}
              {statBadge(<><Star size={12}/> 4.9 · 1,240 reviews</>)}
            </div>
          </div>
          <a href="#" className="ev-btn-ghost" style={{
            display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13, padding: '9px 14px',
          }}>
            View organizer
            <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
          </a>
        </div>

        {/* Event rows */}
        <div>
          {others.map((s, i) => (
            <a key={s.id} href={`event.html?id=${s.id}`} style={{
              display: 'grid', gridTemplateColumns: '64px 1fr auto', gap: 14,
              alignItems: 'center', textDecoration: 'none',
              padding: '12px 18px',
              borderTop: i === 0 ? 'none' : '1px solid #f1f5f9',
            }}
              onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'}
              onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}>
              <div style={{ width: 64, height: 48, borderRadius: 10, overflow: 'hidden', position: 'relative' }}>
                <CardArt scene={s.scene} logo={s.logo} style={{ position: 'absolute', inset: 0 }}/>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 700, color: '#0f172a',
                  whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
                  fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em' }}>
                  {s.name}
                </div>
                <div style={{ fontSize: 12.5, color: '#64748b', marginTop: 2,
                  display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                  <span>{fmtDateRange(s.dateStart, s.dateEnd)}</span>
                  <span style={{ color: '#cbd5e1' }}>·</span>
                  <span>{s.city}, {s.state}</span>
                  <span style={{ color: '#cbd5e1' }}>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <Star size={11}/> {s.rating}
                  </span>
                </div>
              </div>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
                <span style={{
                  fontSize: 12, fontWeight: 700,
                  color: s.status === 'Open' ? '#15803d' : '#94a3b8',
                  background: s.status === 'Open' ? '#dcfce7' : '#f1f5f9',
                  padding: '3px 9px', borderRadius: 999,
                }}>{s.status === 'Open' ? 'Open' : 'Closed'}</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#cbd5e1"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M9 18l6-6-6-6"/></svg>
              </div>
            </a>
          ))}
        </div>
      </div>
    </Section>
  );
}

// ── Section wrapper ────────────────────────────────────────
function Section({ title, children }) {
  return (
    <section style={{ marginTop: 28 }}>
      <h2 style={{
        fontSize: 22, fontWeight: 700, color: '#0f172a',
        letterSpacing: '-0.02em', marginBottom: 14,
        fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
      }}>{title}</h2>
      {children}
    </section>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
