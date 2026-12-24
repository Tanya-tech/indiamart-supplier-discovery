export const enquiryRequirement = {
  id: 'REQ-BLR-10482',
  product: 'Industrial Pumps',
  quantity: '20 pieces',
  specifications: 'Centrifugal · 5 HP · Stainless steel',
  destination: {
    label: 'Indiranagar, Bengaluru',
    address: '12th Main Road, Indiranagar, Bengaluru',
    lat: 12.9784,
    lng: 77.6408,
  },
  supplierIds: ['sup-01', 'sup-02', 'sup-03', 'sup-05', 'sup-06'],
};

export const supplierResponses = {
  'sup-01': {
    status: 'responded',
    quotedPrice: '₹8,420 / piece',
    respondedAt: 'Today, 10:24 AM',
    dispatch: { label: 'Peenya dispatch warehouse', area: 'Peenya Industrial Area', lat: 13.0321, lng: 77.5162, sameAsBusiness: false, verified: true },
  },
  'sup-02': {
    status: 'responded',
    quotedPrice: '₹6,780 / piece',
    respondedAt: 'Today, 11:08 AM',
    dispatch: { label: 'Yeshwanthpur facility', area: 'Yeshwanthpur', lat: 13.0231, lng: 77.5518, sameAsBusiness: true, verified: true },
  },
  'sup-03': {
    status: 'awaiting',
  },
  'sup-05': {
    status: 'responded',
    quotedPrice: '₹9,650 / piece',
    respondedAt: 'Today, 12:16 PM',
    dispatch: { label: 'Bommasandra dispatch warehouse', area: 'Bommasandra Industrial Area', lat: 12.8165, lng: 77.6900, sameAsBusiness: false, verified: false },
  },
  'sup-06': {
    status: 'awaiting',
  },
};
