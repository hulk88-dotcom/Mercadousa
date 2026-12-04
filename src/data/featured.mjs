export const featuredOffer = Object.freeze({ cents: 199, currency: 'USD', days: 7 });
export const featuredPrice = new Intl.NumberFormat('en-US', {
  style: 'currency', currency: featuredOffer.currency,
}).format(featuredOffer.cents / 100);

export function isFeatured(listing, now = Date.now()) {
  return Date.parse(listing.featured_until) > now;
}

export function sortFeatured(listings, now = Date.now()) {
  return [...listings].sort((left, right) =>
    Number(isFeatured(right, now)) - Number(isFeatured(left, now)));
}
