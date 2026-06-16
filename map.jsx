// map.jsx — Real Leaflet/OpenStreetMap rendering with custom markers + click-only previews.
//
// Uses Leaflet (loaded via <script> in index.html) with OpenStreetMap tiles so we don't need
// any API key. Markers are HTML elements (Leaflet DivIcon) so we can style them in CSS.

// Each tournament's geographic location — keyed by id.
const TOURNAMENT_LATLNG = {
  // Lou Fusz Athletic — St. Louis, MO metro (offset so co-located pins don't stack)
  t1:  [38.6270, -90.1994], // St. Louis, MO
  t2:  [38.6630, -90.5770], // Chesterfield (St. Louis)
  t3:  [38.7881, -90.4974], // St. Charles (St. Louis)
  t4:  [38.5780, -90.3270], // South County (St. Louis)
  t5:  [38.7120, -90.3650], // Florissant (St. Louis)
  // Tennessee Soccer Club — Nashville, TN metro
  t6:  [36.1627, -86.7816], // Nashville, TN
  t7:  [36.0331, -86.7828], // Brentwood (Nashville)
  t8:  [36.2680, -86.7050], // Hendersonville (Nashville)
  // Kings Hammer — Cincinnati, OH metro
  t9:  [39.1031, -84.5120], // Cincinnati, OH
  t10: [39.2010, -84.4530], // Blue Ash (Cincinnati)
  // Sporting Kaw Valley — Kansas City, KS
  t11: [39.1100, -94.6300], // Kansas City, KS
  // Midstate SC — Decatur, IL
  t12: [39.8403, -88.9548], // Decatur, IL
};

// Soccer-ball marker icon — `c` is the panel/seam colour (dark by default, red when active).
// Central black pentagon + 5 black rim panels (clipped by the ball) + seams = classic ball.
const ballIcon = (c) => `<svg viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
  <defs><clipPath id="tgb"><circle cx="12" cy="12" r="10.25"/></clipPath></defs>
  <circle cx="12" cy="12" r="10.25" fill="#ffffff" stroke="${c}" stroke-width="1.7"/>
  <g clip-path="url(#tgb)">
    <g fill="${c}">
      <path d="M12 8.4 15.42 10.89 14.12 14.91 9.88 14.91 8.58 10.89Z"/>
      <path d="M12 5 9.15 2.93 10.24 -0.43 13.76 -0.43 14.85 2.93Z"/>
      <path d="M18.66 9.84 19.75 6.48 23.27 6.48 24.36 9.84 21.51 11.91Z"/>
      <path d="M16.12 17.66 19.64 17.66 20.73 21.02 17.88 23.09 15.03 21.02Z"/>
      <path d="M7.88 17.66 8.97 21.02 6.12 23.09 3.27 21.02 4.36 17.66Z"/>
      <path d="M5.34 9.84 2.49 11.91 -0.36 9.84 0.73 6.48 4.25 6.48Z"/>
    </g>
    <g stroke="${c}" stroke-width="1.35" stroke-linecap="round">
      <path d="M12 8.4 12 5"/>
      <path d="M15.42 10.89 18.66 9.84"/>
      <path d="M14.12 14.91 16.12 17.66"/>
      <path d="M9.88 14.91 7.88 17.66"/>
      <path d="M8.58 10.89 5.34 9.84"/>
    </g>
  </g>
</svg>`;

function fmtDateRange(start, end) {
  const s = new Date(start), e = new Date(end);
  const m = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
  if (s.getMonth() === e.getMonth()) {
    return `${m[s.getMonth()]} ${s.getDate()}–${e.getDate()}`;
  }
  return `${m[s.getMonth()]} ${s.getDate()} – ${m[e.getMonth()]} ${e.getDate()}`;
}

function Star() {
  return (
    <svg width="11" height="11" viewBox="0 0 24 24" fill="#f59e0b" stroke="#f59e0b"
      strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
      <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
    </svg>
  );
}

