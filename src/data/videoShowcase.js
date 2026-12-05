const base = '/videos/hero';
export const showcaseVideos = [
  { id: 'event', to: '/venues', title: 'Event organisation', caption: 'Celebrations, beautifully created.', file: 'event-organisation' },
  { id: 'cooking', to: '/menu', title: 'Food preparation', caption: 'Fresh dishes, prepared with care.', file: 'food-preparation' },
  { id: 'service', to: '/menu', title: 'Catering service', caption: 'Thoughtful catering and hospitality.', file: 'catering-service' },
  { id: 'plating', to: '/menu', title: 'Food presentation', caption: 'Beautifully plated, every time.', file: 'food-plating' },
  { id: 'desserts', to: '/menu', title: 'Desserts and sweets', caption: 'Sweet moments for every celebration.', file: 'desserts-celebration' },
  { id: 'party', to: '/venues', title: 'Party and celebration', caption: 'Bringing people together in celebration.', file: 'party-celebration' },
].map((clip) => ({ ...clip, src: `${base}/${clip.file}.mp4`, poster: `${base}/posters/${clip.file}.webp` }));
