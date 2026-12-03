/* Illustrative stock photography (Unsplash licence — free to use).
   These are NOT real Syrian listings; every place that shows them also shows
   the "صور توضيحية" notice. Replace with licensed photos of real listings
   once the data pipeline provides them. If a URL fails to load,
   <PropertyImage> falls back to a branded placeholder automatically. */
const u = (id, w = 900) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=70`

export const PHOTOS = {
  hero: u('1545324418-cc1a3fa10c00', 1800),
  heroAlt: u('1460317442991-0ec209397118', 1800),
  living1: u('1502672260266-1c1ef2d93688'),
  living2: u('1522708323590-d24dbb6b0267'),
  living3: u('1493809842364-78817add7ffb'),
  kitchen1: u('1484154218962-a197022b5858'),
  kitchen2: u('1556909114-f6e7ad7d3136'),
  bedroom1: u('1505691938895-1758d7feb511'),
  bedroom2: u('1560448204-e02f11c3d0e2'),
  exterior1: u('1512917774080-9991f1c4c750'),
  exterior2: u('1570129477492-45c003edd2be'),
  exterior3: u('1564013799919-ab600027ffc6'),
  modern1: u('1600585154340-be6161a56a0c'),
  modern2: u('1600596542815-ffad4c1539a9'),
  modern3: u('1600607687939-ce8a6c25118c'),
  office1: u('1497366216548-37526070297c'),
  balcony1: u('1586023492125-27b2c045efd7'),
  building1: u('1486406146926-c627a92ad1ab'),
}

export const PHOTO_CREDIT = 'Unsplash — صور توضيحية'
