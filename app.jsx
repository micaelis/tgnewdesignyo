// app.jsx — main App composition + filtering logic

const TWEAK_DEFAULTS = /*EDITMODE-BEGIN*/{
  "searchStyle": "bar",
  "pinStyle": "price",
  "density": "hybrid",
  "featuredStyle": "subtle",
  "accent": "#dc2626"
} /*EDITMODE-END*/;

const ACCENT_OPTIONS = ['#dc2626', '#0f766e', '#1d4ed8', '#7c2d12'];

function fmtDateRange(start, end) {
  if (!start) return '';
  const s = new Date(start);
  const e = end ? new Date(end) : s;
  const fmt = (d) => d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  if (s.getMonth() === e.getMonth() && s.getFullYear() === e.getFullYear()) {
    return `${fmt(s).split(' ')[0]} ${s.getDate()}–${e.getDate()}`;
  }
  return `${fmt(s)} – ${fmt(e)}`;
}

function App() {
  const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
  const [filters, setFilters] = React.useState({
    query: '',
    dateStart: '', dateEnd: '',
    ages: [], genders: [], levels: [], formats: [], regions: [], surfaces: [],
    openOnly: false
  });
  const [panelOpen, setPanelOpen] = React.useState(false);
  const [panelFocus, setPanelFocus] = React.useState('all');
  const [activeId, setActiveId] = React.useState(null);
  const [hoverId, setHoverId] = React.useState(null);
  const [mapFullscreen, setMapFullscreen] = React.useState(false);
  const [mapCollapsed, setMapCollapsed] = React.useState(false);
  const [sort, setSort] = React.useState('recommended');
  const [viewMode, setViewMode] = React.useState('list'); // 'list' | 'grid'
  const [page, setPage] = React.useState(1);
  const PAGE_SIZE = 10;

  const results = applyFilters(window.TOURNAMENTS, filters, sort);

  // Reset page when filters/sort/view change
  React.useEffect(() => {setPage(1);}, [filters, sort, viewMode]);

  const pageCount = Math.max(1, Math.ceil(results.length / PAGE_SIZE));
  const pagedResults = viewMode === 'list' || viewMode === 'grid' ?
  results.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE) :
  results;

  const activeFilterCount =
  (filters.dateStart || filters.dateEnd ? 1 : 0) +
  filters.ages.length + filters.genders.length + filters.levels.length +
  filters.formats.length + filters.regions.length + (filters.surfaces?.length || 0) + (
  filters.openOnly ? 1 : 0);

  function openPanel(focus) {setPanelFocus(focus);setPanelOpen(true);}
  function clearFilters() {
    setFilters({ query: '', dateStart: '', dateEnd: '',
      ages: [], genders: [], levels: [], formats: [], regions: [], surfaces: [], openOnly: false });
  }
  function updateFilter(patch) {
    setFilters((f) => ({ ...f, ...patch }));
  }

  // Sync to URL hash for fun
  React.useEffect(() => {
    if (activeId) {
      const el = document.querySelector(`[data-card-id="${activeId}"]`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    }
  }, [activeId]);

  // Give the sticky filter bar a slight background tint once the page scrolls.
  const [scrolled, setScrolled] = React.useState(false);
  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#eef2f9',
      backgroundImage:
        // soft aurora colour blobs (dots now live inside specific sections)
        'radial-gradient(1040px 640px at -4% -14%, rgba(220,38,38,.13), transparent 56%), ' +
        'radial-gradient(980px 600px at 104% -8%, rgba(0,77,255,.12), transparent 56%), ' +
        'radial-gradient(820px 820px at 100% 50%, rgba(245,158,11,.09), transparent 60%), ' +
        'radial-gradient(1000px 900px at 40% 126%, rgba(124,58,237,.08), transparent 60%)',
      backgroundAttachment: 'fixed',
      backgroundRepeat: 'no-repeat',
      fontFamily: 'Inter, ui-sans-serif, system-ui, -apple-system, sans-serif',
      color: '#0f172a'
    }}>
      <TopBar accent={t.accent} />

      <div style={{
        position: 'sticky', top: 0, zIndex: 50,
        background: scrolled ? '#eaeff6' : '#f8fafc',
        borderBottom: `1px solid ${scrolled ? '#d3dde9' : 'transparent'}`,
        transition: 'background .2s ease, border-color .2s ease'
      }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px' }}>
          <FilterBar
            values={filters}
            onOpen={openPanel}
            onClear={clearFilters}
            activeFilterCount={activeFilterCount}
            searchStyle={t.searchStyle}
            accent={t.accent}
            onChangeQuick={updateFilter} />

        </div>
      </div>

      <main style={{ maxWidth: 1280, margin: '0 auto', padding: '30px 24px 40px' }}>
        <div style={{
          display: 'grid',
          gridTemplateColumns: mapFullscreen ?
          '1fr' :
          mapCollapsed ?
          '1fr' :
          'minmax(0, 1fr) 420px',
          gap: 60,
          alignItems: 'flex-start'
        }}>
          {!mapFullscreen &&
          <div>
              <ResultsHeader
              count={results.length}
              sort={sort}
              onSort={setSort}
              accent={t.accent}
              mapCollapsed={mapCollapsed}
              onToggleMap={() => setMapCollapsed((v) => !v)}
              viewMode={viewMode}
              onViewMode={setViewMode} />

              {/* Handpicked strip — grid view keeps it at the top */}
              {viewMode === 'grid' && !filters.query && activeFilterCount === 0 &&
            <RecommendedStrip tournaments={window.TOURNAMENTS} accent={t.accent}
            onClick={(id) => {window.location.href = `event.html?id=${id}`;}} />
            }

              {viewMode === 'list' ?
            <>
                  {/* Sponsored post — moved to the top, above Handpicked */}
                  {page === 1 && results.length > 0 &&
                <SponsoredBanner accent={t.accent} />
              }
                  <div style={{
                display: 'flex', flexDirection: 'column',
                gap: t.density === 'compact' ? 8 : 11,
                marginTop: 18
              }}>
                    {pagedResults.map((tn, i) =>
                <React.Fragment key={tn.id}>
                        <div data-card-id={tn.id}>
                          <TournamentCard t={tn}
                    density={t.density}
                    featuredStyle={t.featuredStyle}
                    isActive={activeId === tn.id}
                    onHover={setHoverId}
                    onLeave={() => setHoverId(null)}
                    onClick={(id) => {window.location.href = `event.html?id=${id}`;}}
                    accent={t.accent}
                    rank={page === 1 && i < 3 ? i + 1 : null} />
                        </div>
                        {/* Handpicked for you — directly below the three featured events */}
                        {page === 1 && i === 2 && !filters.query && activeFilterCount === 0 &&
                  <RecommendedStrip tournaments={window.TOURNAMENTS} accent={t.accent}
                  onClick={(id) => {window.location.href = `event.html?id=${id}`;}} />
                  }
                      </React.Fragment>
                )}
                    {results.length === 0 &&
                <EmptyState onReset={clearFilters} />
                }
                  </div>
                  {results.length > 0 &&
              <Pagination page={page} pageCount={pageCount}
              total={results.length} pageSize={PAGE_SIZE}
              onPage={setPage} accent={t.accent} />
              }
                </> :

            <GridBoard results={pagedResults} accent={t.accent}
            activeId={activeId} setActiveId={setActiveId}
            setHoverId={setHoverId}
            page={page} />
            }
              {viewMode === 'grid' && results.length > 0 &&
            <Pagination page={page} pageCount={pageCount}
            total={results.length} pageSize={PAGE_SIZE}
            onPage={setPage} accent={t.accent} />
            }
            </div>
          }

          {!mapCollapsed &&
          <div style={{
            position: mapFullscreen ? 'fixed' : 'sticky',
            top: mapFullscreen ? 0 : 100,
            right: mapFullscreen ? 0 : 'auto',
            left: mapFullscreen ? 0 : 'auto',
            bottom: mapFullscreen ? 0 : 'auto',
            height: mapFullscreen ? '100vh' : 'calc(100vh - 120px)',
            width: mapFullscreen ? '100vw' : 'auto',
            zIndex: mapFullscreen ? 200 : 1,
            background: '#fff',
            borderRadius: mapFullscreen ? 0 : 16,
            overflow: 'hidden',
            border: mapFullscreen ? 'none' : '1px solid #e2e8f0'
          }}>
              <SearchMap
              tournaments={results}
              activeId={activeId}
              hoverId={hoverId}
              onActiveChange={setActiveId}
              accent={t.accent}
              fullscreen={mapFullscreen}
              onToggleFullscreen={() => setMapFullscreen((v) => !v)}
              onCollapse={() => setMapCollapsed(true)}
              viewportNonce={mapFullscreen ? 'fs' : 'split'} />
            
            </div>
          }

          {/* Floating Show-map pill when collapsed — anchored bottom-right, out of the way */}
          {mapCollapsed && !mapFullscreen &&
          <button onClick={() => setMapCollapsed(false)} style={{
            position: 'fixed', bottom: 22, right: 22,
            zIndex: 80,
            background: '#0f172a', color: '#fff', border: 0,
            borderRadius: 12, padding: '10px 14px',
            fontSize: 12.5, fontWeight: 600, cursor: 'pointer',
            boxShadow: '0 10px 30px rgba(15,23,42,.28)',
            display: 'flex', alignItems: 'center', gap: 7,
            fontFamily: 'inherit'
          }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M9 5L3 7v12l6-2 6 2 6-2V5l-6 2-6-2z" strokeLinejoin="round" />
                <path d="M9 5v12M15 7v12" />
              </svg>
              Show map
            </button>
          }
        </div>
      </main>

      <Footer accent={t.accent} />

      <FilterPanel
        open={panelOpen}
        focus={panelFocus}
        values={filters}
        onChange={updateFilter}
        onClose={() => setPanelOpen(false)}
        onReset={clearFilters}
        resultCount={results.length} />
      

      <TweaksPanel>
        <TweakSection label="Search bar" />
        <TweakRadio label="Style" value={t.searchStyle}
        options={[{ value: 'bar', label: 'Chip bar' }, { value: 'command', label: 'Command' }]}
        onChange={(v) => setTweak('searchStyle', v)} />

        <TweakSection label="Map pins" />
        <TweakRadio label="Pin style" value={t.pinStyle}
        options={[{ value: 'price', label: 'Price tag' }, { value: 'icon', label: 'Icon' }]}
        onChange={(v) => setTweak('pinStyle', v)} />

        <TweakSection label="Result cards" />
        <TweakRadio label="Density" value={t.density}
        options={[{ value: 'compact', label: 'Compact' }, { value: 'hybrid', label: 'Hybrid' }, { value: 'image-led', label: 'Image-led' }]}
        onChange={(v) => setTweak('density', v)} />
        <TweakRadio label="Featured" value={t.featuredStyle}
        options={[{ value: 'subtle', label: 'Subtle' }, { value: 'bold', label: 'Bold' }]}
        onChange={(v) => setTweak('featuredStyle', v)} />

        <TweakSection label="Theme" />
        <TweakColor label="Accent" value={t.accent}
        options={ACCENT_OPTIONS}
        onChange={(v) => setTweak('accent', v)} />
      </TweaksPanel>
    </div>);

}

