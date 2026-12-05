export const prayerCards = [
  { id: 'trust', es: 'Jesús, en ti confío', en: 'Jesus, I trust in You',
    esLines: ['Jesús,', 'en ti confío.'], enLines: ['Jesus,', 'I trust in You.'] },
  { id: 'peace', es: 'Oración de paz', en: 'Prayer for peace',
    esLines: ['Señor, hazme', 'instrumento', 'de tu paz.'], enLines: ['Lord, make me', 'an instrument', 'of Your peace.'] },
  { id: 'mary', es: 'Oración a María', en: 'Prayer to Mary',
    esLines: ['Santa María,', 'ruega por', 'nosotros.'], enLines: ['Holy Mary,', 'pray for us.'] },
  { id: 'faith', es: 'Oración de fe', en: 'Prayer of faith',
    esLines: ['Señor, aumenta', 'mi fe.'], enLines: ['Lord, increase', 'my faith.'] },
  { id: 'thanks', es: 'Acción de gracias', en: 'Thanksgiving',
    esLines: ['Gracias, Señor,', 'por tu amor', 'y misericordia.'], enLines: ['Thank You, Lord,', 'for Your love', 'and mercy.'] },
  { id: 'forgiveness', es: 'Oración de perdón', en: 'Prayer for forgiveness',
    esLines: ['Señor, perdóname', 'y enséñame', 'a perdonar.'], enLines: ['Lord, forgive me', 'and teach me', 'to forgive.'] },
  { id: 'strength', es: 'Oración de fortaleza', en: 'Prayer for strength',
    esLines: ['Señor, dame', 'fuerza para', 'seguir adelante.'], enLines: ['Lord, give me', 'strength to', 'keep going.'] },
  { id: 'hope', es: 'Oración de esperanza', en: 'Prayer for hope',
    esLines: ['Señor, renueva', 'mi esperanza', 'cada día.'], enLines: ['Lord, renew', 'my hope', 'each day.'] },
  { id: 'family', es: 'Oración por la familia', en: 'Prayer for family',
    esLines: ['Señor, bendice', 'a mi familia', 'y danos paz.'], enLines: ['Lord, bless', 'my family and', 'give us peace.'] },
  { id: 'guidance', es: 'Oración de guía', en: 'Prayer for guidance',
    esLines: ['Señor, guía', 'mis pasos', 'con tu luz.'], enLines: ['Lord, guide', 'my steps with', 'Your light.'] },
];

export function prayerArtwork(card, language, colors) {
  const lines = language === 'en' ? card.enLines : card.esLines;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">
    <rect width="100" height="100" fill="${colors?.white ?? '#151515'}"/>
    <rect x="4" y="4" width="92" height="92" rx="5" fill="none" stroke="${colors?.green ?? '#D4AF37'}"/>
    <path d="M50 12v20m-8-12h16" stroke="${colors?.green ?? '#eee'}" stroke-width="2"/>
    ${lines.map((line, index) => `<text x="50" y="${50 + index * 13}" text-anchor="middle" font-size="9" fill="${colors?.navy ?? '#fff'}">${line}</text>`).join('')}
  </svg>`;
}
