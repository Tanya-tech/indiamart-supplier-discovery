import { useState } from 'react';
import logo from '../assets/indiamart-logo.png';
import suppliers from '../data/suppliers.json';
import { ActionButton, AppHeader, BottomNavigation, EmptyState, FilterChip, LocationSelector, Modal, ProductSearchField, Rating, SegmentedControl, SupplierCard, SupplierPreviewCard, VerifiedBadge } from './ui.jsx';

const demoSupplier = suppliers[0];

export default function ComponentCatalog() {
  const [query, setQuery] = useState('industrial pumps');
  const [location, setLocation] = useState('All Bengaluru');
  const [filter, setFilter] = useState('All suppliers');
  const [view, setView] = useState('map');
  const [modalOpen, setModalOpen] = useState(false);

  return <div className="app-shell ui-catalog-shell">
    <AppHeader logo={logo}/>
    <main className="ui-catalog">
      <header className="ui-catalog-heading"><span>INDIAMART BUYER APP</span><h1>Component library</h1><p>Reusable pieces for building and changing screens. Try the controls below to preview their states.</p></header>
      <section className="ui-catalog-section"><h2>Search and location</h2><ProductSearchField value={query} onChange={setQuery}/><LocationSelector value={location} displayValue="Bengaluru" options={['All Bengaluru','Peenya Industrial Area','Whitefield','Electronic City']} onChange={setLocation}/></section>
      <section className="ui-catalog-section"><h2>Chips and view switch</h2><div className="ui-catalog-row">{['All suppliers','Verified','4.5+ rating'].map((item) => <FilterChip key={item} active={filter === item} onClick={() => setFilter(item)} leading={item === 'Verified' && <span className="tiny-check">✓</span>}>{item}</FilterChip>)}</div><div className="ui-catalog-row"><SegmentedControl value={view} onChange={setView} label="Example view switch" options={[{value:'list',label:'List',icon:'☷'},{value:'map',label:'Map',icon:'⌖'}]}/></div></section>
      <section className="ui-catalog-section"><h2>Supplier trust and actions</h2><div className="ui-catalog-row ui-catalog-facts"><VerifiedBadge/><Rating value={demoSupplier.rating} reviews={demoSupplier.reviews}/></div><div className="ui-catalog-row"><ActionButton>Primary action</ActionButton><ActionButton variant="outline">Secondary action</ActionButton></div></section>
      <section className="ui-catalog-section"><h2>Supplier card</h2><SupplierCard supplier={demoSupplier} onSelect={() => {}} onDetails={() => {}} onEnquiry={() => {}}/></section>
      <section className="ui-catalog-section ui-catalog-map-demo"><h2>Map preview card</h2><SupplierPreviewCard supplier={demoSupplier} onClose={() => {}} onDetails={() => {}} onEnquiry={() => {}}/></section>
      <section className="ui-catalog-section"><h2>Empty results</h2><EmptyState title="No suppliers found" action={<ActionButton variant="outline">Clear filters</ActionButton>}>Try changing the location or clearing a filter.</EmptyState></section>
      <section className="ui-catalog-section"><h2>Dialog</h2><ActionButton onClick={() => setModalOpen(true)}>Preview dialog</ActionButton></section>
      <section className="ui-catalog-section"><h2>Bottom navigation</h2><p>The app navigation stays fixed to the screen bottom on phone layouts.</p></section>
    </main>
    <BottomNavigation active="Home"/>
    {modalOpen && <Modal eyebrow="EXAMPLE COMPONENT" title="Reusable dialog" onClose={() => setModalOpen(false)}><p className="dialog-sub">Use this pattern for details, filters, and enquiry steps.</p><ActionButton className="full" onClick={() => setModalOpen(false)}>Done</ActionButton></Modal>}
  </div>;
}
