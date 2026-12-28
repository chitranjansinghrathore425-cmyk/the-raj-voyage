const d = (slug, name, days, intro, sights) => ({ slug, name, days, intro, sights });
export const destinations = [
  d('jaipur', 'Jaipur', '2–3 days', 'The Pink City of forts, palaces and craft bazaars.', ['Amber Fort', 'City Palace', 'Jantar Mantar', 'Hawa Mahal']),
  d('udaipur', 'Udaipur', '2–3 days', 'Lakes and palaces set among the Aravalli hills.', ['City Palace', 'Lake Pichola', 'Jagdish Temple', 'Saheliyon ki Bari']),
  d('jodhpur', 'Jodhpur', '2 days', 'The Blue City beneath one of India’s great forts.', ['Mehrangarh Fort', 'Jaswant Thada', 'Umaid Bhawan Palace', 'Clock Tower market']),
  d('jaisalmer', 'Jaisalmer', '2–3 days', 'A golden sandstone city at the edge of the Thar Desert.', ['Jaisalmer Fort', 'Patwon ki Haveli', 'Gadisar Lake', 'Sam sand dunes']),
  d('pushkar', 'Pushkar', '1–2 days', 'A pilgrimage town gathered around a sacred lake.', ['Brahma Temple', 'Pushkar Lake and ghats', 'Savitri Temple']),
  d('mount-abu', 'Mount Abu', '2 days', 'Rajasthan’s hill station in the Aravalli range.', ['Dilwara Temples', 'Nakki Lake', 'Guru Shikhar']),
  d('bikaner', 'Bikaner', '1–2 days', 'A desert city of forts and finely carved havelis.', ['Junagarh Fort', 'Rampuria Havelis', 'Karni Mata Temple, Deshnoke']),
  d('ranthambore', 'Ranthambore', '2 days', 'A national park known for its tigers. Sightings are never guaranteed.', ['Ranthambore National Park', 'Ranthambore Fort', 'Trinetra Ganesh Temple']),
  d('chittorgarh', 'Chittorgarh', '1 day', 'A vast hilltop fort at the heart of Mewar history.', ['Chittorgarh Fort', 'Vijay Stambh', 'Rana Kumbha Palace']),
  d('bundi', 'Bundi', '1–2 days', 'A quiet town of painted palaces and stepwells.', ['Taragarh Fort', 'Bundi Palace', 'Raniji ki Baori']),
];
const j = (title, days, places) => ({ title, days, places, price: '', overview: '' });
export const journeys = [
  j('Jaipur Royal Heritage Experience', 3, 'Jaipur'),
  j('Udaipur Lake and Palace Journey', 3, 'Udaipur'),
  j('Jodhpur Blue City Discovery', 2, 'Jodhpur'),
  j('Jaisalmer Desert Escape', 3, 'Jaisalmer'),
  j('Royal Rajasthan Grand Tour', 10, 'Jaipur, Pushkar, Jodhpur, Jaisalmer, Udaipur'),
  j('Rajasthan Golden Triangle Journey', 6, 'Delhi, Agra, Jaipur'),
];
export const experiences = ['Royal Heritage Journeys', 'Luxury Rajasthan Tours', 'Desert Experiences', 'Palace and Fort Experiences', 'Private Cultural Experiences', 'Honeymoon Journeys', 'Wildlife Experiences', 'Custom Private Journeys'];

try {
  const res = await fetch('/api/content', { signal: AbortSignal.timeout(4000) });
  const saved = await res.json();
  destinations.forEach((x) => Object.assign(x, saved[`destination:${x.slug}`]));
  journeys.forEach((x) => Object.assign(x, saved[`journey:${x.title}`]));
} catch {
  // Defaults above are shown if saved content cannot be loaded.
}