function Footer({ accent }) {
  const cols = [
    { title: 'Explore', links: ['Find events', 'Host an event', 'For coaches', 'Reviews'] },
    { title: 'Company', links: ['About us', 'Careers', 'Press', 'Contact'] },
    { title: 'Resources', links: ['Help center', 'Travel & hotels', 'Guides', 'FAQ'] }
  ];
  const social = [
    <path key="g" d="M2 12h20M12 2a15 15 0 010 20M12 2a15 15 0 000 20" />,
    <path key="m" d="M4 6h16v12H4zM4 7l8 6 8-6" />,
    <path key="s" d="M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z" />
  ];
  return (
    <footer style={{ background: '#0f172a', color: '#94a3b8', marginTop: 8 }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '46px 24px 28px' }}>
        <div style={{ display: 'flex', gap: 40, flexWrap: 'wrap', justifyContent: 'space-between' }}>
          <div style={{ maxWidth: 300 }}>
            <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
              <span style={{
                width: 34, height: 34, borderRadius: 9,
                background: `linear-gradient(135deg, ${accent} 0%, #b91c1c 100%)`,
                display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                color: '#fff', fontWeight: 800, fontSize: 14,
                fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
              }}>TG</span>
              <span style={{ color: '#fff', fontWeight: 800, fontSize: 17, letterSpacing: '-0.01em',
                fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif" }}>Tournament&nbsp;Guru</span>
            </div>
            <p style={{ marginTop: 14, marginBottom: 0, fontSize: 13.5, lineHeight: 1.6, color: '#94a3b8' }}>
              Every tournament, reviewed by the coaches and parents who actually showed up.
            </p>
            <div style={{ marginTop: 18, display: 'flex', gap: 10 }}>
              {social.map((icon, i) =>
                <a key={i} href="#" aria-label="social" style={{
                  width: 34, height: 34, borderRadius: '50%',
                  background: 'rgba(255,255,255,.06)', border: '1px solid rgba(255,255,255,.1)',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#cbd5e1'
                }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                    strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{icon}</svg>
                </a>
              )}
            </div>
          </div>
          <div style={{ display: 'flex', gap: 52, flexWrap: 'wrap' }}>
            {cols.map((col) =>
              <div key={col.title}>
                <div style={{ color: '#fff', fontWeight: 700, fontSize: 13, marginBottom: 13,
                  letterSpacing: '.02em' }}>{col.title}</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {col.links.map((l) =>
                    <a key={l} href="#" style={{ color: '#94a3b8', fontSize: 13, textDecoration: 'none' }}
                      onMouseEnter={(e) => e.currentTarget.style.color = '#fff'}
                      onMouseLeave={(e) => e.currentTarget.style.color = '#94a3b8'}>{l}</a>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
        <div style={{
          marginTop: 38, paddingTop: 20, borderTop: '1px solid rgba(255,255,255,.1)',
          display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, fontSize: 12.5
        }}>
          <span>© 2026 Tournament Guru. All rights reserved.</span>
          <div style={{ display: 'flex', gap: 18 }}>
            <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Privacy</a>
            <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Terms</a>
            <a href="#" style={{ color: '#94a3b8', textDecoration: 'none' }}>Cookies</a>
          </div>
        </div>
      </div>
    </footer>);

}

function TopBar({ accent }) {
  return (
    <header style={{
      borderBottom: '1px solid #e2e8f0',
      background: '#fff'
    }}>
      <div style={{
        maxWidth: 1280, margin: '0 auto',
        padding: '14px 24px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 24
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 36 }}>
          <Logo accent={accent} />
          <nav style={{ display: 'flex', gap: 22 }}>
            {['Find Events', 'Host an Event', 'Coaches', 'Reviews', 'Resources'].map((n, i) =>
            <a key={n} href="#" style={{
              fontSize: 13.5, color: i === 0 ? '#0f172a' : '#475569',
              fontWeight: i === 0 ? 700 : 500,
              textDecoration: 'none',
              position: 'relative',
              paddingBottom: 6,
              borderBottom: i === 0 ? `2px solid ${accent}` : '2px solid transparent'
            }}>{n}</a>
            )}
          </nav>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <div style={{
            display: 'flex', alignItems: 'center', gap: 9,
            padding: '6px 12px 6px 6px',
            border: '1px solid #e2e8f0', borderRadius: 999
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: '50%',
              background: 'linear-gradient(135deg, #fb923c, #dc2626)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              color: '#fff', fontSize: 11, fontWeight: 700
            }}>FL</div>
            <div style={{ fontSize: 12 }}>
              <div style={{ color: '#0f172a', fontWeight: 600, lineHeight: 1.1 }}>Franco</div>
              <div style={{ color: '#94a3b8', fontSize: 10.5 }}>Coach</div>
            </div>
          </div>
        </div>
      </div>
    </header>);

}

function Logo({ accent }) {
  return (
    <a href="home.html" style={{
      display: 'flex', alignItems: 'center', gap: 0,
      textDecoration: 'none'
    }}>
      <img src="tg-logo.svg" alt="Tournament Guru"
      style={{ height: 42, width: 'auto', display: 'block' }} />
    </a>);

}

// Hand-drawn marker swipe behind a key phrase (translucent so text stays legible)
const HighlightSwipe = ({ children }) => (
  <span style={{ position: 'relative', display: 'inline-block' }}>
    <svg viewBox="0 0 200 44" preserveAspectRatio="none" aria-hidden="true"
      style={{ position: 'absolute', left: '-3%', top: '-6%', width: '106%', height: '112%', zIndex: 0 }}>
      <path d="M6,26 C44,12 96,30 148,16 C176,9 194,20 197,14 C198,30 196,36 190,38 C150,46 104,28 58,38 C34,43 10,34 4,38 C2,32 2,30 6,26 Z"
        fill="rgba(59,130,246,0.5)" />
    </svg>
    <span style={{ position: 'relative', zIndex: 1 }}>{children}</span>
  </span>
);

// Round-background stat label (Fireflies: "labels with round colored backgrounds")
function StatBadge({ icon, value, label, tint }) {
  return (
    <div style={{
      display: 'inline-flex', alignItems: 'center', gap: 10,
      background: tint.bg, border: `1px solid ${tint.border}`,
      borderRadius: 999, padding: '7px 16px 7px 8px'
    }}>
      <span style={{
        width: 30, height: 30, borderRadius: 999,
        background: tint.iconBg, color: '#fff',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0
      }}>{icon}</span>
      <span style={{ display: 'inline-flex', alignItems: 'baseline', gap: 5 }}>
        <b style={{
          fontSize: 15, fontWeight: 800, color: '#0f172a',
          letterSpacing: '-0.02em',
          fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
        }}>{value}</b>
        <span style={{ fontSize: 13, color: '#0f172a', fontWeight: 600 }}>{label}</span>
      </span>
    </div>);

}

function ResultsHeader({ count, sort, onSort, accent, mapCollapsed, onToggleMap, viewMode, onViewMode }) {
  return (
    <div>
      <div style={{ paddingBottom: 2 }}>
          <h1 style={{
            fontSize: 37, fontWeight: 800, letterSpacing: '-0.025em',
            color: '#0f172a', margin: 0, lineHeight: 1.08,
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
          }}>
            Find your next <span style={{ color: accent }}>tournament</span>
          </h1>
          <p style={{
            margin: '12px 0 0',
            fontSize: 17, lineHeight: 1.5, color: '#0f172a',
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
          }}>
            The fields, the refs, the hotels, the whole weekend — see how the tournament{' '}
            <HighlightSwipe><b style={{ color: '#0f172a', fontWeight: 600 }}>actually went</b></HighlightSwipe>, straight from the coaches and parents who showed up.
          </p>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap', marginTop: 18
        }}>
          <StatBadge
            value="500+" label="tournaments"
            tint={{ bg: '#fff1f2', iconBg: accent, border: '#fecdd3' }}
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"><path d="M6 9H4.5a2.5 2.5 0 010-5H6M18 9h1.5a2.5 2.5 0 000-5H18M6 4h12v5a6 6 0 01-12 0V4zM12 15v4M8 21h8" /></svg>} />
          <StatBadge
            value="12,400" label="reviews"
            tint={{ bg: '#d6e3fb', iconBg: '#004dff', border: '#a9c5f2' }}
            icon={<svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z" /></svg>} />
        </div>
      </div>

      <div style={{
        marginTop: 28,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        gap: 14, flexWrap: 'wrap',
        background: '#fff',
        border: '1px solid #e2e8f0',
        borderRadius: 12,
        padding: '10px 14px'
      }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 9 }}>
          <span style={{
            fontSize: 16, fontWeight: 800, color: accent,
            letterSpacing: '-0.01em', lineHeight: 1,
            fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
            background: `${accent}14`, border: `1px solid ${accent}29`,
            borderRadius: 9, padding: '4px 11px'
          }}>{count}</span>
          <span style={{
            fontSize: 12.5, fontWeight: 700, color: '#64748b',
            textTransform: 'uppercase', letterSpacing: '.05em'
          }}>tournaments</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
          <ViewToggle value={viewMode} onChange={onViewMode} accent={accent} />

          <button onClick={onToggleMap} style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: mapCollapsed ? '#0f172a' : '#fff',
            color: mapCollapsed ? '#fff' : '#0f172a',
            border: `1px solid ${mapCollapsed ? '#0f172a' : '#e2e8f0'}`,
            borderRadius: 10, padding: '7px 12px',
            fontSize: 12.5, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit',
            whiteSpace: 'nowrap'
          }} title={mapCollapsed ? 'Show map' : 'Hide map'}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M9 5L3 7v12l6-2 6 2 6-2V5l-6 2-6-2z" strokeLinejoin="round" />
              <path d="M9 5v12M15 7v12" />
            </svg>
            {mapCollapsed ? 'Show map' : 'Hide map'}
          </button>

          <span style={{ width: 1, height: 22, background: '#e2e8f0' }} />

          <label style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            fontSize: 12, color: '#94a3b8', fontWeight: 600,
            whiteSpace: 'nowrap'
          }}>
            Sort by
            <select value={sort} onChange={(e) => onSort(e.target.value)}
            style={{
              background: '#fff', border: '1px solid #e2e8f0',
              borderRadius: 10, padding: '7px 30px 7px 12px', fontSize: 13,
              fontFamily: 'inherit', color: '#0f172a', fontWeight: 600,
              cursor: 'pointer',
              appearance: 'none', WebkitAppearance: 'none',
              backgroundImage: "url(\"data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.4' stroke-linecap='round' stroke-linejoin='round'><polyline points='6 9 12 15 18 9'/></svg>\")",
              backgroundRepeat: 'no-repeat',
              backgroundPosition: 'right 10px center'
            }}>
              <option value="recommended">Recommended</option>
              <option value="date">Date · soonest</option>
              <option value="rating">Highest rated</option>
              <option value="teams">Most teams</option>
            </select>
          </label>
        </div>
      </div>
    </div>);

}

