// Parameters supplied for SP80.16.176RS. Delivery limits are theoretical maxima.
const rows = [
  ['Maximum theoretical delivery rate', 'Maximaler theoretischer Förderstrom', 'Caudal máximo teórico', '80 m³/h'],
  ['Maximum theoretical delivery pressure', 'Maximaler theoretischer Förderdruck', 'Presión máxima teórica de bombeo', '16 MPa'],
  ['Maximum theoretical delivery height', 'Maximale theoretische Förderhöhe', 'Altura máxima teórica de bombeo', '250 m'],
  ['Maximum theoretical delivery distance', 'Maximale theoretische Förderweite', 'Distancia máxima teórica de bombeo', '600 m'],
  ['Maximum pumping frequency at low pressure', 'Maximale Hubfrequenz im Niederdruckbetrieb', 'Frecuencia máxima de bombeo a baja presión', '26 cycles/min', '26 Hübe/min', '26 ciclos/min'],
  ['Maximum pumping frequency at high pressure', 'Maximale Hubfrequenz im Hochdruckbetrieb', 'Frecuencia máxima de bombeo a alta presión', '16 cycles/min', '16 Hübe/min', '16 ciclos/min'],
  ['Distribution valve type', 'Bauart des Umschaltventils', 'Tipo de válvula de distribución', 'S-tube valve', 'S-Rohr-Ventil', 'Válvula de tubo en S'],
  ['Delivery cylinder dimensions', 'Abmessungen des Förderzylinders', 'Dimensiones del cilindro de bombeo', '200 × 1650 mm'],
  ['Main cylinder dimensions', 'Abmessungen des Hauptzylinders', 'Dimensiones del cilindro principal', '125/80 × 1650 mm'],
  ['Fuel tank capacity', 'Kraftstofftankinhalt', 'Capacidad del tanque de combustible', '500 L'],
  ['Hopper capacity', 'Trichtervolumen', 'Capacidad de la tolva', '600 L'],
  ['Hoisting height', 'Hubhöhe', 'Altura de elevación', '1400 mm'],
  ['Outlet diameter', 'Durchmesser der Austrittsöffnung', 'Diámetro de la boca de salida', '185 mm'],
  ['Delivery pipe inside diameter', 'Innendurchmesser der Förderleitung', 'Diámetro interior de la tubería de bombeo', '125 mm'],
  ['Diesel engine power', 'Leistung des Dieselmotors', 'Potencia del motor diésel', '176 kW'],
  ['Rated engine speed', 'Nenndrehzahl', 'Régimen nominal del motor', '2300 rpm', '2300 U/min', '2300 rpm'],
  ['Engine idle speed', 'Leerlaufdrehzahl', 'Régimen de ralentí', '800 rpm', '800 U/min', '800 rpm'],
  ['Battery voltage', 'Batteriespannung', 'Tensión de la batería', '24 V DC', '24 V DC', '24 V CC'],
  ['Oil tank capacity', 'Öltankinhalt', 'Capacidad del tanque de aceite', '150 L'],
  ['Hydraulic circuit type', 'Art des Hydraulikkreislaufs', 'Tipo de circuito hidráulico', 'Open circuit', 'Offener Kreislauf', 'Circuito abierto'],
  ['Maximum main hydraulic system pressure', 'Maximaldruck im Haupthydrauliksystem', 'Presión máxima del sistema hidráulico principal', '32 MPa'],
];

export const sp80 = {
  id: 'sp80-16-176rs',
  model: 'SP80.16.176RS',
  category: 'pumps',
  images: [{url:'/assets/equipment/sp80-16-176rs.webp'}],
  locales: {
    en: {
      name: 'Stationary concrete pump', type: 'Stationary pump', headline: ['Stationary', 'concrete pump.'],
      summary: 'A STAL product. A 176 kW diesel engine powers this concrete pump, which has a maximum theoretical delivery rate of 80 m³/h.',
      description: 'An S-tube distribution valve directs concrete from the 600 L hopper into the delivery line.',
      alt: 'STAL SP80.16.176RS stationary concrete pump.',
    },
    de: {
      name: 'Stationäre Betonpumpe', type: 'Stationärpumpe', headline: ['Stationäre', 'Betonpumpe.'],
      summary: 'Ein Produkt von STAL. Ein 176-kW-Dieselmotor treibt die Betonpumpe an. Ihr maximaler theoretischer Förderstrom beträgt 80 m³/h.',
      description: 'Ein S-Rohr-Ventil leitet den Beton aus dem 600-Liter-Trichter in die Förderleitung.',
      alt: 'Stationäre Betonpumpe STAL SP80.16.176RS.',
    },
    es: {
      name: 'Bomba estacionaria de concreto', type: 'Bomba estacionaria', headline: ['Bomba estacionaria', 'de concreto.'],
      summary: 'Un producto STAL. Equipada con un motor diésel de 176 kW, esta bomba alcanza un caudal máximo teórico de 80 m³/h.',
      description: 'La válvula de tubo en S dirige el concreto desde la tolva de 600 L hacia la tubería de bombeo.',
      alt: 'Bomba estacionaria de concreto STAL SP80.16.176RS.',
    },
  },
  specs: rows.map(([en, de, es, value, german = value, spanish = value]) => ({
    en: {name: en, value}, de: {name: de, value: german}, es: {name: es, value: spanish},
  })),
};
