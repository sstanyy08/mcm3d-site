// Long-form copy for each service page. Each page targets one main search phrase.
export const serviceCopy: Record<string, {
  metaTitle: string; metaDesc: string; h1: string; intro: string;
  sections: { h: string; p: string }[]; deliverables: string[];
  gallery: { cat: 'exterior' | 'interior' | 'plans'; match?: string[] };
  faqs: [string, string][];
}> = {
  '3d-walkthrough-animation-chennai': {
    metaTitle: '3D Walkthrough Animation Company in Chennai | MCM3D',
    metaDesc: 'Cinematic 4K 3D walkthrough animations for apartments, villas and townships in Chennai. Drone-style aerials, interiors, landscape and lifestyle scenes by MCM3D.',
    h1: '3D walkthrough animation in Chennai',
    intro: 'A 3D walkthrough is the closest a buyer can get to standing inside a project before it is built. We direct each film like a short movie, with aerial establishing shots, a journey through the entrance, amenities and homes, and the light and life that make a place feel real.',
    sections: [
      { h: 'Built for launches, sales galleries and social', p: 'Our walkthroughs play on site-office screens, launch events, YouTube and your website. Every project also gets short vertical edits for Instagram Reels and WhatsApp, so your sales team has content for every channel.' },
      { h: 'Exterior, interior and landscape in one film', p: 'From the approach road and façade to the clubhouse, pool deck, terrace gardens and a furnished sample flat, we model and light everything in-house. Seasonal moods, twilight and night scenes help your project stand out from competing launches.' },
      { h: 'A process that protects your launch date', p: 'You approve a storyboard and camera path before rendering starts, then review preview cuts. Changes are made early, when they are cheap, so the final 4K film lands on time.' },
    ],
    deliverables: ['4K / Full HD master film', 'Vertical 9:16 cut-downs for Reels and Shorts', 'Licensed music and sound design', 'Logo animation and end card', 'Still frames for brochures'],
    gallery: { cat: 'exterior', match: ['sameera-estates-exterior-02', 'rld-altima-exterior-03', 'sidharth-solitaire-exterior-03', 'navins-aum-griha-exterior-07', 'sandp-enchante-exterior-02', 'rld-altima-exterior-01', 'raunaq-liverpool-exterior-07', 'sidharth-solitaire-balcony-02', 'dra-inara-exterior-01'] },
    faqs: [
      ['How long should a real estate walkthrough be?', 'For most residential projects 1.5–3 minutes works best: long enough to show the key spaces, short enough to hold attention. We also cut 15–30 second edits for social media.'],
      ['Can you show a project that only exists as drawings?', 'Yes. That is what most of our work is. We build the full 3D model from your architectural drawings, elevations and landscape plans.'],
    ],
  },
  '3d-exterior-rendering-chennai': {
    metaTitle: '3D Exterior Rendering Services in Chennai | Photoreal Elevations | MCM3D',
    metaDesc: 'Photoreal 3D exterior renderings for apartments, villas, commercial towers and townships: day, twilight, night and aerial views for hoardings and brochures. Chennai studio.',
    h1: '3D exterior rendering services in Chennai',
    intro: 'Your elevation is the first thing a buyer sees, on a hoarding, a property portal or a newspaper ad. We create photoreal exterior renderings with accurate materials, believable landscaping and cinematic light, so a project looks as good as it will be.',
    sections: [
      { h: 'Every view your campaign needs', p: 'Eye-level hero views, entrance and drop-off, aerial and site context, twilight and night shots, balcony views and amenity close-ups, planned together so your brochure tells a story.' },
      { h: 'For developers and architects', p: 'Developers use our exteriors to pre-sell; architects use them for client approvals, competitions and planning presentations. We work from your CAD drawings.' },
      { h: 'Print-ready quality', p: 'Renders are delivered at high resolution for large-format hoardings, with web-optimised versions for portals and social media.' },
    ],
    deliverables: ['Hero elevation (day / twilight / night)', 'Aerial and master-plan views', 'Entrance, amenity and balcony views', 'Print-resolution files for hoardings', 'Web and social sizes'],
    gallery: { cat: 'exterior', match: ['newyork-architect-exterior-04', 'sameera-estates-exterior-01', 'raunaq-liverpool-exterior-07', 'sidharth-solitaire-exterior-05', 'chennai-architect-exterior-02', 'sandp-enchante-exterior-03', 'dubai-architect-exterior-02', 'radiance-exterior-01', 'newyork-architect-exterior-02', 'sba-homes-exterior-01', 'sidharth-bliss-exterior-05', 'rld-altima-exterior-02'] },
    faqs: [
      ['How many exterior views do I need for a launch?', 'Most residential launches use 4–8 views: a hero elevation, an aerial, the entrance and 2–4 amenity or lifestyle views. We recommend a set based on your brochure and campaign.'],
      ['Can you match the exact materials and colours?', 'Yes. Share your material schedule or samples and we match finishes, glass tints and paint shades, with a preview round before final renders.'],
    ],
  },
  '3d-interior-rendering-chennai': {
    metaTitle: '3D Interior Rendering Services in Chennai | Show Flats & Clubhouses | MCM3D',
    metaDesc: 'Photoreal 3D interior renders of living rooms, bedrooms, kitchens, lobbies, clubhouses, gyms, spas and pools for real estate developers and interior designers in Chennai.',
    h1: '3D interior rendering services in Chennai',
    intro: 'Buyers fall in love with how a home feels. Our interior renderings combine considered styling, real-world materials and soft natural light to show apartments, villas and amenity spaces at their best, long before the show flat is ready.',
    sections: [
      { h: 'Homes and amenities', p: 'Living and dining spaces, bedrooms, kitchens and bathrooms, plus clubhouse lobbies, gyms, home theatres, indoor play areas, spas, yoga rooms and indoor pools.' },
      { h: 'Styled for your buyer', p: 'We style interiors for the audience you are selling to, from first-home buyers to luxury villa owners, with furniture, art and décor that feel current without dating quickly.' },
      { h: 'For interior designers too', p: 'Interior designers use our renders to win client approvals and present concepts clearly. We can work from your layouts, elevations and mood boards.' },
    ],
    deliverables: ['Living, dining and bedroom views', 'Kitchen and bathroom detail views', 'Clubhouse and amenity interiors', 'Day and evening lighting moods', 'Print and web resolutions'],
    gallery: { cat: 'interior' },
    faqs: [
      ['Do you design the interiors or follow ours?', 'Both. We can work strictly from your interior designer’s drawings, or propose styling and furniture ourselves for sales visualisation.'],
      ['Can interiors be included in a walkthrough?', 'Yes. The same interior models can be used in a 3D walkthrough, which keeps stills and film consistent.'],
    ],
  },
  'floor-plan-rendering-chennai': {
    metaTitle: '2D & 3D Floor Plan Rendering in Chennai | Isometric Unit Plans | MCM3D',
    metaDesc: 'Furnished 2D colour floor plans, 3D isometric unit plans and illustrated site plans for real estate brochures and sales kits. Chennai floor plan rendering studio.',
    h1: '2D & 3D floor plan rendering in Chennai',
    intro: 'Clear plans close sales. We turn technical drawings into furnished colour floor plans, 3D isometric unit views and illustrated master and site plans that buyers understand at a glance.',
    sections: [
      { h: '2D colour floor plans', p: 'Clean, furnished plans with consistent textures, labels and dimensions, matching your brochure design.' },
      { h: '3D isometric unit plans', p: 'Cut-away 3D views that show how each unit lives, with furniture, flooring and natural light, ideal for sales kits and property portals.' },
      { h: 'Site and master plans', p: 'Illustrated site and layout plans with landscaping, amenities and towers clearly marked for brochures and site-office displays.' },
    ],
    deliverables: ['2D furnished colour plans', '3D isometric unit plans', 'Typical floor plans', 'Illustrated site and master plans', 'Brochure-ready files'],
    gallery: { cat: 'plans' },
    faqs: [
      ['What drawings do you need?', 'CAD (DWG) floor plans with dimensions. For site plans, the layout plan with landscape and amenity markings.'],
      ['Can plans match our brochure style?', 'Yes. Share your brochure or brand guide and we match colours, fonts and labelling.'],
    ],
  },
};