function RecommendedStrip({ tournaments, accent, onClick }) {
  const recs = tournaments.filter((t) => t.rating >= 4.6).slice(0, 8);
  const PER_PAGE = 4;
  const pageCount = Math.max(1, Math.ceil(recs.length / PER_PAGE));
  const [page, setPage] = React.useState(0);
  const safePage = Math.min(page, pageCount - 1);
  const slice = recs.slice(safePage * PER_PAGE, safePage * PER_PAGE + PER_PAGE);

  const arrowBtn = (dir) => {
    const disabled = dir === -1 ? safePage === 0 : safePage >= pageCount - 1;
    return (
      <button onClick={() => !disabled && setPage(safePage + dir)}
      disabled={disabled}
      aria-label={dir < 0 ? 'Previous' : 'Next'}
      onMouseEnter={(e) => { if (!disabled) { e.currentTarget.style.background = accent; e.currentTarget.style.borderColor = accent; } }}
      onMouseLeave={(e) => { if (!disabled) { e.currentTarget.style.background = '#0f172a'; e.currentTarget.style.borderColor = '#0f172a'; } }}
      style={{
        width: 34, height: 30, borderRadius: 9,
        border: `1.5px solid ${disabled ? '#e2e8f0' : '#0f172a'}`,
        background: disabled ? '#fff' : '#0f172a',
        color: disabled ? '#cbd5e1' : '#fff',
        cursor: disabled ? 'not-allowed' : 'pointer',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
        fontFamily: 'inherit', padding: 0,
        transition: 'background .14s ease, border-color .14s ease'
      }}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
        strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
          {dir < 0 ? <polyline points="15 18 9 12 15 6" /> : <polyline points="9 18 15 12 9 6" />}
        </svg>
      </button>);

  };

  return (
    <div style={{
      marginTop: 16,
      background: 'linear-gradient(135deg, #eef2ff 0%, #faf5ff 100%)',
      border: '1px solid #c7d2fe',
      borderRadius: 16,
      padding: '16px 18px 18px',
      overflow: 'hidden',
      position: 'relative',
      boxShadow: '0 14px 32px -16px rgba(79,70,229,.45)'
    }}>
      {/* faded-edge dot texture (section-scoped) */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 0,
        backgroundImage: 'radial-gradient(rgba(79,70,229,.18) 1px, transparent 1.6px)',
        backgroundSize: '22px 22px',
        WebkitMaskImage: 'radial-gradient(ellipse 78% 82% at 50% 42%, #000 32%, transparent 80%)',
        maskImage: 'radial-gradient(ellipse 78% 82% at 50% 42%, #000 32%, transparent 80%)'
      }} />
      <div style={{ position: 'relative', zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 11, minWidth: 0 }}>
          <span style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #818cf8 0%, #4f46e5 100%)', color: '#fff', flexShrink: 0,
            boxShadow: '0 6px 14px -3px rgba(79,70,229,.5)'
          }}>
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
              <path d="M13 2L3 14h7v8l10-12h-7V2z" strokeLinejoin="round" />
            </svg>
          </span>
          <div style={{ minWidth: 0 }}>
            <div style={{
              fontSize: 19, fontWeight: 800, color: '#0f172a', whiteSpace: 'nowrap',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em'
            }}>
              Handpicked for you
            </div>
            <div style={{ fontSize: 13, color: '#475569', fontWeight: 500, whiteSpace: 'nowrap',
              overflow: 'hidden', textOverflow: 'ellipsis', marginTop: 1 }}>
              Tuned to your profile, teams &amp; recent searches
            </div>
          </div>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {pageCount > 1 &&
          <>
              {arrowBtn(-1)}
              {arrowBtn(1)}
            </>
          }
        </div>
      </div>
      <div style={{
        position: 'relative', zIndex: 1,
        display: 'grid',
        gridTemplateColumns: `repeat(${PER_PAGE}, minmax(0, 1fr))`,
        gap: 10, marginTop: 14
      }}>
        {slice.map((t) =>
        <button key={t.id} onClick={() => onClick(t.id)}
        className="tg-card"
        style={{
          background: '#fff', border: '1px solid #e2e8f0', borderRadius: 12,
          padding: 0, cursor: 'pointer', textAlign: 'left', overflow: 'hidden',
          fontFamily: 'inherit'
        }}>
            <div style={{ height: 130, position: 'relative', overflow: 'hidden' }}>
              <CardArt scene={t.scene} logo={t.logo} style={{ position: 'absolute', inset: 0 }} />
            </div>
            <div style={{ padding: '10px 11px 11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ color: accent, fontSize: 11, fontWeight: 700, letterSpacing: '.04em',
                  textTransform: 'uppercase', fontFamily: 'ui-monospace, SFMono-Regular, Menlo, monospace' }}>
                  {fmtDateRange(t.dateStart, t.dateEnd)}
                </span>
                <Pill>{t.age[0]}–{t.age[t.age.length - 1]}</Pill>
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: '#0f172a', marginTop: 5,
              whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
              letterSpacing: '-0.01em'
            }}>
                {t.name}
              </div>
              <div style={{ fontSize: 11, color: '#64748b', marginTop: 2,
              overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                {t.city}, {t.state}
              </div>
            </div>
          </button>
        )}
      </div>
    </div>);

}

