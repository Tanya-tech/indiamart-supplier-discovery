import { useEffect, useMemo, useRef, useState } from 'react';
import { Circle, MapContainer, Marker, Polygon, TileLayer, useMap } from 'react-leaflet';
import MarkerClusterGroup from 'react-leaflet-cluster';
import L from 'leaflet';
import suppliers from './data/suppliers.json';
import { BENGALURU_CITY_BOUNDARY, BUYER_LOCATIONS, distanceKm, isInsideBengaluru } from './data/geo.js';
import { readBuyerLocation, readShortlist, writeBuyerLocation, writeShortlist } from './data/prototypeStorage.js';
import indiaMartLogo from './assets/indiamart-logo.png';
import { ActionButton, AppHeader, BottomNavigation, EmptyState, FilterChip, LocationChipBar, Modal, ProductSearchField, SegmentedControl, SupplierCard, SupplierPreviewCard, supplierNavOptions } from './components/ui.jsx';
import ComponentCatalog from './components/ComponentCatalog.jsx';
import SupplierComparisonView from './components/SupplierComparisonView.jsx';
import PostEnquiryView from './components/PostEnquiryView.jsx';

const businessTypes = ['Manufacturer', 'Wholesaler', 'Distributor', 'Trader'];
const radiusOptions = [2, 4, 5, 10, 25, 50];

function supplierIcon(supplier, selected) {
  const kind = supplier.verified ? 'verified' : 'unverified';
  const mark = supplier.verified ? '✓' : '•';
  return L.divIcon({
    className: `supplier-pin ${kind}${selected ? ' selected' : ''}`,
    html: `<span>${mark}</span>`,
    iconSize: selected ? [44, 48] : [38, 42],
    iconAnchor: selected ? [22, 44] : [19, 38],
  });
}

const buyerLocationIcon = L.divIcon({
  className: 'buyer-location-pin',
  html: '<span><i></i></span>',
  iconSize: [38, 46],
  iconAnchor: [19, 42],
});

function MapFit({ center, coverage, radiusKm, rows }) {
  const map = useMap();
  useEffect(() => {
    const bounds = coverage === 'city'
      ? L.latLngBounds(BENGALURU_CITY_BOUNDARY).pad(0.08)
      : L.latLng(center.lat, center.lng).toBounds(radiusKm * 2000);
    map.fitBounds(bounds, { padding: [24, 24], maxZoom: 12, animate: false });
  }, [center.lat, center.lng, coverage, map, radiusKm, rows.length]);
  return null;
}

function RecenterSelected({ supplier, active }) {
  const map = useMap();
  useEffect(() => {
    if (active && supplier) map.flyTo([supplier.lat, supplier.lng], 14, { duration: 0.35 });
  }, [active, map, supplier]);
  return null;
}

function MapZoomTools({ center }) {
  const map = useMap();
  return <div className="map-zoom-tools" onClick={(event) => event.stopPropagation()}>
    <button aria-label="Center on buyer location" onClick={() => map.flyTo([center.lat, center.lng], 11, { duration: 0.25 })}>◎</button>
    <button aria-label="Zoom in" onClick={() => map.zoomIn()}>+</button>
    <button aria-label="Zoom out" onClick={() => map.zoomOut()}>−</button>
  </div>;
}

function FilterPanel({ value, onChange, onClear }) {
  const toggleBusiness = (type) => {
    const selected = value.businessTypes.includes(type);
    onChange({ ...value, businessTypes: selected ? value.businessTypes.filter((item) => item !== type) : [...value.businessTypes, type] });
  };
  return <section className="filter-panel discovery-filter-panel" aria-label="Supplier filters">
    <fieldset className="filter-fieldset"><legend>Business type</legend><div className="filter-options business-options">{businessTypes.map((type) => <label key={type}><input type="checkbox" checked={value.businessTypes.includes(type)} onChange={() => toggleBusiness(type)}/><span>{type}</span></label>)}</div></fieldset>
    <label className="filter-select">Coverage<select value={value.coverage} onChange={(event) => onChange({ ...value, coverage: event.target.value })}><option value="city">Bengaluru city area</option><option value="radius">Custom radius</option></select></label>
    <label className={`filter-select ${value.coverage === 'city' ? 'filter-disabled' : ''}`}>Distance<select disabled={value.coverage === 'city'} value={value.radiusKm} onChange={(event) => onChange({ ...value, radiusKm: Number(event.target.value) })}>{radiusOptions.map((distance) => <option key={distance} value={distance}>{distance} km radius</option>)}</select></label>
    <label className="filter-select">Verification<select value={value.verification} onChange={(event) => onChange({ ...value, verification: event.target.value })}><option value="all">All suppliers</option><option value="verified">Verified only</option><option value="unverified">Unverified only</option></select></label>
    <label className="filter-select">Rating<select value={value.minimumRating} onChange={(event) => onChange({ ...value, minimumRating: Number(event.target.value) })}><option value="0">Any rating</option><option value="3">3+ rating</option><option value="4">4+ rating</option><option value="4.5">4.5+ rating</option></select></label>
    <button className="clear-filters" onClick={onClear}>Clear all</button>
  </section>;
}

