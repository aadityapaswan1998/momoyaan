const publicBase = import.meta.env.BASE_URL;

export const orderPolicy = {
  piecesPerBox: 50,
  minimumCombinedPieces: 200,
};

export const siteConfig = {
  name: 'Momoyaan',
  phone: '9674333879',
  phoneHref: '+919674333879',
  address: '260, Parnasree Pally, Kolkata 700060',
  mapUrl: 'https://maps.google.com/?q=260%2C+Parnasree+Pally%2C+Kolkata+700060',
  logo: `${publicBase}momoyaan-logo.jpg`,
  supplyFlyer: `${publicBase}momoyaan-supply-flyer.pdf`,
  priceListPdf: `${publicBase}wholesale-veg-price-list.pdf`,
  whatsappUrl: 'https://wa.me/919674333879?text=Hi%20Momoyaan%2C%20I%20would%20like%20to%20place%20a%20wholesale%20momo%20order.',
};