function EmptyState({ onReset }) {
  return (
    <div style={{
      background: '#fff', border: '1px dashed #cbd5e1', borderRadius: 16,
      padding: 40, textAlign: 'center'
    }}>
      <div style={{ fontSize: 32, marginBottom: 8 }}>🥅</div>
      <div style={{ fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
        No tournaments match those filters
      </div>
      <div style={{ fontSize: 13, color: '#64748b', marginTop: 4 }}>
        Try widening your age range, level, or region.
      </div>
      <button onClick={onReset} style={{
        marginTop: 14, background: '#0f172a', color: '#fff',
        border: 0, borderRadius: 10, padding: '9px 18px',
        fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit'
      }}>Clear filters</button>
    </div>);

}

// ── View toggle (List / Kanban) ────────────────────────────
function ViewToggle({ value, onChange, accent }) {
  const opts = [
  { v: 'list', label: 'List', icon:
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
        <line x1="8" y1="6" x2="21" y2="6" /><line x1="8" y1="12" x2="21" y2="12" /><line x1="8" y1="18" x2="21" y2="18" />
        <circle cx="4" cy="6" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="4" cy="12" r="1.2" fill="currentColor" stroke="none" />
        <circle cx="4" cy="18" r="1.2" fill="currentColor" stroke="none" />
      </svg>
  },
  { v: 'grid', label: 'Grid', icon:
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="7" rx="1.5" />
        <rect x="14" y="3" width="7" height="7" rx="1.5" />
        <rect x="3" y="14" width="7" height="7" rx="1.5" />
        <rect x="14" y="14" width="7" height="7" rx="1.5" />
      </svg>
  }];

  return (
    <div style={{
      display: 'inline-flex', background: '#fff',
      border: '1px solid #e2e8f0', borderRadius: 10, padding: 3, gap: 2
    }}>
      {opts.map((o) => {
        const active = value === o.v;
        return (
          <button key={o.v} onClick={() => onChange(o.v)}
          title={`${o.label} view`}
          style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: active ? '#0f172a' : 'transparent',
            color: active ? '#fff' : '#475569',
            border: 0, borderRadius: 7, padding: '5px 9px',
            fontSize: 12, fontWeight: 600, cursor: 'pointer',
            fontFamily: 'inherit',
            transition: 'background .15s, color .15s'
          }}>
            {o.icon}
            <span>{o.label}</span>
          </button>);

      })}
    </div>);

}

