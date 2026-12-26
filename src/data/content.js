// Draft copy. GRT should confirm every statement here before it goes live.
export const products = [
  { slug: 'portable-storage', name: 'Portable Storage Containers', art: 'storage',
    summary: 'Lockable steel units for tools, materials and stock that need to move with the work.',
    uses: ['Construction site stores', 'Seasonal and overflow stock', 'Equipment and spares'],
    options: ['Door position and locking', 'Internal shelving and racking', 'Ventilation', 'Paint colour and branding'] },
  { slug: 'site-office', name: 'Site Office Containers', art: 'office',
    summary: 'Fitted workspaces for project teams, delivered to site as a single unit.',
    uses: ['Project and engineer offices', 'Security cabins', 'Meeting and rest rooms'],
    options: ['Windows and door layout', 'Insulation and wall lining', 'Electrical points and lighting', 'Partitions and furniture'] },
  { slug: 'truck-mounted', name: 'Truck-Mounted Containers', art: 'truck',
    summary: 'Cargo bodies built to suit a truck chassis and the goods it carries.',
    uses: ['Parcel and goods transport', 'Industrial supply runs', 'Mobile stores'],
    options: ['Body size to chassis', 'Rear and side doors', 'Lashing points', 'Floor material'] },
  { slug: 'vehicle-mounted', name: 'Vehicle-Mounted Containers', art: 'van',
    summary: 'Compact bodies for light commercial vehicles on local delivery and service routes.',
    uses: ['Last-mile delivery', 'Service and maintenance vans', 'Mobile retail'],
    options: ['Body size to vehicle', 'Shutter or hinged doors', 'Compartments', 'Branding panels'] },
  { slug: 'custom-industrial', name: 'Custom Industrial Containers', art: 'custom',
    summary: 'Enclosures designed around your equipment, process or site constraints.',
    uses: ['Plant and equipment enclosures', 'Workshop modules', 'Special-purpose units'],
    options: ['Dimensions and openings', 'Louvres and access panels', 'Base frame and lifting points', 'Surface finish'] },
];

export const industries = [
  ['Construction and infrastructure', 'Site offices, stores and security cabins that relocate between projects.'],
  ['Manufacturing and engineering', 'Equipment enclosures and on-premise storage.'],
  ['Textiles', 'Storage and transport bodies for yarn, fabric and finished goods.'],
  ['Logistics and transport', 'Truck and light-vehicle cargo bodies.'],
  ['Agriculture and food supply', 'Dry storage and goods movement.'],
  ['Events, retail and services', 'Temporary offices, kiosks and mobile units.'],
];

export const process = [
  ['Requirement', 'We record the use, size, site and vehicle details.'],
  ['Design', 'A drawing and specification are prepared for your approval.'],
  ['Cutting and forming', 'Steel sections and sheets are prepared to the drawing.'],
  ['Fabrication', 'The frame is assembled and panels are welded.'],
  ['Finishing', 'Surfaces are prepared, primed and painted.'],
  ['Fit-out and dispatch', 'Doors, fittings and services go in before delivery.'],
];

export const checks = [
  ['Material', 'Sections and sheet checked against the approved specification.'],
  ['Dimensions', 'Frame squareness and overall size checked against the drawing.'],
  ['Welds', 'Joints visually inspected before surface preparation.'],
  ['Finish', 'Coating coverage and appearance checked.'],
  ['Function', 'Doors, locks, seals and fittings operated before dispatch.'],
];
