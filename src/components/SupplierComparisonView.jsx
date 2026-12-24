import { useEffect, useMemo, useState } from 'react';
import { Circle, MapContainer, Marker, Polygon, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ActionButton, AppHeader, BottomNavigation, Modal, LocationChipBar, Rating, VerifiedBadge, supplierNavOptions, SegmentedControl } from './ui.jsx';
import { BENGALURU_CITY_BOUNDARY, BUYER_LOCATIONS, distanceKm } from '../data/geo.js';
import { readBuyerLocation, readShortlist, writeBuyerLocation, writeShortlist } from '../data/prototypeStorage.js';
import logo from '../assets/indiamart-logo.png';

const alternativesRadii = [5, 10, 25];
const businessTypes = ['All types', 'Manufacturer', 'Wholesaler', 'Distributor', 'Trader'];

function comparePin(kind, number, selected) {
  return L.divIcon({
    className: `compare-map-pin ${kind}${selected ? ' selected' : ''}`,
    html: `<span>${number}</span>`,
    iconSize: [38, 44],
    iconAnchor: [19, 40],
  });
}

const buyerPin = L.divIcon({ className: 'buyer-location-pin', html: '<span><i></i></span>', iconSize: [38, 46], iconAnchor: [19, 42] });

function FitComparison({ suppliers, focus }) {
  const map = useMap();
  const boundsKey = suppliers.map((item) => `${item.id}:${item.lat},${item.lng}`).join('|');
  useEffect(() => {
    if (suppliers.length > 1) map.fitBounds(L.latLngBounds(suppliers.map((item) => [item.lat, item.lng])).pad(0.18), { maxZoom: 12, animate: false });
    else if (suppliers.length === 1) map.setView([suppliers[0].lat, suppliers[0].lng], 12, { animate: false });
  }, [boundsKey, map]);
  useEffect(() => {
    if (focus) map.flyTo([focus.lat, focus.lng], Math.max(map.getZoom(), 13), { duration: 0.25 });
  }, [focus, map]);
  return null;
}

function CompareSupplierCard({ supplier, distance, selected, nearbyCount, onSelect, onDetails, onEnquiry, onRemove, onExplore }) {
  return <article className={`compare-supplier-card ${selected ? 'selected' : ''}`} onClick={() => onSelect(supplier)}>
    <div className="compare-card-head"><div><h3>{supplier.name}{supplier.verified && <VerifiedBadge/>}</h3><p>{supplier.businessType} · {supplier.product}</p></div><button type="button" className="compare-remove" aria-label={`Remove ${supplier.name} from shortlist`} onClick={(event) => { event.stopPropagation(); onRemove(supplier); }}>×</button></div>
    <div className="compare-card-badges"><span className={supplier.locationVerified ? 'location-verified' : 'location-unverified'}>{supplier.locationVerified ? '✓ Location verified' : 'Location not verified'}</span><span>{supplier.premisesType}</span></div>
    {supplier.price && <div className="compare-price-row"><strong>{supplier.price}</strong><span>Indicative price</span></div>}
    <div className="compare-card-facts"><span><Rating value={supplier.rating} reviews={supplier.reviews}/></span><span>{distance.toFixed(1)} km away <small>approx. straight-line</small></span><span>{nearbyCount} nearby alternatives</span></div>
    <p className="compare-address">{supplier.address} · {supplier.area}</p>
    <div className="compare-card-actions"><button type="button" onClick={(event) => { event.stopPropagation(); onExplore(supplier); }}>Nearby</button><ActionButton variant="outline" onClick={(event) => { event.stopPropagation(); onDetails(supplier); }}>Details</ActionButton><ActionButton onClick={(event) => { event.stopPropagation(); onEnquiry(supplier); }}>Enquire</ActionButton></div>
  </article>;
}

function FeaturedSupplierCard({ supplier, tag, isSaved, onToggle }) {
  if (!supplier) return null;
  return <article className="featured-supplier-card">
    <span className={`featured-tier ${tag === 'Leading Supplier' ? 'leading' : 'star'}`}>{tag}</span>
    <h3>{supplier.name}{supplier.verified && <VerifiedBadge/>}</h3>
    <p>{supplier.businessType} · {supplier.area}</p>
    <div className="featured-supplier-meta"><Rating value={supplier.rating} reviews={supplier.reviews}/>{supplier.price && <strong>{supplier.price}</strong>}</div>
    <button type="button" aria-pressed={isSaved} onClick={() => onToggle(supplier)}>{isSaved ? 'Starred ✓' : '☆ Add to compare'}</button>
  </article>;
}