// ── Pagination ─────────────────────────────────────────────
function Pagination({ page, pageCount, total, pageSize, onPage, accent }) {
  if (pageCount <= 1) return null;
  const start = (page - 1) * pageSize + 1;
  const end = Math.min(page * pageSize, total);

  // Build a window of page numbers with ellipses
  const pages = [];
  const push = (p) => pages.push(p);
  if (pageCount <= 7) {
    for (let i = 1; i <= pageCount; i++) push(i);
  } else {
    push(1);
    if (page > 3) push('…');
    for (let i = Math.max(2, page - 1); i <= Math.min(pageCount - 1, page + 1); i++) push(i);
    if (page < pageCount - 2) push('…');
    push(pageCount);
  }

  const pageBtn = (label, p, opts = {}) => {
    const active = opts.active;
    const disabled = opts.disabled;
    return (
      <button key={opts.key ?? label} disabled={disabled}
      onClick={() => !disabled && p && onPage(p)}
      style={{
        minWidth: 36, height: 36, padding: '0 10px',
        background: active ? '#0f172a' : '#fff',
        color: disabled ? '#cbd5e1' : active ? '#fff' : '#0f172a',
        border: `1px solid ${active ? '#0f172a' : '#e2e8f0'}`,
        borderRadius: 10, fontSize: 13, fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        fontFamily: 'inherit',
        display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: 6
      }}>
        {label}
      </button>);

  };

  return (
    <div style={{
      marginTop: 24, paddingTop: 18, borderTop: '1px solid #e2e8f0',
      display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12,
      flexWrap: 'wrap'
    }}>
      <div style={{ fontSize: 12.5, color: '#64748b' }}>
        Showing <b style={{ color: '#0f172a' }}>{start}–{end}</b> of <b style={{ color: '#0f172a' }}>{total}</b> tournaments
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
        {pageBtn(
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="15 18 9 12 15 6" /></svg>
            Prev
          </span>,
          page - 1, { disabled: page === 1, key: 'prev' }
        )}
        {pages.map((p, i) =>
        p === '…' ?
        <span key={'e' + i} style={{ color: '#94a3b8', padding: '0 4px', fontSize: 13 }}>…</span> :
        pageBtn(p, p, { active: p === page, key: p })
        )}
        {pageBtn(
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            Next
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6" /></svg>
          </span>,
          page + 1, { disabled: page === pageCount, key: 'next' }
        )}
      </div>
    </div>);

}

