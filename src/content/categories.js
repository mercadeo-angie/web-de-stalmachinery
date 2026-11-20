export const categories = {
  pumps: { en: 'Concrete pumps', de: 'Betonpumpen', es: 'Bombas de concreto' },
  mixers: { en: 'Mixer trucks', de: 'Fahrmischer', es: 'Camiones mezcladores' },
  'wheel-loaders': { en: 'Wheel loaders', de: 'Radlader', es: 'Cargadores frontales' },
  other: { en: 'Other equipment', de: 'Weitere Maschinen', es: 'Otros equipos' },
};

export function defaultCategory(record) {
  switch (record.locales.en.type.trim().toLowerCase()) {
    case 'boom pump':
    case 'stationary pump':
    case 'concrete pump': return 'pumps';
    case 'mixer truck': return 'mixers';
    case 'wheel loader': return 'wheel-loaders';
    default: return 'other';
  }
}