function Chip({ children }) {
  return <span style={{
    fontSize: 10.5, fontWeight: 600, padding: '2px 7px',
    background: '#f1f5f9', color: '#334155',
    borderRadius: 999, letterSpacing: '.01em',
  }}>{children}</span>;
}

// ── Preview card (rendered React-side, positioned absolutely over the map) ─
function PreviewCard({ tournament, accent, onClose, position }) {
  if (!tournament || !position) return null;
  return (
    <div
      onClick={(e) => e.stopPropagation()}
      onMouseDown={(e) => e.stopPropagation()}
      style={{
        position: 'absolute',
        left: position.x, top: position.y,
        transform: 'translate(-50%, calc(-100% - 28px))',
        width: 260, zIndex: 600,
        background: '#fff', borderRadius: 14,
        boxShadow: '0 12px 36px rgba(15,23,42,.22), 0 2px 8px rgba(15,23,42,.12)',
        overflow: 'hidden',
        animation: 'tgFadeUp .14s ease-out',
        pointerEvents: 'auto',
      }}>
      <button
        onClick={(e) => { e.stopPropagation(); onClose && onClose(); }}
        aria-label="Close preview"
        style={{
          position: 'absolute', top: 8, right: 8, zIndex: 5,
          width: 26, height: 26, borderRadius: '50%',
          border: 0, background: 'rgba(255,255,255,.95)',
          color: '#0f172a', cursor: 'pointer',
          display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
          boxShadow: '0 2px 6px rgba(15,23,42,.16)',
          padding: 0, fontFamily: 'inherit',
        }}>
        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="2.4" strokeLinecap="round">
          <path d="M6 6l12 12M18 6L6 18"/>
        </svg>
      </button>
      <a href={`event.html?id=${tournament.id}`}
        style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}>
        <div style={{ height: 110, position: 'relative', overflow: 'hidden' }}>
          <CardArt scene={tournament.scene} logo={tournament.logo} style={{ position: 'absolute', inset: 0 }} />
          {tournament.featured && (
            <div style={{
              position: 'absolute', top: 8, left: 8,
              background: '#fff', color: '#0f172a',
              fontSize: 10, fontWeight: 800, letterSpacing: '.08em',
              textTransform: 'uppercase',
              padding: '4px 10px 4px 7px', borderRadius: 999,
              display: 'inline-flex', alignItems: 'center', gap: 5,
              boxShadow: '0 2px 6px rgba(15,23,42,.14)',
            }}>
              <svg width="10" height="10" viewBox="0 0 24 24" fill={accent} stroke={accent}
                strokeWidth="2.2" strokeLinejoin="round" strokeLinecap="round">
                <path d="M12 3.5l2.6 5.27 5.82.85-4.21 4.1.99 5.78L12 16.78l-5.2 2.72.99-5.78L3.58 9.62l5.82-.85L12 3.5z"/>
              </svg>
              Featured
            </div>
          )}
        </div>
        <div style={{ padding: '11px 13px 13px' }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: '#0f172a', lineHeight: 1.25,
            letterSpacing: '-0.01em' }}>
            {tournament.name}
          </div>
          <div style={{ fontSize: 11.5, color: '#64748b', marginTop: 3 }}>
            {tournament.city}, {tournament.state} · {fmtDateRange(tournament.dateStart, tournament.dateEnd)}
          </div>
          <div style={{ display: 'flex', gap: 6, marginTop: 9, flexWrap: 'wrap' }}>
            <Chip>{tournament.format}</Chip>
            <Chip>{tournament.age[0]}–{tournament.age[tournament.age.length-1]}</Chip>
            <Chip>{tournament.gender}</Chip>
          </div>
          <div style={{
            display: 'flex', alignItems: 'center', justifyContent: 'space-between',
            marginTop: 11, paddingTop: 10, borderTop: '1px solid #f1f5f9',
          }}>
            <div style={{ fontSize: 12, color: '#475569', display: 'flex', alignItems: 'center', gap: 4 }}>
              <Star /> <b style={{ color: '#0f172a' }}>{tournament.rating}</b>
              <span style={{ color: '#94a3b8' }}>· {tournament.teams} teams</span>
            </div>
          </div>
        </div>
      </a>
      <div style={{
        position: 'absolute', left: '50%', bottom: -7,
        width: 14, height: 14, marginLeft: -7,
        background: '#fff', transform: 'rotate(45deg)',
        boxShadow: '4px 4px 6px rgba(15,23,42,.08)',
      }} />
    </div>
  );
}