// ── Grid view (tiles) ──────────────────────────────
function GridBoard({ results, activeId, setActiveId, setHoverId, accent, page }) {
  if (results.length === 0) return null;
  return (
    <div style={{
      marginTop: 18,
      display: 'grid',
      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
      gap: 14
    }}>
      {results.map((tn, i) =>
      <div key={tn.id} data-card-id={tn.id}>
          <GridCard t={tn}
        isActive={activeId === tn.id}
        onHover={setHoverId}
        onLeave={() => setHoverId(null)}
        onClick={(id) => {window.location.href = `event.html?id=${id}`;}}
        accent={accent}
        rank={page === 1 && i < 3 ? i + 1 : null} />
        </div>
      )}
    </div>);

}

function GridCard({ t, isActive, onClick, onHover, onLeave, accent, rank }) {
  const isFeatured = t.featured || rank && rank <= 3;
  const [saved, setSaved] = React.useState(false);
  const year = new Date(t.dateStart).getFullYear();
  return (
    <div
      className={`tg-card${isActive ? ' is-active' : ''}`}
      onMouseEnter={() => onHover && onHover(t.id)}
      onMouseLeave={() => onLeave && onLeave()}
      onClick={() => onClick(t.id)}
      style={{
        background: '#fff',
        border: `1px solid ${isFeatured ? `${accent}33` : '#e2e8f0'}`,
        borderRadius: 14, overflow: 'hidden', cursor: 'pointer',
        display: 'flex', flexDirection: 'column'
      }}>
      <div style={{ height: 132, position: 'relative' }}>
        <CardArt scene={t.scene} logo={t.logo} style={{ position: 'absolute', inset: 0 }} />
        {isFeatured &&
        <div style={{
          position: 'absolute', top: 10, left: 10,
          display: 'inline-flex', alignItems: 'center', gap: 5,
          background: `linear-gradient(135deg, ${accent} 0%, #b91c1c 100%)`,
          color: '#fff',
          fontSize: 9.5, fontWeight: 800, letterSpacing: '.07em', textTransform: 'uppercase',
          padding: '5px 10px 5px 7px', borderRadius: 8,
          boxShadow: `0 4px 12px -3px ${accent}80`,
          fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
        }}>
            <svg width="11" height="11" viewBox="0 0 24 24" fill="#fbbf24" stroke="#fbbf24"
          strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
              <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z" />
            </svg>
            Featured
          </div>
        }
        <button type="button"
          onClick={(e) => { e.stopPropagation(); setSaved((s) => !s); }}
          aria-label={saved ? 'Saved' : 'Save'}
          style={{
            position: 'absolute', top: 10, right: 10,
            width: 34, height: 34, borderRadius: '50%', border: 'none',
            background: saved ? accent : 'rgba(255,255,255,.92)',
            color: saved ? '#fff' : '#475569',
            backdropFilter: 'blur(4px)', WebkitBackdropFilter: 'blur(4px)',
            boxShadow: '0 4px 12px -2px rgba(15,23,42,.28)',
            cursor: 'pointer', display: 'inline-flex', alignItems: 'center', justifyContent: 'center'
          }}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill={saved ? '#fff' : 'none'} stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
          </svg>
        </button>
        {t.status === 'Closed' &&
        <div style={{
          position: 'absolute', inset: 0, background: 'rgba(15,23,42,.55)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          color: '#fff', fontSize: 12, fontWeight: 700, letterSpacing: '.08em',
          textTransform: 'uppercase'
        }}>Registration closed</div>
        }
      </div>
      <div style={{ padding: '11px 13px 13px', display: 'flex', flexDirection: 'column', flex: 1, minWidth: 0 }}>
        {/* Text date (no calendar styling) */}
        <div style={{
          display: 'inline-flex', alignItems: 'center', gap: 5,
          fontSize: 12, fontWeight: 700, color: '#64748b', letterSpacing: '.01em'
        }}>
          <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#64748b" strokeWidth="2">
            <rect x="3" y="5" width="18" height="16" rx="2" /><path d="M3 10h18M8 3v4M16 3v4" strokeLinecap="round" />
          </svg>
          {fmtDateRange(t.dateStart, t.dateEnd)}, {year}
        </div>
        <div style={{
          fontSize: 15, fontWeight: 700, color: '#0f172a', marginTop: 7,
          letterSpacing: '-0.015em', lineHeight: 1.2,
          fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'
        }}>{t.name}</div>
        <div style={{ marginTop: 7, display: 'flex', alignItems: 'center', gap: 6,
          minWidth: 0, fontSize: 12, color: '#475569' }}>
          <OrgAvatar name={t.host} size={18} />
          <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
            minWidth: 0, fontWeight: 500 }}>{t.host}</span>
        </div>
        <div style={{ marginTop: 5, display: 'inline-flex', alignItems: 'center', gap: 4,
          fontSize: 12, color: '#0f172a', fontWeight: 600 }}>
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <path d="M12 22s7-7.58 7-13a7 7 0 10-14 0c0 5.42 7 13 7 13z" />
            <circle cx="12" cy="9" r="2.5" />
          </svg>
          {t.city}, {t.state}
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 9 }}>
          <Pill>{t.age[0]}–{t.age[t.age.length - 1]}</Pill>
          <Pill>{t.format}</Pill>
          <Pill>{t.level}</Pill>
        </div>
        <div style={{ marginTop: 'auto', paddingTop: 11 }}>
          <div style={{
            display: 'inline-flex', alignItems: 'center', gap: 6,
            background: 'linear-gradient(135deg, #334155 0%, #0f172a 100%)',
            border: '1px solid rgba(255,255,255,.08)', borderRadius: 999,
            padding: '5px 11px 5px 9px',
            boxShadow: '0 4px 12px -4px rgba(15,23,42,.4), inset 0 1px 0 rgba(255,255,255,.14)'
          }}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#fbbf24" stroke="#fbbf24"
              strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round"
              style={{ filter: 'drop-shadow(0 0 4px rgba(251,191,36,.55))' }}>
              <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z" />
            </svg>
            <b style={{ fontSize: 13, fontWeight: 800, color: '#fff',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif", letterSpacing: '-0.01em' }}>{t.rating}</b>
            <span style={{ fontSize: 11.5, color: 'rgba(255,255,255,.65)', fontWeight: 700 }}>({t.reviews})</span>
          </div>
        </div>
      </div>
    </div>);

}

