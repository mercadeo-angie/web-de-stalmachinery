const sections = {
  pumping: [
    ["Theoretical concrete output", "Theoretischer Förderstrom", "Producción teórica de concreto", "45 m³/h"],
    ["Theoretical outlet pressure", "Theoretischer Förderdruck am Auslass", "Presión teórica de salida", "10 MPa"],
    ["Pumping frequency", "Hubfrequenz", "Frecuencia de bombeo", "20 cycles/min", "20 Hübe/min", "20 ciclos/min"],
    ["Theoretical vertical pumping height", "Theoretische Förderhöhe", "Altura vertical teórica de bombeo", "150 m"],
    ["Theoretical horizontal pumping distance", "Theoretische horizontale Förderweite", "Distancia horizontal teórica de bombeo", "400 m"],
    ["Distribution valve", "Umschaltventil", "Válvula de distribución", "S-valve", "S-Rohr-Ventil", "Válvula en S"],
    ["Concrete cylinder bore × stroke", "Förderzylinderbohrung × Hub", "Diámetro × carrera del cilindro de concreto", "Ø200 × 1200 mm"],
    ["Hopper capacity", "Trichtervolumen", "Capacidad de la tolva", "600 L"],
    ["Feeding height", "Einfüllhöhe", "Altura de alimentación", "1400 mm"],
    ["Outlet diameter", "Auslassdurchmesser", "Diámetro de salida", "Ø185 mm"],
    ["Delivery pipe inside diameter", "Innendurchmesser der Förderleitung", "Diámetro interior de la tubería de bombeo", "Ø125 mm"],
  ],
  power: [
    ["Diesel engine power", "Leistung des Dieselmotors", "Potencia del motor diésel", "85 kW"],
    ["Rated engine speed", "Nenndrehzahl", "Régimen nominal del motor", "2200 rpm", "2200 U/min", "2200 rpm"],
    ["Idle speed", "Leerlaufdrehzahl", "Velocidad de ralentí", "800 rpm", "800 U/min", "800 rpm"],
    ["Battery voltage", "Batteriespannung", "Tensión de la batería", "24 V"],
    ["Fuel tank capacity", "Kraftstofftankinhalt", "Capacidad del tanque de combustible", "150 L"],
  ],
  hydraulics: [
    ["Hydraulic circuit type", "Art des Hydraulikkreislaufs", "Tipo de circuito hidráulico", "Open circuit", "Offener Kreislauf", "Circuito abierto"],
    ["Main hydraulic cylinder bore / rod diameter × stroke", "Hauptzylinderbohrung / Stangendurchmesser × Hub", "Diámetro del cilindro principal / vástago × carrera", "Ø125 / Ø80 × 1200 mm"],
    ["Hydraulic oil tank capacity", "Hydrauliköltankinhalt", "Capacidad del tanque de aceite hidráulico", "300 L"],
    ["Maximum main circuit oil pressure", "Maximaler Öldruck im Hauptkreis", "Presión máxima de aceite del sistema principal", "25 MPa"],
    ["Maximum mixing circuit oil pressure", "Maximaler Öldruck im Rührwerkskreis", "Presión máxima de aceite del sistema de mezcla", "14 MPa"],
    ["Maximum agitator speed", "Maximale Rührwerksdrehzahl", "Velocidad máxima de agitación", "24 rpm", "24 U/min", "24 rpm"],
  ],
  concreteTransport: [
    ["Recommended concrete slump", "Empfohlenes Setzmaß des Betons", "Asentamiento recomendado del concreto", "80–200 mm"],
    ["Maximum pebble size", "Maximale Korngröße bei Rundkorn", "Tamaño máximo de guijarros", "50 mm"],
    ["Maximum gravel size", "Maximale Korngröße bei Kies", "Tamaño máximo de grava", "40 mm"],
    ["Dimensions (length × width × height)", "Abmessungen (Länge × Breite × Höhe)", "Dimensiones (largo × ancho × alto)", "5380 × 1930 × 2190 mm"],
    ["Total weight", "Gesamtgewicht", "Peso total", "4000 kg"],
    ["Travel speed", "Fahrgeschwindigkeit", "Velocidad de desplazamiento", "≤ 8 km/h"],
  ],
};

export const sp50Specs = Object.entries(sections).flatMap(([section, rows]) =>
  rows.map(([en, de, es, value, german = value, spanish = value]) => ({
    section,
    en: { name: en, value },
    de: { name: de, value: german },
    es: { name: es, value: spanish },
  }))
);

export const sp50Summaries = {
  en: 'The STAL SP50.16.132 has an 85 kW diesel engine and a theoretical concrete output of 45 m³/h.',
  de: 'Die STAL SP50.16.132 hat einen 85-kW-Dieselmotor und einen theoretischen Förderstrom von 45 m³/h.',
  es: 'La STAL SP50.16.132 cuenta con un motor diésel de 85 kW y una producción teórica de concreto de 45 m³/h.',
};
