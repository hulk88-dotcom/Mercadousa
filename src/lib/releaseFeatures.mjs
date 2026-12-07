export const conversationFields = '*, listing:listings(title,image_urls), conversation_preferences(state)';

export function conversationState(conversation) {
  return conversation.conversation_preferences?.[0]?.state ?? 'active';
}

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


export const sellerProfileFields = 'display_name,avatar_url,avatar_preset,city,state,created_at';

export function formatSellerRegistrationDate(value, locale) {
  if (!value) return null;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    timeZone: 'UTC',
  }).format(date);
}