// ── Kanban board (grouped by month) ────────────────────────
function KanbanBoard({ results, density, featuredStyle, activeId, setActiveId, accent }) {
  // group by YYYY-MM
  const groups = {};
  results.forEach((t) => {
    const key = t.dateStart.slice(0, 7);
    (groups[key] = groups[key] || []).push(t);
  });
  const keys = Object.keys(groups).sort();
  const fmt = (k) => {
    const [y, m] = k.split('-');
    return new Date(+y, +m - 1, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  return (
    <div style={{
      marginTop: 18,
      display: 'grid',
      gridAutoFlow: 'column',
      gridAutoColumns: 'minmax(290px, 1fr)',
      gap: 14,
      overflowX: 'auto',
      paddingBottom: 12
    }}>
      {keys.length === 0 &&
      <div style={{ color: '#94a3b8', fontSize: 13, padding: 24 }}>No tournaments to show.</div>
      }
      {keys.map((k) =>
      <div key={k} style={{
        background: '#f1f5f9',
        borderRadius: 14,
        padding: 12,
        display: 'flex', flexDirection: 'column', gap: 10,
        minHeight: 200
      }}>
          <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '2px 4px 8px',
          borderBottom: '1px solid #e2e8f0'
        }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
              width: 6, height: 6, borderRadius: 999, background: accent
            }} />
              <div style={{
              fontSize: 12.5, fontWeight: 700, color: '#0f172a',
              fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif",
              letterSpacing: '-0.01em'
            }}>{fmt(k)}</div>
            </div>
            <div style={{
            fontSize: 11, color: '#64748b', fontWeight: 600,
            background: '#fff', padding: '2px 7px', borderRadius: 999,
            border: '1px solid #e2e8f0'
          }}>{groups[k].length}</div>
          </div>
          {groups[k].map((tn) =>
        <div key={tn.id} data-card-id={tn.id}>
              <KanbanCard t={tn}
          isActive={activeId === tn.id}
          onClick={(id) => {window.location.href = `event.html?id=${id}`;}}
          accent={accent} />
            </div>
        )}
        </div>
      )}
    </div>);

}

function KanbanCard({ t, isActive, onClick, accent }) {
  return (
    <div onClick={() => onClick(t.id)} style={{
      background: '#fff',
      border: `1px solid ${isActive ? '#0f172a' : '#e2e8f0'}`,
      borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
      boxShadow: isActive ? '0 6px 18px rgba(15,23,42,.14)' : '0 1px 2px rgba(15,23,42,.03)',
      transition: 'all .15s'
    }}>
      <div style={{ height: 110, position: 'relative' }}>
        <CardArt scene={t.scene} logo={t.logo} style={{ position: 'absolute', inset: 0 }} />
        {t.featured &&
        <div style={{
          position: 'absolute', top: 8, left: 8,
          background: accent, color: '#fff',
          fontSize: 9.5, fontWeight: 800, letterSpacing: '.08em', textTransform: 'uppercase',
          padding: '3px 6px', borderRadius: 4
        }}>★ Featured</div>
        }
      </div>
      <div style={{ padding: '10px 12px 12px' }}>
        <div style={{
          fontSize: 10.5, fontWeight: 700, color: accent, letterSpacing: '.08em',
          textTransform: 'uppercase', fontFamily: 'ui-monospace, monospace'
        }}>
          {fmtDateRange(t.dateStart, t.dateEnd)}
        </div>
        <div style={{
          fontSize: 14, fontWeight: 700, color: '#0f172a', marginTop: 4,
          letterSpacing: '-0.01em', lineHeight: 1.2,
          fontFamily: "'Bricolage Grotesque', 'Inter', sans-serif"
        }}>{t.name}</div>
        <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 6,
          fontSize: 11.5, color: '#64748b', minWidth: 0 }}>
          <OrgAvatar name={t.host} size={18} />
          <span style={{
            overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap'
          }}>{t.city}, {t.state}</span>
        </div>
        <div style={{
          marginTop: 10, paddingTop: 10, borderTop: '1px solid #f1f5f9',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          fontSize: 11.5
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#0f172a', fontWeight: 600 }}>
            <Star /> {t.rating}
            <span style={{ color: '#94a3b8', fontWeight: 500 }}>({t.reviews})</span>
          </div>
        </div>
      </div>
    </div>);

}

// ── filter logic ──────────────────────────────────────────────

