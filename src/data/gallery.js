// Venue photos live in /public/gallery/, with a 900px-wide WebP copy of each in
// /public/gallery/thumbs/<file name>.webp (used in the grid; the viewer loads
// the full photo). When adding a photo, add its thumbnail too.
export const galleryCategories = [
  'All', 'Interior', 'Events', 'Dining', 'Exterior', 'Bride/Groom Room', 'Restrooms',
];

const photo = (file, category, alt, portrait = false) => ({
  id: file,
  category,
  alt,
  portrait,
  src: `/gallery/${file}`,
  thumb: `/gallery/thumbs/${file}.webp`,
});

// Shown in this order, best first.
export const galleryImages = [
  photo('interior4.jpg', 'Interior', 'Floral ring stage with red carpet'),
  photo('interior2.jpg', 'Interior', 'Banquet hall with gold-sashed chairs'),
  photo('events3.jpeg', 'Events', 'Stage with a white and gold sofa'),
  photo('events.jpeg', 'Events', 'Dance performance on stage'),
  photo('dining.jpeg', 'Dining', 'Banana-leaf feast in the dining hall'),
  photo('interior1.jpg', 'Interior', 'Banquet hall ready for guests'),
  photo('events4.jpeg', 'Events', 'Families seated for a function'),
  photo('interior5.jpg', 'Interior', 'Balloon arch around the LED wall'),
  photo('exterior3.jpg', 'Exterior', 'The building from the street'),
  photo('events2.jpg', 'Events', 'Guests in front of the LED wall'),
  photo('dining5.jpeg', 'Dining', 'Guests enjoying a traditional meal'),
  photo('exterior6.jpeg', 'Exterior', 'Red-carpet entrance'),
  photo('events13.jpeg', 'Events', 'Sparklers on stage'),
  photo('interior8.jpeg', 'Interior', 'A full house facing the stage'),
  photo('events8.jpeg', 'Events', 'Guests in the front row'),
  photo('exterior5.jpeg', 'Exterior', 'Entrance decorated for an event', true),
  photo('interior3.jpg', 'Interior', 'Satin-covered seating'),
  photo('events1.jpg', 'Events', 'Audience during a programme'),
  photo('interior7.jpeg', 'Interior', 'Lounge seating on the marble floor'),
  photo('events11.jpeg', 'Events', 'Speaker on stage'),
  photo('interior4.jpeg', 'Interior', 'Sofa seating beside the brass lamp'),
  photo('events5.jpeg', 'Events', 'Honouring a guest with a shawl'),
  photo('events12.jpeg', 'Events', 'Guests on the sofas'),
  photo('events10.jpeg', 'Events', 'Presenting a memento on stage'),
  photo('interior9.jpeg', 'Interior', 'Guests watching the stage'),
  photo('events7.jpeg', 'Events', 'Guests sharing a moment'),
  photo('events9.jpeg', 'Events', 'Speech during an event'),
  photo('interior5.jpeg', 'Interior', 'LED wall with a welcome message'),
  photo('exterior2.jpg', 'Exterior', 'Front view of the building', true),
  photo('exterior1.jpg', 'Exterior', 'SASA Party Hall sign board'),
  photo('exterior7.jpeg', 'Exterior', 'Welcome board at the entrance', true),
  photo('dining2.jpeg', 'Dining', 'Open dining hall floor'),
  photo('dining3.jpeg', 'Dining', 'Dining hall before setup'),
  photo('dining1.jpeg', 'Dining', 'Hand-wash area'),
  photo('brideroom1.jpg', 'Bride/Groom Room', 'Dressing table'),
  photo('brideroom2.jpg', 'Bride/Groom Room', 'Air-conditioned room'),
  photo('brideroom3.jpg', 'Bride/Groom Room', 'Room entrance'),
  photo('restroom1.jpg', 'Restrooms', 'Wash basins'),
  photo('restroom3.jpg', 'Restrooms', 'Twin wash basins'),
  photo('restroom4.jpg', 'Restrooms', 'Restroom corridor'),
  photo('restroom2.jpg', 'Restrooms', 'Restroom', true),
];

const pick = (file) => galleryImages.find((p) => p.id === file);

// Rotating stage at the top of the Gallery page.
export const stagePhotos = [
  'interior4.jpg', 'interior2.jpg', 'events3.jpeg', 'events.jpeg',
  'dining.jpeg', 'interior5.jpg', 'exterior3.jpg', 'events2.jpg',
].map(pick);

// Opening doors on the Home page.
export const spaces = [
  { title: 'The Stage', text: 'Dressed in flowers, ready for your entrance.', image: pick('interior4.jpg') },
  { title: 'Banquet Hall', text: '2,000 Sq Ft with balcony, fully air-conditioned.', image: pick('interior2.jpg') },
  { title: 'Dining Hall', text: '1,000 Sq Ft for banana-leaf feasts and buffets.', image: pick('dining.jpeg') },
  { title: 'Celebrations', text: 'Dance, music and an LED wall.', image: pick('events.jpeg') },
  { title: 'Grand Entrance', text: 'A red-carpet welcome for every guest.', image: pick('exterior6.jpeg') },
];

// The walk through the hall on Home, room by room (components/HallWalk.jsx)
const walkPhotos = {
  'Banquet Hall': '/venue/hall.webp',
  'The Stage': '/gallery/interior4.jpg',
  'Dining Hall': '/gallery/dining.jpeg',
  Celebrations: '/gallery/events.jpeg',
};
export const walk = Object.entries(walkPhotos).map(([title, img]) => ({ ...spaces.find((s) => s.title === title), img }));
