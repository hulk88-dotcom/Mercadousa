export const conversationFields = '*, listing:listings(title,image_urls)';

export function reviewPayload(sellerId, reviewerId, rating, comment) {
  const body = comment.trim();
  if (!reviewerId || sellerId === reviewerId || !Number.isInteger(rating) ||
      rating < 1 || rating > 5 || !body || [...body].length > 1000) return null;
  return { seller_id: sellerId, rating, comment: body };
}

export const notificationDefaults = { enabled: true, sound: true, vibration: true };

export function messageChannel({ sound, vibration }) {
  return sound && vibration ? 'mercadousa-messages' :
    `mercadousa-messages-${sound ? 'sound' : 'silent'}-${vibration ? 'vibrate' : 'still'}`;
}
