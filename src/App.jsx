import { useMemo, useState } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import suppliers from './data/suppliers.json';

const pinIcon = L.divIcon({ className: 'supplier-pin', html: '<span>₹</span>', iconSize: [38, 42], iconAnchor: [19, 38] });
const selectedPinIcon = L.divIcon({ className: 'supplier-pin selected', html: '<span>₹</span>', iconSize: [42, 46], iconAnchor: [21, 42] });
const filters = ['All suppliers', 'Verified', '4.5+ rating'];

function Recenter({ supplier }) {
  const map = useMap();
  if (supplier) map.flyTo([supplier.lat, supplier.lng], 14, { duration: 0.45 });
  return null;
}

function App() {
  const [view, setView] = useState('map');
  const [query, setQuery] = useState('industrial pumps');
  const [activeFilter, setActiveFilter] = useState(filters[0]);
  const [area, setArea] = useState('All Bengaluru');
  const [distance, setDistance] = useState('Any distance');
  const [showFilters, setShowFilters] = useState(false);
  const [showLocations, setShowLocations] = useState(false);
  const [selected, setSelected] = useState(null);
  const [detail, setDetail] = useState(false);
  const [enquiry, setEnquiry] = useState(false);
  const [sent, setSent] = useState(false);

  const visible = useMemo(() => suppliers.filter((s) => {
    const matchesQuery = `${s.product} ${s.name} ${s.category}`.toLowerCase().includes(query.toLowerCase());
    const matchesQuick = activeFilter === 'All suppliers' || (activeFilter === 'Verified' ? s.verified : s.rating >= 4.5);
    const matchesArea = area === 'All Bengaluru' || s.area === area;
    const km = Math.hypot((s.lat - 12.9716) * 111, (s.lng - 77.5946) * 88);
    const matchesDistance = distance === 'Any distance' || km <= Number(distance.replace(' km', ''));
    return matchesQuery && matchesQuick && matchesArea && matchesDistance;
  }), [query, activeFilter, area, distance]);

  const chooseSupplier = (supplier) => { setSelected(supplier); setDetail(false); };
  const closeOverlay = () => { setDetail(false); setEnquiry(false); setSent(false); };

  return <div className="app-shell">
    <header className="topbar"><div className="brand"><span className="brand-mark">India<span>MART</span></span><span className="buyer-label">BUYER</span></div><button className="avatar" aria-label="Profile">A</button></header>
    <main>
      <section className="intro"><div className="eyebrow"><span className="live-dot" /> SUPPLIER DISCOVERY</div><h1>Find the right supplier<br className="desktop-break" /> around you.</h1><p>Compare trusted businesses, all in one place.</p></section>
      <section className="search-panel" aria-label="Search suppliers"><div className="searchbox"><span className="search-icon">⌕</span><input value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search products and suppliers" placeholder="What are you looking for?"/><button className="search-clear" aria-label="Clear search" onClick={() => setQuery('')}>×</button></div><div className="location-wrap"><button className="location-button" onClick={() => setShowLocations(!showLocations)}><span>⌖</span><span><small>SUPPLIER LOCATION</small>{area === 'All Bengaluru' ? 'Bengaluru' : area} <i>⌄</i></span></button>{showLocations && <div className="location-menu">{['All Bengaluru', ...new Set(suppliers.map(s => s.area))].map(place => <button key={place} onClick={() => { setArea(place); setShowLocations(false); }}>{place}{place === area && <span>✓</span>}</button>)}</div>}</div></section>
      <section className="results-heading"><div><h2>Suppliers near Bengaluru</h2><p><strong>{visible.length}</strong> suppliers for <span>“{query || 'all products'}”</span></p></div><button className="sort-button">✧ <span>Recommended</span>⌄</button></section>
      <section className="filter-row" aria-label="Supplier filters">{filters.map((f) => <button key={f} onClick={() => setActiveFilter(f)} className={`filter-chip ${activeFilter === f ? 'active' : ''}`}>{f === 'Verified' && <span className="tiny-check">✓</span>}{f}</button>)}<button className={`more-filters ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>☷ <span>Filters</span></button></section>
      {showFilters && <section className="filter-panel"><label>Distance<select value={distance} onChange={e => setDistance(e.target.value)}><option>Any distance</option><option>5 km</option><option>10 km</option><option>20 km</option></select></label><label>Supplier area<select value={area} onChange={e => setArea(e.target.value)}>{['All Bengaluru', ...new Set(suppliers.map(s => s.area))].map(place => <option key={place}>{place}</option>)}</select></label><button onClick={() => { setArea('All Bengaluru'); setDistance('Any distance'); setActiveFilter('All suppliers'); }}>Reset filters</button></section>}
      <div className="content-header"><div className="result-count"><span className="mini-dot" /> {visible.length} results around you</div><div className="view-toggle" aria-label="Choose results view"><button onClick={() => setView('list')} className={view === 'list' ? 'current' : ''}>☷ <span>List</span></button><button onClick={() => setView('map')} className={view === 'map' ? 'current' : ''}>⌖ <span>Map</span></button></div></div>
      <section className={`discovery ${view}`}>
        <div className="map-panel"><MapContainer center={[12.9634, 77.601]} zoom={11} scrollWheelZoom={false} zoomControl={false}>
          <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; CARTO' url="https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png" />
          <MarkerClusterGroup chunkedLoading showCoverageOnHover={false} spiderfyOnMaxZoom>{visible.map((s) => <Marker key={s.id} position={[s.lat, s.lng]} icon={selected?.id === s.id ? selectedPinIcon : pinIcon} eventHandlers={{ click: () => chooseSupplier(s) }} />)}</MarkerClusterGroup>
          {selected && <Recenter supplier={selected} />}
        </MapContainer><button className="map-locate" title="Center on Bengaluru">◎</button><div className="map-legend"><span className="legend-pin">₹</span><span>Suppliers</span><span className="legend-sep"/><span className="legend-cluster">{visible.length}</span><span>Businesses</span></div></div>
        <aside className="supplier-list" aria-label="Supplier results"><div className="list-scroll">{visible.map((s, i) => <article key={s.id} className={`supplier-row ${selected?.id === s.id ? 'highlighted' : ''}`} onClick={() => chooseSupplier(s)}><div className="supplier-logo" style={{ '--logo-hue': `${(i * 43 + 182) % 360}` }}>{s.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</div><div className="supplier-copy"><div className="supplier-name">{s.name}{s.verified && <span className="verified">✓</span>}</div><div className="supplier-category">{s.category}</div><div className="supplier-meta"><span>★ <b>{s.rating}</b> <em>({s.reviews})</em></span><i>·</i><span>{s.area}</span></div><div className="supplier-price">{s.price}</div><div className="supplier-actions"><button onClick={(e) => { e.stopPropagation(); chooseSupplier(s); setEnquiry(true); }}>Get best price <span>→</span></button><button className="phone-action" onClick={(e) => { e.stopPropagation(); chooseSupplier(s); setDetail(true); }}>Details</button></div></div><button className="row-more" aria-label={`More about ${s.name}`} onClick={(e) => { e.stopPropagation(); chooseSupplier(s); setDetail(true); }}>···</button></article>)}</div></aside>
      </section>
      <footer className="footnote">Showing sample suppliers in Bengaluru <span>·</span> Map data © OpenStreetMap & CARTO</footer>
    </main>
    {selected && <div className="preview-card"><button className="preview-close" onClick={() => setSelected(null)} aria-label="Close supplier preview">×</button><div className="preview-top"><div className="supplier-logo large" style={{ '--logo-hue': `${(suppliers.indexOf(selected) * 43 + 182) % 360}` }}>{selected.name.split(' ').map(w => w[0]).slice(0, 2).join('')}</div><div><div className="supplier-name">{selected.name}{selected.verified && <span className="verified">✓</span>}</div><div className="supplier-category">{selected.category}</div></div></div><div className="preview-stats"><span>★ <b>{selected.rating}</b> ({selected.reviews} reviews)</span><span>⌖ {selected.area}, Bengaluru</span><span>{selected.years} years in business</span></div><div className="preview-buttons"><button className="outline-button" onClick={() => setDetail(true)}>View details</button><button className="primary-button" onClick={() => setEnquiry(true)}>Send enquiry <span>→</span></button></div></div>}
    {(detail || enquiry) && <div className="modal-backdrop" onClick={closeOverlay}><section className="dialog" onClick={(e) => e.stopPropagation()}><button className="dialog-close" onClick={closeOverlay}>×</button>{detail ? <><div className="dialog-kicker">SUPPLIER PROFILE</div><h2>{selected.name}</h2><p className="dialog-sub">{selected.category} · {selected.area}, Bengaluru</p><div className="detail-grid"><div><small>PRODUCT</small><b>{selected.product}</b></div><div><small>STARTING PRICE</small><b>{selected.price}</b></div><div><small>RATING</small><b>★ {selected.rating} ({selected.reviews})</b></div><div><small>EXPERIENCE</small><b>{selected.years} years</b></div></div><button className="primary-button full" onClick={() => { setDetail(false); setEnquiry(true); }}>Send enquiry →</button></> : sent ? <div className="success-state"><div className="success-icon">✓</div><div className="dialog-kicker">ENQUIRY READY</div><h2>Request noted!</h2><p>This is a demo. Your enquiry was not sent to a real supplier.</p><button className="primary-button full" onClick={closeOverlay}>Done</button></div> : <><div className="dialog-kicker">QUICK ENQUIRY · DEMO</div><h2>Ask for the best price</h2><p className="dialog-sub">Your request is for <b>{selected.name}</b>.</p><label className="field-label">What do you need?<textarea defaultValue={`Please share your best price for ${selected.product}.`} /></label><label className="field-label">Your name<input placeholder="Enter your name" /></label><label className="field-label">Mobile number<input inputMode="tel" placeholder="Enter mobile number" /></label><button className="primary-button full" onClick={() => setSent(true)}>Submit enquiry <span>→</span></button><p className="demo-note">Prototype only · no details are sent or stored.</p></>}</section></div>}
  </div>;
}

export default App;