function applyFilters(all, f, sort) {
  let r = all.filter((t) => {
    if (f.query) {
      const q = f.query.toLowerCase();
      const haystack = `${t.name} ${t.city} ${t.state} ${t.host} ${t.region}`.toLowerCase();
      // strip parsed tokens from raw text-match so "U12 boys" doesn't exclude all
      const stripped = q.replace(/u\d{1,2}/gi, '').replace(/boys|girls/gi, '').
      replace(/\d{1,2}v\d{1,2}/gi, '').replace(/turf|grass/gi, '').trim();
      if (stripped && !haystack.includes(stripped)) {


        // still allow if the tokens-only query (e.g. "U12 boys") matches by token criteria below
        // we'll check tokens separately
      } // token-driven filters
      const tokAge = q.match(/u\d{1,2}/gi);if (tokAge && !tokAge.some((a) => t.age.includes(a.toUpperCase()))) return false;
      if (/boys/i.test(q) && t.gender !== 'Boys' && t.gender !== 'Both') return false;
      if (/girls/i.test(q) && t.gender !== 'Girls' && t.gender !== 'Both') return false;
      const fmt = q.match(/\d{1,2}v\d{1,2}/i);
      if (fmt && t.format.toLowerCase() !== fmt[0].toLowerCase()) return false;
      if (/turf/i.test(q) && t.surface !== 'Turf') return false;
      if (/grass/i.test(q) && t.surface !== 'Grass') return false;
      // free text — match if stripped text is empty (tokens-only) OR haystack matches
      if (stripped && !haystack.includes(stripped)) return false;
    }
    if (f.ages.length && !f.ages.some((a) => t.age.includes(a))) return false;
    if (f.genders.length && !f.genders.includes(t.gender)) return false;
    if (f.levels.length && !f.levels.includes(t.level)) return false;
    if (f.formats.length && !f.formats.includes(t.format)) return false;
    if (f.regions.length && !f.regions.includes(t.region)) return false;
    if (f.surfaces?.length && !f.surfaces.includes(t.surface)) return false;
    if (f.openOnly && t.status !== 'Open') return false;
    if (f.dateStart && t.dateEnd < f.dateStart) return false;
    if (f.dateEnd && t.dateStart > f.dateEnd) return false;
    return true;
  });

  r.sort((a, b) => {
    if (sort === 'date') return a.dateStart.localeCompare(b.dateStart);
    if (sort === 'rating') return b.rating - a.rating;
    if (sort === 'price-low') return a.fee - b.fee;
    if (sort === 'price-high') return b.fee - a.fee;
    if (sort === 'teams') return b.teams - a.teams;
    // recommended: featured first, then rating
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return b.rating - a.rating;
  });
  return r;
}

// ── Star Icon ─────────────────────────────────────────────────
function Star() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b"
      strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
    </svg>
  );
}

// ── Sponsored Banner ──────────────────────────────────────────
function SponsoredBanner({ accent }) {
  const [closed, setClosed] = React.useState(false);
  if (closed) return null;
  
  return (
    <div style={{
      padding: '20px 24px',
      background: 'linear-gradient(90deg, #152342 0%, #2a1f3d 45%, #1a3a52 100%)',
      borderRadius: 12,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 24,
      color: 'white',
      margin: '24px 0',
      minHeight: 100
    }}>
      <div style={{ flex: 1, paddingTop: 2 }}>
        <div style={{
          display: 'inline-block',
          fontSize: 11,
          fontWeight: 600,
          letterSpacing: '0.12em',
          color: '#7fa3c0',
          marginBottom: 12,
          textTransform: 'uppercase',
          border: '1px solid rgba(255, 255, 255, 0.15)',
          padding: '5px 12px',
          borderRadius: 4,
          background: 'rgba(255, 255, 255, 0.03)'
        }}>
          ▲ SPONSORED · APEX 11 ATHLETIC
        </div>
        <h2 style={{
          fontSize: 24,
          fontWeight: 700,
          margin: '0 0 8px 0',
          color: '#ffffff',
          lineHeight: 1.25,
          letterSpacing: '-0.5px'
        }}>
          Win a full Apex 11 team kit for your squad
        </h2>
        <p style={{
          fontSize: 13,
          fontWeight: 400,
          color: '#a8bfd4',
          margin: 0,
          lineHeight: 1.5,
          letterSpacing: '-0.2px'
        }}>
          Register a U10-U14 roster for any eligible tournament by July 1 to enter.
        </p>
      </div>
      
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: 12,
        flexShrink: 0,
        justifyContent: 'flex-start'
      }}>
        <button onClick={() => setClosed(true)} style={{
          width: 20,
          height: 20,
          background: 'transparent',
          border: 'none',
          color: 'rgba(255, 255, 255, 0.5)',
          fontSize: 14,
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          transition: 'all 0.2s ease',
          padding: 0,
          flexShrink: 0
        }} onMouseEnter={(e) => {
          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.8)';
        }} onMouseLeave={(e) => {
          e.currentTarget.style.color = 'rgba(255, 255, 255, 0.5)';
        }}>
          ✕
        </button>
        
        <button style={{
          display: 'inline-flex', alignItems: 'center', gap: 12,
          padding: '5px 5px 5px 18px',
          background: '#ffffff',
          color: '#0f172a',
          border: 'none',
          borderRadius: 999,
          fontSize: 14,
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'all 0.2s ease',
          letterSpacing: '-0.2px'
        }} onMouseEnter={(e) => {
          e.currentTarget.style.background = '#f0f4f8';
        }} onMouseLeave={(e) => {
          e.currentTarget.style.background = '#ffffff';
        }}>
          See eligible events
          <span style={{
            width: 30, height: 30, borderRadius: 999, flexShrink: 0,
            background: '#0f172a', color: '#fff',
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          }}>
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor"
              strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
              <path d="M5 12h14M13 6l6 6-6 6"/>
            </svg>
          </span>
        </button>
        
        <a href="#" style={{
          fontSize: 11,
          color: '#6b8fa3',
          textDecoration: 'underline',
          cursor: 'pointer',
          fontWeight: 400,
          transition: 'color 0.2s ease',
          letterSpacing: '-0.1px'
        }} onMouseEnter={(e) => {
          e.currentTarget.style.color = '#8ba3b8';
        }} onMouseLeave={(e) => {
          e.currentTarget.style.color = '#6b8fa3';
        }}>
          Why this ad?
        </a>
      </div>
    </div>
  );
}

Object.assign(window, { App });
ReactDOM.createRoot(document.getElementById('root')).render(<App />);