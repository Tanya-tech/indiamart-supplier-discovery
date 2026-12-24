import { useEffect, useState } from 'react';

const navItems = [
  { label: 'Home', icon: <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/> },
  { label: 'Search', icon: <><circle cx="10.8" cy="10.8" r="7.2"/><path d="m16 16 5 5"/></> },
  { label: 'Messages', icon: <><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-9l-5 3v-3H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/><path d="M7 11h.01M12 11h.01M17 11h.01" strokeWidth="3"/></> },
  { label: 'Enquiries', icon: <><rect x="4" y="2.5" width="16" height="19" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></> },
  { label: 'Profile', icon: <><circle cx="12" cy="7.5" r="4"/><path d="M4 21v-2a8 8 0 0 1 16 0v2z"/></> },
];

export function AppHeader({ logo, onMenu, onNotifications }) {
  return <header className="topbar ui-app-header">
    <button className="menu-button" aria-label="Open menu" onClick={onMenu}>☰</button>
    <div className="brand"><img className="brand-logo" src={logo} alt="IndiaMART"/><span className="buyer-label">BUYER</span></div>
    <button className="avatar" aria-label="Notifications" onClick={onNotifications}><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg></button>
  </header>;
}

export function ProductSearchField({ value, onChange, placeholder = 'What are you looking for?' }) {
  return <div className="searchbox ui-search-field">
    <span className="search-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/></svg></span>
    <input value={value} onChange={(event) => onChange(event.target.value)} aria-label="Search products and suppliers" placeholder={placeholder}/>
    <button className="camera-search" aria-label="Photo search"><svg viewBox="0 0 24 24"><path d="M4 8h3l1.5-2h7L17 8h3v11H4z"/><circle cx="12" cy="13" r="3"/></svg></button>
    <button className="voice-search" aria-label="Voice search"><svg viewBox="0 0 24 24"><rect x="9" y="3" width="6" height="12" rx="3"/><path d="M5 11v1a7 7 0 0 0 14 0v-1M12 19v3m-4 0h8"/></svg></button>
  </div>;
}

export function LocationSelector({ value, displayValue, options, onChange, label = 'SUPPLIER LOCATION' }) {
  const [open, setOpen] = useState(false);
  return <div className="location-wrap ui-location-selector">
    <button className="location-button" aria-expanded={open} onClick={() => setOpen(!open)}><span aria-hidden="true">⌖</span><span><small>{label}</small>{displayValue ?? value}<i aria-hidden="true">⌄</i></span></button>
    {open && <div className="location-menu" role="listbox" aria-label="Choose supplier location">{options.map((place) => <button key={place} role="option" aria-selected={place === value} onClick={() => { onChange(place); setOpen(false); }}>{place}{place === value && <span aria-hidden="true">✓</span>}</button>)}</div>}
  </div>;
}

export function LocationChipBar({ value, options, onChange, onNearMe }) {
  return <div className="location-chips ui-location-chips" role="group" aria-label="Choose supplier location">
    <button type="button" className={`location-chip near-me-chip ${value == null ? 'active' : ''}`} aria-pressed={value == null} onClick={onNearMe}><span aria-hidden="true">⌖</span>Near Me</button>
    {options.map((place) => <button type="button" key={place} className={`location-chip ${value === place ? 'active' : ''}`} aria-pressed={value === place} onClick={() => value === place ? onNearMe() : onChange(place)}>{place}{value === place && <span className="location-chip-clear" aria-label="Clear selected location">×</span>}</button>)}
  </div>;
}

export function FilterChip({ children, active = false, onClick, leading }) {
  return <button type="button" aria-pressed={active} onClick={onClick} className={`filter-chip ui-chip ${active ? 'active' : ''}`}>{leading}{children}</button>;
}

export function SegmentedControl({ value, options, onChange, label }) {
  return <div className="view-toggle ui-segmented-control" role="group" aria-label={label}>{options.map((option) => <button key={option.value} type="button" aria-pressed={value === option.value} onClick={() => onChange(option.value)} className={value === option.value ? 'current' : ''}>{option.icon}<span>{option.label}</span></button>)}</div>;
}

export function VerifiedBadge() { return <span className="verified ui-verified" title="Verified supplier" aria-label="Verified supplier">✓</span>; }

export function Rating({ value, reviews }) {
  return <span className="ui-rating"><span aria-hidden="true">★</span> <b>{value}</b>{reviews != null && <em> ({reviews})</em>}</span>;
}

export function ActionButton({ children, variant = 'primary', className = '', ...props }) {
  return <button type="button" className={`${variant === 'outline' ? 'outline-button' : 'primary-button'} ui-button ${className}`.trim()} {...props}>{children}</button>;
}

function SupplierAvatar({ supplier, className = '', index = 0 }) {
  const initials = supplier.name.split(' ').map((word) => word[0]).slice(0, 2).join('');
  return <div className={`supplier-logo ${className}`} style={{ '--logo-hue': `${(index * 43 + 182) % 360}` }} aria-hidden="true">{initials}</div>;
}