function NearbyCard({ supplier, distance, isSaved, onSelect, onAdd }) {
  return <article className="nearby-card" onClick={() => onSelect(supplier)}>
    <div><h4>{supplier.name}{supplier.verified && <VerifiedBadge/>}</h4><p>{supplier.businessType} · {supplier.category}</p><span>{supplier.area} · {distance.toFixed(1)} km</span></div>
    <button type="button" aria-pressed={isSaved} onClick={(event) => { event.stopPropagation(); onAdd(supplier); }}>{isSaved ? 'Added ✓' : '+ Shortlist'}</button>
  </article>;
}

export default function SupplierComparisonView({ suppliers, onBack, demo = false }) {
  const [shortlist, setShortlist] = useState(() => {
    const saved = readShortlist();
    if (!demo || saved.length >= 2) return saved;
    return [...saved, ...suppliers.slice(0, 2).map((supplier) => supplier.id).filter((id) => !saved.includes(id))].slice(0, 2);
  });
  const [buyerLocation, setBuyerLocation] = useState(readBuyerLocation);
  const [view, setView] = useState('map');
  const [selectedId, setSelectedId] = useState(() => readShortlist()[0] ?? (demo ? suppliers[0]?.id : null));
  const [nearbyRadius, setNearbyRadius] = useState(5);
  const [nearbyType, setNearbyType] = useState('All types');
  const [focus, setFocus] = useState(null);
  const [expanded, setExpanded] = useState(false);
  const [dialog, setDialog] = useState(null);

  const location = BUYER_LOCATIONS[buyerLocation] ?? BUYER_LOCATIONS.Bengaluru;
  const supplierById = useMemo(() => new Map(suppliers.map((supplier) => [supplier.id, supplier])), [suppliers]);
  const shortlisted = shortlist.map((id) => supplierById.get(id)).filter(Boolean).map((supplier) => ({ ...supplier, buyerDistance: distanceKm(location, supplier) }));
  const leadingSupplier = useMemo(() => [...suppliers].sort((a, b) => (Number(b.verified) * 2 + b.responseRate / 100 + b.rating / 5) - (Number(a.verified) * 2 + a.responseRate / 100 + a.rating / 5))[0] ?? null, [suppliers]);
  const starSupplier = useMemo(() => [...suppliers].filter((supplier) => supplier.id !== leadingSupplier?.id).sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)[0] ?? null, [leadingSupplier, suppliers]);
  const selectedSupplier = supplierById.get(selectedId) ?? shortlisted[0] ?? null;
  const alternatives = useMemo(() => {
    if (!selectedSupplier) return [];
    const shortlistedIds = new Set(shortlist);
    return suppliers.filter((supplier) => supplier.id !== selectedSupplier.id
      && !shortlistedIds.has(supplier.id)
      && supplier.product === selectedSupplier.product
      && (nearbyType === 'All types' || supplier.businessType === nearbyType)
      && distanceKm(selectedSupplier, supplier) <= nearbyRadius)
      .map((supplier) => ({ ...supplier, nearbyDistance: distanceKm(selectedSupplier, supplier), buyerDistance: distanceKm(location, supplier) }))
      .sort((a, b) => a.nearbyDistance - b.nearbyDistance);
  }, [location, nearbyRadius, nearbyType, selectedSupplier, shortlist, suppliers]);
  const mapItems = [...shortlisted, ...alternatives];

  useEffect(() => writeShortlist(shortlist), [shortlist]);
  const addOrRemove = (supplier) => setShortlist((current) => current.includes(supplier.id)
    ? current.filter((id) => id !== supplier.id)
    : [...current, supplier.id]);
  const remove = (supplier) => {
    setShortlist((current) => current.filter((id) => id !== supplier.id));
    if (selectedId === supplier.id) setSelectedId(shortlist.find((id) => id !== supplier.id) ?? null);
  };
  const select = (supplier) => { setSelectedId(supplier.id); setFocus(supplier); };
  const setLocation = (value) => { setBuyerLocation(value); writeBuyerLocation(value); };
  const nearbyCount = (supplier) => suppliers.filter((other) => other.id !== supplier.id && !shortlist.includes(other.id)
    && other.product === supplier.product && distanceKm(supplier, other) <= 5).length;

  return <div className="app-shell comparison-shell">
    <AppHeader logo={logo}/>
    <main>
      <section className="comparison-header"><button className="comparison-back" onClick={onBack}>← Discovery</button><div><h1>Compare suppliers</h1><p>{shortlisted.length} shortlisted · Sample locations around Bengaluru{demo && ' · Demo shortlist'}</p></div><LocationChipBar value={buyerLocation} options={Object.keys(BUYER_LOCATIONS)} onChange={setLocation} onNearMe={() => setLocation(null)}/></section>
      {shortlisted.length < 2 ? <section className="comparison-empty"><div>☆</div><h2>Shortlist at least two suppliers</h2><p>Add suppliers from Discovery to compare their locations, distance and nearby alternatives here.</p><ActionButton onClick={onBack}>Back to Discovery</ActionButton></section> : <>
        <div className="comparison-toolbar"><div className="comparison-key"><span className="key-shortlist"/> Shortlisted <span className="key-alternative"/> Nearby alternatives</div><SegmentedControl value={view} options={supplierNavOptions} onChange={setView} label="Choose comparison view"/></div>
        <section className="featured-suppliers" aria-label="Recommended suppliers"><div className="featured-suppliers-heading"><div><h2>Top suppliers for {shortlisted[0]?.product ?? 'your product'}</h2><p>IndiaMART supplier tags · sample recommendations</p></div></div><div className="featured-suppliers-track"><FeaturedSupplierCard supplier={leadingSupplier} tag="Leading Supplier" isSaved={shortlist.includes(leadingSupplier?.id)} onToggle={addOrRemove}/><FeaturedSupplierCard supplier={starSupplier} tag="Star Supplier" isSaved={shortlist.includes(starSupplier?.id)} onToggle={addOrRemove}/></div></section>
        <section className={`comparison-layout ${view}`}>
          <div className="comparison-map" aria-label="Shortlisted supplier comparison map">
            <MapContainer center={[location.lat, location.lng]} zoom={11} zoomControl scrollWheelZoom preferCanvas>
              <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
              <Polygon positions={BENGALURU_CITY_BOUNDARY} pathOptions={{ color: '#00988c', weight: 1.5, opacity: 0.45, dashArray: '6 5', fillOpacity: 0.025 }}/>
              <Marker position={[location.lat, location.lng]} icon={buyerPin} zIndexOffset={1000} title={`Your location: ${location.label}`}/>
              {selectedSupplier && <><Circle center={[selectedSupplier.lat, selectedSupplier.lng]} radius={nearbyRadius * 1000} pathOptions={{ color: '#df8a36', weight: 1, dashArray: '5 6', fillColor: '#f0ad67', fillOpacity: 0.035 }}/><Marker position={[selectedSupplier.lat, selectedSupplier.lng]} icon={comparePin('shortlisted', '★', true)} title={`${selectedSupplier.name}, selected`}/></>}
              {shortlisted.filter((item) => item.id !== selectedSupplier?.id).map((supplier, index) => <Marker key={supplier.id} position={[supplier.lat, supplier.lng]} icon={comparePin('shortlisted', index + 1, false)} eventHandlers={{ click: () => select(supplier) }} title={`${supplier.name}, shortlisted`}/>) }
              {alternatives.map((supplier) => <Marker key={supplier.id} position={[supplier.lat, supplier.lng]} icon={comparePin('alternative', '+', false)} eventHandlers={{ click: () => select(supplier) }} title={`${supplier.name}, nearby alternative`}/>) }
              <FitComparison suppliers={mapItems} focus={focus}/>
            </MapContainer>
            {selectedSupplier && <div className="selected-map-label"><b>{selectedSupplier.name}</b><span>{selectedSupplier.premisesType} · {selectedSupplier.buyerDistance?.toFixed(1) ?? distanceKm(location, selectedSupplier).toFixed(1)} km from {location.label}</span></div>}
          </div>
          <aside className={`comparison-panel ${expanded ? 'expanded' : ''}`}>
            <button className="comparison-sheet-handle" aria-label={expanded ? 'Collapse comparison panel' : 'Expand comparison panel'} onClick={() => setExpanded(!expanded)}><span/></button>
            <div className="comparison-panel-heading"><div><h2>Shortlisted suppliers</h2><span>{shortlisted.length} suppliers · {location.label} reference</span></div><button onClick={() => setShortlist([])}>Clear all</button></div>
            <div className="comparison-cards">{shortlisted.map((supplier) => <CompareSupplierCard key={supplier.id} supplier={supplier} distance={supplier.buyerDistance} selected={supplier.id === selectedSupplier?.id} nearbyCount={nearbyCount(supplier)} onSelect={select} onDetails={(item) => setDialog({ type: 'details', supplier: item })} onEnquiry={(item) => setDialog({ type: 'enquiry', supplier: item })} onRemove={remove} onExplore={(item) => { select(item); setExpanded(true); }}/>)}</div>
            {selectedSupplier && <section className="nearby-section"><div className="nearby-heading"><div><h2>Nearby alternatives</h2><p>Same product · within {nearbyRadius} km of {selectedSupplier.name}</p></div></div><div className="nearby-controls"><label>Radius<select value={nearbyRadius} onChange={(event) => setNearbyRadius(Number(event.target.value))}>{alternativesRadii.map((radius) => <option key={radius} value={radius}>{radius} km</option>)}</select></label><label>Business type<select value={nearbyType} onChange={(event) => setNearbyType(event.target.value)}>{businessTypes.map((type) => <option key={type}>{type}</option>)}</select></label></div>{alternatives.length ? alternatives.map((supplier) => <NearbyCard key={supplier.id} supplier={supplier} distance={supplier.nearbyDistance} isSaved={shortlist.includes(supplier.id)} onSelect={select} onAdd={addOrRemove}/>) : <p className="nearby-empty">No other matching suppliers within this radius. Try a larger radius or another business type.</p>}</section>}
          </aside>
        </section>
      </>}
    </main>
    <BottomNavigation active="Search"/>
    {dialog && <Modal title={dialog.type === 'details' ? dialog.supplier.name : dialog.type === 'sent' ? 'Request noted!' : 'Send enquiry'} eyebrow={dialog.type === 'details' ? 'SUPPLIER LOCATION' : 'QUICK ENQUIRY · DEMO'} onClose={() => setDialog(null)}>{dialog.type === 'details' ? <><p className="dialog-sub">{dialog.supplier.businessType} · {dialog.supplier.product}</p><div className="detail-grid"><div><small>PREMISES</small><b>{dialog.supplier.premisesType}</b></div><div><small>LOCATION STATUS</small><b>{dialog.supplier.locationVerified ? 'Location verified' : 'Not verified'}</b></div><div><small>ADDRESS</small><b>{dialog.supplier.address}</b></div><div><small>DISTANCE</small><b>{distanceKm(location, dialog.supplier).toFixed(1)} km · approximate straight-line</b></div><div><small>RATING</small><b>★ {dialog.supplier.rating} ({dialog.supplier.reviews})</b></div><div><small>CALL RESPONSE</small><b>{dialog.supplier.responseRate}%</b></div></div><ActionButton className="full" onClick={() => setDialog({ type: 'enquiry', supplier: dialog.supplier })}>Send enquiry →</ActionButton></> : dialog.type === 'sent' ? <div className="success-state"><div className="success-icon">✓</div><p>This is a demo. No enquiry was sent.</p><ActionButton className="full" onClick={() => setDialog(null)}>Done</ActionButton></div> : <><p className="dialog-sub">Enquiry for <b>{dialog.supplier.name}</b>. This is a local prototype; nothing will be sent.</p><label className="field-label">What do you need?<textarea defaultValue={`Please share details and pricing for ${dialog.supplier.product}.`}/></label><ActionButton className="full" onClick={() => setDialog({ type: 'sent', supplier: dialog.supplier })}>Submit enquiry</ActionButton></>}</Modal>}
  </div>;
}
