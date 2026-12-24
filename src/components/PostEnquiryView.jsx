import { useEffect, useMemo, useState } from 'react';
import { MapContainer, Marker, Polyline, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import { ActionButton, AppHeader, BottomNavigation, Modal, Rating, SegmentedControl, VerifiedBadge, supplierNavOptions } from './ui.jsx';
import { BUYER_LOCATIONS, distanceKm } from '../data/geo.js';
import { enquiryRequirement, supplierResponses } from '../data/enquiryResponses.js';
import logo from '../assets/indiamart-logo.png';

function enquiryPin(kind, selected = false) {
  const mark = kind === 'responded' ? '✓' : kind === 'awaiting' ? '•' : kind === 'dispatch' ? 'D' : kind === 'buyer' ? '●' : '⌖';
  return L.divIcon({
    className: `enquiry-map-pin ${kind}${selected ? ' selected' : ''}`,
    html: `<span>${mark}</span>`,
    iconSize: kind === 'destination' ? [40, 48] : [36, 42],
    iconAnchor: kind === 'destination' ? [20, 44] : [18, 38],
  });
}

const buyerLocationIcon = L.divIcon({
  className: 'buyer-location-pin',
  html: '<span><i></i></span>',
  iconSize: [38, 46],
  iconAnchor: [19, 42],
});

function FocusRequirementMap({ rows, selected, location }) {
  const map = useMap();
  useEffect(() => {
    const points = [...rows.map((row) => [row.lat, row.lng]), ...rows.filter((row) => row.dispatch).map((row) => [row.dispatch.lat, row.dispatch.lng]), [location.lat, location.lng]];
    if (points.length > 1) map.fitBounds(L.latLngBounds(points).pad(0.16), { maxZoom: 12, animate: false });
  }, [location.lat, location.lng, map, rows]);
  useEffect(() => {
    if (selected) map.flyTo([selected.lat, selected.lng], Math.max(map.getZoom(), 12), { duration: 0.28 });
  }, [map, selected]);
  return null;
}

function ResponseCard({ item, selected, followUpSent, onSelect, onResponse, onFollowUp, compact = false }) {
  const responded = item.status === 'responded';
  return <article className={`response-card ${compact ? 'compact' : ''} ${selected ? 'selected' : ''} ${responded ? 'responded' : 'awaiting'}`} onClick={() => onSelect(item)}>
    <div className="response-card-heading"><div><h3>{item.name}{item.verified && <VerifiedBadge/>}</h3><p>{item.businessType} · {item.product}</p></div><span className={`response-status ${responded ? 'responded' : 'awaiting'}`}>{responded ? 'Responded' : 'Awaiting response'}</span></div>
    <div className="response-card-meta"><Rating value={item.rating} reviews={item.reviews}/><span>⌖ {item.area}</span></div>
    {responded ? <>
      <div className="response-price"><span>Quoted price</span><strong>{item.quotedPrice}</strong></div>
      <div className="response-dispatch"><span className="dispatch-pin-small">D</span><div><b>Dispatch: {item.dispatch.label}</b><span>{item.dispatch.area} · {item.dispatch.verified ? 'Location verified' : 'Not verified'}</span></div><strong>{item.deliveryDistance.toFixed(1)} km from you</strong></div>
      <div className="response-foot"><span>{item.respondedAt}</span><span>{item.dispatch.sameAsBusiness ? 'Same as business address' : 'Separate dispatch location'}</span></div>
      <ActionButton className="response-action" onClick={(event) => { event.stopPropagation(); onResponse(item); }}>View quotation →</ActionButton>
    </> : <>
      <div className="response-pending-copy">No quotation received yet · Business location: {item.area}</div>
      <div className="response-foot"><span>Requirement sent · awaiting supplier</span></div>
      <ActionButton variant="outline" className="response-action follow-up-action" onClick={(event) => { event.stopPropagation(); onFollowUp(item); }}>{followUpSent ? 'Follow-up requested ✓' : 'Follow up'}</ActionButton>
    </>}
  </article>;
}

export default function PostEnquiryView({ suppliers, onBack }) {
  const [view, setView] = useState('map');
  const [filter, setFilter] = useState('All suppliers');
  const [selectedId, setSelectedId] = useState(null);
  const [followUps, setFollowUps] = useState([]);
  const [dialog, setDialog] = useState(null);
  const location = BUYER_LOCATIONS.Bengaluru;
  const rows = useMemo(() => enquiryRequirement.supplierIds.map((id) => {
    const supplier = suppliers.find((item) => item.id === id);
    const response = supplierResponses[id];
    if (!supplier || !response) return null;
    const deliveryDistance = response.dispatch ? distanceKm(response.dispatch, location) : null;
    return { ...supplier, ...response, deliveryDistance };
  }).filter(Boolean), [suppliers]);
  const respondedCount = rows.filter((item) => item.status === 'responded').length;
  const filteredRows = useMemo(() => {
    const filtered = rows.filter((item) => {
      if (filter === 'Responded') return item.status === 'responded';
      if (filter === 'Awaiting response') return item.status === 'awaiting';
      if (filter === 'Verified') return item.verified;
      return true;
    });
    return [...filtered].sort((a, b) => Number(b.status === 'responded') - Number(a.status === 'responded') || (a.deliveryDistance ?? Infinity) - (b.deliveryDistance ?? Infinity));
  }, [filter, rows]);
  const visibleSelected = filteredRows.find((item) => item.id === selectedId) ?? null;
  useEffect(() => {
    if (selectedId && !filteredRows.some((item) => item.id === selectedId)) setSelectedId(null);
  }, [filteredRows, selectedId]);

  const chooseSupplier = (item) => setSelectedId(item.id);
  const followUp = (item) => setFollowUps((current) => current.includes(item.id) ? current : [...current, item.id]);
  const goBack = () => { if (onBack) onBack(); else window.location.href = window.location.pathname; };

  return <div className="app-shell post-enquiry-shell">
    <AppHeader logo={logo}/>
    <main>
      <section className="post-enquiry-heading"><button type="button" className="comparison-back" onClick={goBack}>← Enquiries</button><div><span className="post-kicker">POST-ENQUIRY · REQUIREMENT</span><h1>{enquiryRequirement.product}</h1><p>Requirement {enquiryRequirement.id} · Submitted today</p></div></section>
      <section className="requirement-summary" aria-label="Requirement summary">
        <div><small>QUANTITY & SPECIFICATIONS</small><strong>{enquiryRequirement.quantity}</strong><span>{enquiryRequirement.specifications}</span></div>
        <div><small>DELIVER TO</small><strong>{enquiryRequirement.destination.label}</strong><span>{enquiryRequirement.destination.address}</span></div>
      </section>
      <section className="post-controls" aria-label="Supplier response filters">
        <div className="post-filter-chips">{['All suppliers', 'Responded', 'Awaiting response', 'Verified'].map((item) => <button key={item} className={filter === item ? 'active' : ''} type="button" aria-pressed={filter === item} onClick={() => setFilter(item)}>{item}{item === 'Responded' ? ` ${respondedCount}` : item === 'Awaiting response' ? ` ${rows.length - respondedCount}` : ''}</button>)}</div>
        <SegmentedControl value={view} options={supplierNavOptions} onChange={setView} label="Choose map or list view"/>
      </section>
      <section className={`post-enquiry-layout ${view}`}>
        <div className="post-map" aria-label="Responding suppliers and dispatch locations">
          <MapContainer center={[location.lat, location.lng]} zoom={11} scrollWheelZoom zoomControl={false} attributionControl={false} preferCanvas>
            <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"/>
            <Marker position={[location.lat, location.lng]} icon={buyerLocationIcon} zIndexOffset={1000} title={`Your selected location: ${location.label}`}/>
            {filteredRows.map((item) => <Marker key={`${item.id}-business`} position={[item.lat, item.lng]} opacity={item.status === 'responded' ? 1 : 0.46} icon={enquiryPin(item.status, item.id === selectedId)} eventHandlers={{ click: () => chooseSupplier(item) }} title={`${item.name} · ${item.status === 'responded' ? 'Responded' : 'Awaiting response'} · business location`}/>)}
            {filteredRows.filter((item) => item.status === 'responded').map((item) => <Marker key={`${item.id}-dispatch`} position={[item.dispatch.lat, item.dispatch.lng]} opacity={item.id === selectedId ? 1 : 0.72} icon={enquiryPin('dispatch', item.id === selectedId)} eventHandlers={{ click: () => chooseSupplier(item) }} title={`${item.name} · dispatch at ${item.dispatch.label}`}/>)}
            {visibleSelected?.status === 'responded' && <Polyline positions={[[visibleSelected.dispatch.lat, visibleSelected.dispatch.lng], [location.lat, location.lng]]} pathOptions={{ color: '#34368f', weight: 3, opacity: 0.84, dashArray: '7 6' }}/>}
            <FocusRequirementMap rows={filteredRows} selected={visibleSelected} location={location}/>
          </MapContainer>
          {view === 'map' && visibleSelected && <div className="post-map-selected-card" aria-label="Selected supplier card"><ResponseCard item={visibleSelected} selected followUpSent={followUps.includes(visibleSelected.id)} onSelect={chooseSupplier} onResponse={(supplier) => setDialog({ type: 'response', supplier })} onFollowUp={followUp}/></div>}
        </div>
        {view === 'list' && <aside className="post-supplier-panel">
          <button className="post-panel-handle" type="button" aria-label="Expand supplier responses"><span/></button>
          <div className="post-list-heading"><div><h2>Supplier responses</h2><p>{filteredRows.length} of {rows.length} suppliers · {filter}</p></div><span>{respondedCount}/{rows.length} replied</span></div>
          <div className="post-response-list">{filteredRows.map((item) => <ResponseCard key={item.id} item={item} selected={item.id === selectedId} followUpSent={followUps.includes(item.id)} onSelect={chooseSupplier} onResponse={(supplier) => setDialog({ type: 'response', supplier })} onFollowUp={followUp}/>)}</div>
        </aside>}
      </section>
    </main>
    <BottomNavigation active="Enquiries" onChange={(label) => { if (label === 'Home' || label === 'Search') goBack(); }}/>
    <div className="post-map-attribution"><span className="leaflet-attribution-mark" aria-hidden="true">▰</span> Leaflet&nbsp; | &nbsp;© <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a> contributors</div>
    {dialog && <Modal title={dialog.supplier.name} eyebrow="SUPPLIER QUOTATION · DEMO" onClose={() => setDialog(null)}><p className="dialog-sub">Quotation for {enquiryRequirement.quantity} of {enquiryRequirement.product}.</p><div className="detail-grid"><div><small>QUOTED PRICE</small><b>{dialog.supplier.quotedPrice}</b></div><div><small>DISPATCH LOCATION</small><b>{dialog.supplier.dispatch.label}</b></div><div><small>DISTANCE FROM YOUR LOCATION</small><b>{dialog.supplier.deliveryDistance.toFixed(1)} km · straight-line estimate</b></div><div><small>LOCATION CHECK</small><b>{dialog.supplier.dispatch.verified ? 'Dispatch location verified' : 'Not verified'}</b></div><div><small>RESPONSE RECEIVED</small><b>{dialog.supplier.respondedAt}</b></div><div><small>REGISTERED ADDRESS</small><b>{dialog.supplier.dispatch.sameAsBusiness ? 'Same as dispatch location' : 'Different from dispatch location'}</b></div></div><ActionButton className="full" onClick={() => setDialog(null)}>Close quotation</ActionButton></Modal>}
  </div>;
}