export function SupplierCard({ supplier, selected = false, isShortlisted = false, onSelect, onDetails, onEnquiry, onToggleShortlist, index = 0 }) {
  return <article className={`supplier-row ui-supplier-card ${selected ? 'highlighted' : ''}`} onClick={() => onSelect?.(supplier)}>
    <SupplierAvatar supplier={supplier} index={index}/>
    <div className="supplier-copy"><div className="supplier-name">{supplier.name}{supplier.verified && <VerifiedBadge/>}</div><div className="supplier-category">{supplier.businessType} · {supplier.category}</div>
      <div className="supplier-meta"><Rating value={supplier.rating} reviews={supplier.reviews}/><i>·</i><span>{supplier.area}</span>{Number.isFinite(supplier.distanceKm) && <><i>·</i><span>{supplier.distanceKm.toFixed(1)} km</span></>}</div>
      <div className="supplier-response-rate"><span aria-hidden="true">☎</span> {supplier.responseRate}% response rate</div>
      {supplier.price && <div className="supplier-price">{supplier.price}</div>}
      <div className="supplier-actions"><ActionButton onClick={(event) => { event.stopPropagation(); onEnquiry?.(supplier); }}>Get best price <span>→</span></ActionButton><ActionButton variant="outline" className="phone-action" onClick={(event) => { event.stopPropagation(); onDetails?.(supplier); }}>Details</ActionButton></div>
    </div>
    <button className={`row-more shortlist-bookmark ${isShortlisted ? 'saved' : ''}`} aria-label={`${isShortlisted ? 'Remove' : 'Add'} ${supplier.name} ${isShortlisted ? 'from' : 'to'} shortlist`} aria-pressed={isShortlisted} onClick={(event) => { event.stopPropagation(); onToggleShortlist?.(supplier); }}>{isShortlisted ? '★' : '☆'}</button>
  </article>;
}

export function SupplierPreviewCard({ supplier, buyerLocationLabel = 'your location', isShortlisted = false, onToggleShortlist, onClose, onDetails, onEnquiry }) {
  const [expanded, setExpanded] = useState(false);
  useEffect(() => setExpanded(false), [supplier?.id]);
  if (!supplier) return null;
  return <section className="preview-card ui-supplier-preview" aria-label={`${supplier.name} supplier preview`}>
    <button className="sheet-handle" aria-label={expanded ? 'Collapse supplier card' : 'Expand supplier card'} aria-expanded={expanded} onClick={() => setExpanded(!expanded)}><span/></button>
    <button className={`preview-shortlist ${isShortlisted ? 'saved' : ''}`} aria-label={`${isShortlisted ? 'Remove' : 'Add'} ${supplier.name} ${isShortlisted ? 'from' : 'to'} shortlist`} aria-pressed={isShortlisted} onClick={() => onToggleShortlist?.(supplier)}>{isShortlisted ? '★' : '☆'}</button>
    <button className="preview-close" onClick={onClose} aria-label="Close supplier preview">×</button>
    <button className="preview-top" onClick={() => setExpanded(!expanded)} aria-expanded={expanded}><SupplierAvatar supplier={supplier} className="large"/><div><div className="supplier-name">{supplier.name}{supplier.verified && <VerifiedBadge/>}</div><div className="supplier-category">{supplier.businessType} · {supplier.category}</div></div></button>
    {supplier.price && <div className="preview-price"><strong>{supplier.price}</strong><span>Indicative starting price</span></div>}
    <div className="preview-stats"><Rating value={supplier.rating} reviews={supplier.reviews}/><span>⌖ {supplier.area}, Bengaluru</span><span>{Number.isFinite(supplier.distanceKm) ? `${supplier.distanceKm.toFixed(1)} km from ${buyerLocationLabel}` : `${supplier.years} years in business`}</span></div>
    <div className="preview-response-rate"><span aria-hidden="true">☎</span> {supplier.responseRate}% response rate</div>
    {expanded && <div className="preview-extra"><span>{supplier.address}</span><span>{supplier.years} years in business</span></div>}
    <div className="preview-buttons"><ActionButton variant="outline" onClick={() => onDetails?.(supplier)}>View details</ActionButton><ActionButton onClick={() => onEnquiry?.(supplier)}>Send enquiry <span>→</span></ActionButton></div>
  </section>;
}

export function BottomNavigation({ active = 'Home', onChange }) {
  return <nav className="mobile-nav ui-bottom-navigation" aria-label="Main navigation">{navItems.map((item) => <button key={item.label} type="button" className={active === item.label ? 'nav-active' : ''} aria-current={active === item.label ? 'page' : undefined} onClick={() => onChange?.(item.label)}><svg viewBox="0 0 24 24" aria-hidden="true">{item.icon}</svg><span>{item.label}</span></button>)}</nav>;
}

export function Modal({ title, eyebrow, onClose, children }) {
  return <div className="modal-backdrop" onClick={onClose}><section className="dialog ui-modal" role="dialog" aria-modal="true" aria-label={title} onClick={(event) => event.stopPropagation()}><button className="dialog-close" onClick={onClose} aria-label="Close">×</button>{eyebrow && <div className="dialog-kicker">{eyebrow}</div>}<h2>{title}</h2>{children}</section></div>;
}

export function EmptyState({ title = 'No suppliers found', children, action }) {
  return <div className="ui-empty-state"><span className="ui-empty-icon" aria-hidden="true">⌕</span><h3>{title}</h3>{children && <p>{children}</p>}{action}</div>;
}

export const supplierNavOptions = [
  { value: 'list', label: 'List', icon: '☷' },
  { value: 'map', label: 'Map', icon: '⌖' },
];
