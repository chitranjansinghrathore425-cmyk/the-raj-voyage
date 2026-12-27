const d = (slug, name, days, intro, sights, culture) => ({ slug, name, days, intro, sights, culture });
export const destinations = [
  d('jaipur', 'Jaipur', '2–3 days', 'Rajasthan’s capital, the planned Pink City of forts, palaces and craft bazaars.', ['Amber Fort', 'City Palace', 'Jantar Mantar', 'Hawa Mahal'], 'Block printing, gemstone crafts and old-city bazaars.'),
  d('udaipur', 'Udaipur', '2–3 days', 'A city of lakes and palaces set among the Aravalli hills.', ['City Palace', 'Lake Pichola', 'Jagdish Temple', 'Saheliyon ki Bari'], 'Mewar miniature painting and lakeside evenings.'),
  d('jodhpur', 'Jodhpur', '2 days', 'The Blue City, spread beneath one of India’s great forts.', ['Mehrangarh Fort', 'Jaswant Thada', 'Umaid Bhawan Palace', 'Clock Tower market'], 'Walks through the blue lanes and spice markets.'),
  d('jaisalmer', 'Jaisalmer', '2–3 days', 'A golden sandstone city at the edge of the Thar Desert.', ['Jaisalmer Fort', 'Patwon ki Haveli', 'Gadisar Lake', 'Sam sand dunes'], 'Desert folk music and carved haveli architecture.'),
  d('pushkar', 'Pushkar', '1–2 days', 'A small pilgrimage town gathered around a sacred lake.', ['Brahma Temple', 'Pushkar Lake and ghats', 'Savitri Temple'], 'Lakeside rituals and the annual camel fair.'),
  d('mount-abu', 'Mount Abu', '2 days', 'Rajasthan’s hill station, high in the Aravalli range.', ['Dilwara Temples', 'Nakki Lake', 'Guru Shikhar'], 'Jain temple craftsmanship and cool-weather walks.'),
];
const j = (title, days, places) => ({ title, days, places });
export const journeys = [
  j('Jaipur Royal Heritage Experience', 3, 'Jaipur'),
  j('Udaipur Lake and Palace Journey', 3, 'Udaipur'),
  j('Jodhpur Blue City Discovery', 2, 'Jodhpur'),
  j('Jaisalmer Desert Escape', 3, 'Jaisalmer'),
  j('Royal Rajasthan Grand Tour', 10, 'Jaipur, Pushkar, Jodhpur, Jaisalmer, Udaipur'),
  j('Rajasthan Golden Triangle Journey', 6, 'Delhi, Agra, Jaipur'),
];