function App() {
  if (new URLSearchParams(window.location.search).has('ui-kit')) return <ComponentCatalog/>;
  const postEnquiryMode = new URLSearchParams(window.location.search).get('post-enquiry');
  if (postEnquiryMode) return <PostEnquiryView suppliers={suppliers} onBack={() => { window.location.href = window.location.pathname; }}/>;
  const comparisonMode = new URLSearchParams(window.location.search).get('compare');
  if (comparisonMode) return <SupplierComparisonView suppliers={suppliers} demo={comparisonMode === 'demo'} onBack={() => { window.location.href = window.location.pathname; }}/>;

  const [view, setView] = useState('map');
  const [query, setQuery] = useState('industrial pumps');
  const [quickFilter, setQuickFilter] = useState('All suppliers');
  const [filterValues, setFilterValues] = useState({ businessTypes: [], coverage: 'city', radiusKm: 4, verification: 'all', minimumRating: 0 });
  const [buyerLocation, setBuyerLocation] = useState(readBuyerLocation);
  const [showFilters, setShowFilters] = useState(false);
  const [shortlist, setShortlist] = useState(readShortlist);
  const [selectedId, setSelectedId] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);
  const [previewIds, setPreviewIds] = useState([]);
  const previewTrackRef = useRef(null);
  const [recenterSelected, setRecenterSelected] = useState(false);
  const [detail, setDetail] = useState(false);
  const [enquiry, setEnquiry] = useState(false);
  const [sent, setSent] = useState(false);

  const location = BUYER_LOCATIONS[buyerLocation] ?? BUYER_LOCATIONS.Bengaluru;
  useEffect(() => writeShortlist(shortlist), [shortlist]);
  useEffect(() => {
    if (previewOpen && previewTrackRef.current) {
      previewTrackRef.current.scrollTo({ left: previewTrackRef.current.scrollWidth, behavior: 'smooth' });
    }
  }, [previewIds, previewOpen]);
  const visible = useMemo(() => suppliers.map((supplier) => ({
    ...supplier,
    distanceKm: distanceKm(location, supplier),
  })).filter((supplier) => {
    const haystack = `${supplier.product} ${supplier.name} ${supplier.category} ${supplier.businessType} ${supplier.area}`.toLowerCase();
    const queryMatches = !query.trim() || haystack.includes(query.trim().toLowerCase());
    const quickMatches = quickFilter === 'All suppliers' || (quickFilter === 'Verified' ? supplier.verified : supplier.rating >= 4.5);
    const typesMatch = filterValues.businessTypes.length === 0 || filterValues.businessTypes.includes(supplier.businessType);
    const verificationMatches = filterValues.verification === 'all' || (filterValues.verification === 'verified' ? supplier.verified : !supplier.verified);
    const coverageMatches = filterValues.coverage === 'city' ? isInsideBengaluru(supplier) : supplier.distanceKm <= filterValues.radiusKm;
    return queryMatches && quickMatches && typesMatch && verificationMatches && supplier.rating >= filterValues.minimumRating && coverageMatches;
  }), [filterValues, location, query, quickFilter]);

  const selectedSupplier = visible.find((supplier) => supplier.id === selectedId) ?? null;
  useEffect(() => {
    if (selectedId && !visible.some((supplier) => supplier.id === selectedId)) {
      setSelectedId(null);
      setPreviewOpen(false);
      setRecenterSelected(false);
    }
  }, [selectedId, visible]);

  const selectSupplier = (supplier, fromMarker = false) => {
    setSelectedId(supplier.id);
    setRecenterSelected(true);
    setPreviewOpen(fromMarker);
    if (fromMarker) setPreviewIds((current) => current.includes(supplier.id)
      ? [...current.filter((id) => id !== supplier.id), supplier.id]
      : [...current, supplier.id]);
    setDetail(false);
  };
  const toggleShortlist = (supplier) => setShortlist((current) => current.includes(supplier.id)
    ? current.filter((id) => id !== supplier.id)
    : [...current, supplier.id]);
  const changeBuyerLocation = (value) => { setBuyerLocation(value); writeBuyerLocation(value); };
  const openComparison = () => { window.location.href = `${window.location.pathname}?compare=1`; };
  const clearFilters = () => {
    setQuickFilter('All suppliers');
    setFilterValues({ businessTypes: [], coverage: 'city', radiusKm: 4, verification: 'all', minimumRating: 0 });
    changeBuyerLocation('Bengaluru');
  };
  const closeOverlay = () => { setDetail(false); setEnquiry(false); setSent(false); };
  const removePreview = (id) => {
    const remaining = previewIds.filter((itemId) => itemId !== id);
    setPreviewIds(remaining);
    if (selectedId === id) {
      const nextId = remaining.at(-1);
      setSelectedId(nextId ?? null);
      if (!nextId) setPreviewOpen(false);
      setRecenterSelected(Boolean(nextId));
    }
  };
  const focusShortlistedSupplier = (id) => {
    const supplier = visible.find((item) => item.id === id);
    if (supplier) selectSupplier(supplier, true);
  };

  return <div className="app-shell">
    <AppHeader logo={indiaMartLogo}/>
    <main>
      <section className="search-panel" aria-label="Search suppliers"><ProductSearchField value={query} onChange={setQuery}/><LocationChipBar value={buyerLocation} options={Object.keys(BUYER_LOCATIONS)} onChange={changeBuyerLocation} onNearMe={() => changeBuyerLocation(null)}/></section>
      <section className="filter-row" aria-label="Quick supplier filters">
        {['All suppliers', 'Verified', '4.5+ rating'].map((filter) => <FilterChip key={filter} onClick={() => setQuickFilter(filter)} active={quickFilter === filter} leading={filter === 'Verified' && <span className="tiny-check">✓</span>}>{filter}</FilterChip>)}
        <button className={`more-filters ${showFilters ? 'active' : ''}`} aria-expanded={showFilters} onClick={() => setShowFilters(!showFilters)}>☷ <span>Filters</span></button>
        {shortlist.length >= 2 && <button className="compare-shortlist-cta" onClick={openComparison}>Compare suppliers <span>{shortlist.length}</span></button>}
      </section>
      {showFilters && <FilterPanel value={filterValues} onChange={setFilterValues} onClear={clearFilters}/>}
      <div className="content-header"><div className="result-count"><span className="mini-dot"/> {visible.length} results in {filterValues.coverage === 'city' ? 'Bengaluru city' : `${filterValues.radiusKm} km`}</div><SegmentedControl value={view} options={supplierNavOptions} onChange={setView} label="Choose results view"/></div>
      <section className={`discovery ${view}`}>
        <div className="map-panel">
          <MapContainer center={[location.lat, location.lng]} zoom={11} scrollWheelZoom zoomControl={false} preferCanvas>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
            {filterValues.coverage === 'city' ? <Polygon positions={BENGALURU_CITY_BOUNDARY} pathOptions={{ color: '#00988c', weight: 2, opacity: 0.9, dashArray: '7 5', fillColor: '#5dc7b9', fillOpacity: 0.07 }}/> : <Circle center={[location.lat, location.lng]} radius={filterValues.radiusKm * 1000} pathOptions={{ color: '#34368f', weight: 1.5, opacity: 0.75, dashArray: '7 6', fillColor: '#34368f', fillOpacity: 0.045 }}/>}
            <Marker position={[location.lat, location.lng]} icon={buyerLocationIcon} zIndexOffset={1000} title={`Your selected location: ${location.label}`}/>
            <MarkerClusterGroup chunkedLoading showCoverageOnHover={false} spiderfyOnMaxZoom>{visible.map((supplier) => <Marker key={supplier.id} position={[supplier.lat, supplier.lng]} icon={supplierIcon(supplier, selectedId === supplier.id)} eventHandlers={{ click: () => selectSupplier(supplier, true) }} title={`${supplier.name} · ${supplier.verified ? 'Verified supplier' : 'Supplier'}`}/>)}</MarkerClusterGroup>
            <MapFit center={location} coverage={filterValues.coverage} radiusKm={filterValues.radiusKm} rows={visible}/>
            <RecenterSelected supplier={selectedSupplier} active={recenterSelected && view === 'map'}/>
            <MapZoomTools center={location}/>
          </MapContainer>
          <div className="map-legend"><span className="buyer-legend-dot"/><span>Your location</span><span className="legend-sep"/><span className={`coverage-legend ${filterValues.coverage}`}/><span>{filterValues.coverage === 'city' ? 'City boundary' : `${filterValues.radiusKm} km radius`}</span><span className="legend-sep"/><span className="legend-pin verified-legend">✓</span><span>Verified</span><span className="legend-pin unverified-legend">•</span><span>Other</span><span className="legend-sep"/><span className="legend-cluster">{visible.length}</span><span>Suppliers</span></div>
        </div>
        <aside className="supplier-list" aria-label="Supplier results"><div className="list-scroll">{visible.length ? visible.map((supplier, index) => <SupplierCard key={supplier.id} supplier={supplier} index={index} selected={selectedId === supplier.id} isShortlisted={shortlist.includes(supplier.id)} onToggleShortlist={toggleShortlist} onSelect={selectSupplier} onDetails={(item) => { selectSupplier(item); setDetail(true); }} onEnquiry={(item) => { selectSupplier(item); setEnquiry(true); }}/>) : <EmptyState title="No suppliers match these filters" action={<ActionButton variant="outline" onClick={clearFilters}>Clear all filters</ActionButton>}>Try a larger radius, a different business type, or clear your filters.</EmptyState>}</div></aside>
      </section>
      <footer className="footnote">Sample supplier locations · Bengaluru city outline is illustrative · Map data © OpenStreetMap contributors</footer>
    </main>
    <BottomNavigation active="Home" onChange={(label) => { if (label === 'Enquiries') window.location.href = `${window.location.pathname}?post-enquiry=demo`; }}/>
    {previewOpen && view === 'map' && <div className={`preview-carousel ${shortlist.length ? 'with-shortlist' : ''}`} ref={previewTrackRef} aria-label="Selected supplier previews">
      {previewIds.map((id) => {
        const supplier = visible.find((item) => item.id === id);
        if (!supplier) return null;
        return <SupplierPreviewCard key={id} supplier={supplier} buyerLocationLabel={location.label} isShortlisted={shortlist.includes(id)} onToggleShortlist={toggleShortlist} onClose={() => removePreview(id)} onDetails={() => { setSelectedId(id); setDetail(true); }} onEnquiry={() => { setSelectedId(id); setEnquiry(true); }}/>
      })}
    </div>}
    {shortlist.length > 0 && <aside className="compare-dock" aria-label="Supplier comparison shortlist">
      <div className="compare-dock-copy"><strong>{shortlist.length} supplier{shortlist.length === 1 ? '' : 's'} starred</strong><div className="compare-dock-suppliers">{shortlist.map((id) => { const supplier = suppliers.find((item) => item.id === id); return supplier && <button key={id} type="button" onClick={() => focusShortlistedSupplier(id)} title={supplier.name}>{supplier.name}</button>; })}</div></div>
      <button className="compare-dock-action" type="button" disabled={shortlist.length < 2} onClick={openComparison}>Compare <span>→</span></button>
      {shortlist.length < 2 && <span className="compare-dock-hint">Star one more supplier</span>}
    </aside>}
    {(detail || enquiry) && selectedSupplier && <Modal title={detail ? selectedSupplier.name : (sent ? 'Request noted!' : 'Ask for the best price')} eyebrow={detail ? 'SUPPLIER PROFILE' : 'QUICK ENQUIRY · DEMO'} onClose={closeOverlay}>
      {detail ? <><p className="dialog-sub">{selectedSupplier.businessType} · {selectedSupplier.category} · {selectedSupplier.area}, Bengaluru</p><div className="detail-grid"><div><small>PRODUCT</small><b>{selectedSupplier.product}</b></div><div><small>STARTING PRICE</small><b>{selectedSupplier.price}</b></div><div><small>RATING</small><b>★ {selectedSupplier.rating} ({selectedSupplier.reviews})</b></div><div><small>CALL RESPONSE</small><b>{selectedSupplier.responseRate}%</b></div><div><small>DISTANCE</small><b>{selectedSupplier.distanceKm.toFixed(1)} km</b></div><div><small>VERIFICATION</small><b>{selectedSupplier.verified ? 'Verified supplier' : 'Not verified'}</b></div><div><small>EXPERIENCE</small><b>{selectedSupplier.years} years</b></div></div><ActionButton className="full" onClick={() => { setDetail(false); setEnquiry(true); }}>Send enquiry →</ActionButton></>
        : sent ? <div className="success-state"><div className="success-icon">✓</div><p>This is a demo. Your enquiry was not sent to a real supplier.</p><ActionButton className="full" onClick={closeOverlay}>Done</ActionButton></div>
          : <><p className="dialog-sub">Your request is for <b>{selectedSupplier.name}</b>.</p><label className="field-label">What do you need?<textarea defaultValue={`Please share your best price for ${selectedSupplier.product}.`}/></label><label className="field-label">Your name<input placeholder="Enter your name"/></label><label className="field-label">Mobile number<input inputMode="tel" placeholder="Enter mobile number"/></label><ActionButton className="full" onClick={() => setSent(true)}>Submit enquiry <span>→</span></ActionButton><p className="demo-note">Prototype only · no details are sent or stored.</p></>}
    </Modal>}
  </div>;
}

export default App;