// ── Main map component ────────────────────────────────────────────────
function SearchMap({ tournaments, activeId, hoverId, onActiveChange, accent, fullscreen,
                    onToggleFullscreen, onCollapse, viewportNonce }) {
  const containerRef = React.useRef(null);
  const mapRef = React.useRef(null);
  const markersRef = React.useRef({});           // { [id]: L.Marker }
  const [previewPos, setPreviewPos] = React.useState(null);

  const focusedTournament = tournaments.find(t => t.id === activeId);

  // Mount Leaflet map once
  React.useEffect(() => {
    if (!window.L || !containerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [39.5, -98.35],
      zoom: 4,
      zoomControl: false,
      attributionControl: true,
      worldCopyJump: true,
    });
    // OpenStreetMap Standard — vivid, high-contrast: green parks, blue water, colored roads.
    // (Alternatives: Esri World_Street_Map / World_Topo_Map at server.arcgisonline.com,
    //  or CARTO dark_all for a dark theme.)
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap contributors',
      subdomains: 'abc',
      detectRetina: true,   // OSM has no @2x tiles — fetch higher-zoom tiles on HiDPI so it stays sharp
    }).addTo(map);

    mapRef.current = map;

    // Reposition preview whenever map moves
    const updatePreview = () => {
      const id = window.__tgActiveIdRef;
      if (!id || !markersRef.current[id]) {
        setPreviewPos(null);
        return;
      }
      const marker = markersRef.current[id];
      const pt = map.latLngToContainerPoint(marker.getLatLng());
      setPreviewPos({ x: pt.x, y: pt.y });
    };
    map.on('move zoom', updatePreview);
    window.__tgUpdatePreview = updatePreview;

    return () => {
      map.off('move zoom', updatePreview);
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // (Re)render markers when tournament list changes
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    // Remove all existing
    Object.values(markersRef.current).forEach(m => map.removeLayer(m));
    markersRef.current = {};

    tournaments.forEach(t => {
      const coords = TOURNAMENT_LATLNG[t.id];
      if (!coords) return;
      const isActive = activeId === t.id;
      const html = `<div class="tg-pin ${isActive ? 'tg-pin--active' : ''}">
        <span class="tg-pin-badge">${ballIcon(isActive ? accent : '#0f172a')}</span>
        <span class="tg-pin-label">${isActive ? '<span class="tg-pin-reddot"></span>' : ''}${t.name}</span>
      </div>`;
      const icon = L.divIcon({
        html, className: 'tg-pin-icon',
        iconSize: [46, 46], iconAnchor: [23, 23],
      });
      const marker = L.marker(coords, { icon, riseOnHover: true }).addTo(map);
      marker.on('click', () => {
        onActiveChange(activeId === t.id ? null : t.id);
      });
      markersRef.current[t.id] = marker;
    });
  }, [tournaments, accent]);

  // Toggle active/hover class + update preview when activeId/hoverId changes
  React.useEffect(() => {
    Object.entries(markersRef.current).forEach(([id, marker]) => {
      const el = marker.getElement();
      if (!el) return;
      const pinEl = el.querySelector('.tg-pin');
      if (!pinEl) return;
      pinEl.classList.toggle('tg-pin--active', id === activeId);
      pinEl.classList.toggle('tg-pin--hover',  id === hoverId && id !== activeId);
      if (id === activeId) marker.setZIndexOffset(1000);
      else if (id === hoverId) marker.setZIndexOffset(500);
      else marker.setZIndexOffset(0);
    });

    window.__tgActiveIdRef = activeId;
    if (!mapRef.current) { setPreviewPos(null); return; }
    if (activeId && markersRef.current[activeId]) {
      const marker = markersRef.current[activeId];
      // Pan so marker is comfortably visible (avoid card cropping at top)
      mapRef.current.panTo(marker.getLatLng(), { animate: true, duration: 0.35 });
      // After pan, compute position
      requestAnimationFrame(() => {
        const pt = mapRef.current.latLngToContainerPoint(marker.getLatLng());
        setPreviewPos({ x: pt.x, y: pt.y });
      });
    } else {
      setPreviewPos(null);
    }
  }, [activeId, hoverId]);

  // When hovering a card from the list, pan map to its pin if it's currently
  // outside the visible area. Doesn't open the preview — just brings the
  // matching pin into view.
  React.useEffect(() => {
    if (!hoverId || hoverId === activeId) return;
    const map = mapRef.current;
    const marker = markersRef.current[hoverId];
    if (!map || !marker) return;
    const bounds = map.getBounds();
    if (!bounds.contains(marker.getLatLng())) {
      map.panTo(marker.getLatLng(), { animate: true, duration: 0.35 });
    }
  }, [hoverId, activeId]);

  // Invalidate size when container reflows (fullscreen toggle / show-hide)
  React.useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    const t = setTimeout(() => map.invalidateSize(), 250);
    return () => clearTimeout(t);
  }, [viewportNonce, fullscreen]);

  function zoom(delta) {
    if (!mapRef.current) return;
    mapRef.current.setZoom(mapRef.current.getZoom() + delta);
  }

  return (
    <div style={{
      position: 'relative', width: '100%', height: '100%',
      background: '#e8eef3',
      overflow: 'hidden',
    }}>
      <div ref={containerRef} style={{
        position: 'absolute', inset: 0,
      }}/>

      {/* Subtle vignette — deepens the edges without going dark mode */}
      <div style={{
        position: 'absolute', inset: 0, pointerEvents: 'none', zIndex: 450,
        background: 'radial-gradient(125% 95% at 50% 42%, transparent 56%, rgba(15,23,42,.20) 100%)',
      }}/>

      <PreviewCard tournament={focusedTournament} accent={accent}
        position={previewPos} onClose={() => onActiveChange(null)} />

      {/* Map controls */}
      <div style={{
        position: 'absolute', top: 14, right: 14, display: 'flex',
        flexDirection: 'column', gap: 6, zIndex: 500,
      }}>
        <MapBtn title={fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={onToggleFullscreen}>
          {fullscreen ? (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" strokeLinecap="round"/>
            </svg>
          ) : (
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" strokeLinecap="round"/>
            </svg>
          )}
        </MapBtn>
        {onCollapse && !fullscreen && (
          <MapBtn title="Hide map" onClick={onCollapse}>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round"/>
            </svg>
          </MapBtn>
        )}
        <div style={{
          background: '#fff', borderRadius: 10, overflow: 'hidden',
          boxShadow: '0 2px 10px rgba(15,23,42,.12), 0 0 0 1px rgba(15,23,42,.06)',
        }}>
          <MapBtn title="Zoom in" onClick={() => zoom(1)} flat>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M12 5v14M5 12h14" strokeLinecap="round"/>
            </svg>
          </MapBtn>
          <div style={{ height: 1, background: '#e2e8f0' }} />
          <MapBtn title="Zoom out" onClick={() => zoom(-1)} flat>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
              <path d="M5 12h14" strokeLinecap="round"/>
            </svg>
          </MapBtn>
        </div>
      </div>

    </div>
  );
}

function MapBtn({ children, onClick, title, flat }) {
  return (
    <button onClick={onClick} title={title}
      style={{
        width: 34, height: 34, border: 0,
        background: '#fff',
        color: '#0f172a',
        borderRadius: flat ? 0 : 10,
        boxShadow: flat ? 'none' : '0 2px 10px rgba(15,23,42,.12), 0 0 0 1px rgba(15,23,42,.06)',
        cursor: 'pointer',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>
      {children}
    </button>
  );
}

Object.assign(window, { SearchMap, fmtDateRange, Star });
