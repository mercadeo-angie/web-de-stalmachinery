// Technical sheet supplied under reference DHBT60S-13-132.
const parameters = [
  // Concrete pumping
  ["Theoretical delivery rate","Theoretischer Förderstrom","Caudal teórico de bombeo","60 m³/h"],
  ["Theoretical delivery pressure","Theoretischer Förderdruck","Presión teórica de bombeo","13 MPa"],
  ["Maximum pumping frequency","Maximale Hubfrequenz","Frecuencia máxima de bombeo","22 cycles/min","22 Hübe/min","22 ciclos/min"],
  ["Theoretical vertical pumping height","Theoretische Förderhöhe","Altura vertical teórica de bombeo","180 m"],
  ["Theoretical horizontal pumping distance","Theoretische horizontale Förderweite","Distancia horizontal teórica de bombeo","500 m"],
  ["Distribution valve","Umschaltventil","Válvula de distribución","S-tube valve","S-Rohr-Ventil","Válvula de tubo en S"],
  ["Concrete cylinder dimensions","Abmessungen des Förderzylinders","Dimensiones del cilindro de bombeo de concreto","200 × 1650 mm"],
  ["Hydraulic cylinder dimensions","Abmessungen des Hydraulikzylinders","Dimensiones del cilindro hidráulico","125/80 × 1650 mm"],
  ["Oil tank capacity","Öltankinhalt","Capacidad del tanque de aceite","500 L"],
  ["Hopper capacity","Trichtervolumen","Capacidad de la tolva","600 L"],
  ["Feeding height","Einfüllhöhe","Altura de alimentación de la tolva","1400 mm"],
  ["Outlet diameter","Durchmesser des Auslasses","Diámetro de salida","180 mm"],
  ["Delivery pipe inside diameter","Innendurchmesser der Förderleitung","Diámetro interior de la tubería de bombeo","125 mm"],
  // Diesel engine
  ["Diesel engine power","Leistung des Dieselmotors","Potencia del motor diésel","132 kW"],
  ["Rated engine speed","Nenndrehzahl","Régimen nominal del motor","2300 rpm","2300 U/min","2300 rpm"],
  ["Engine idle speed","Leerlaufdrehzahl","Régimen de ralentí","800 rpm","800 U/min","800 rpm"],
  ["Battery voltage","Batteriespannung","Tensión de la batería","24 V"],
  ["Diesel fuel capacity","Dieselkraftstoffvorrat","Capacidad de combustible diésel","150 L"],
  // Hydraulic system
  ["Hydraulic circuit type","Art des Hydraulikkreislaufs","Tipo de circuito hidráulico","Open circuit","Offener Kreislauf","Circuito abierto"],
  ["Maximum hydraulic pressure of the pumping system","Maximaler Hydraulikdruck des Pumpsystems","Presión hidráulica máxima del sistema de bombeo","32 MPa"],
  ["Maximum hydraulic pressure of the mixing system","Maximaler Hydraulikdruck des Mischsystems","Presión hidráulica máxima del sistema de mezclado","14 MPa"],
  ["Maximum mixing speed","Maximale Rührwerksdrehzahl","Velocidad máxima de mezclado","24 rpm","24 U/min","24 rpm"],
  // Concrete, dimensions and transport
  ["Concrete slump range","Setzmaß des Betons","Rango de asentamiento del concreto","80–200 mm"],
  ["Maximum rounded aggregate size","Maximale Korngröße bei Rundkorn","Tamaño máximo del agregado redondeado (canto rodado)","50 mm"],
  ["Maximum crushed stone size","Maximale Korngröße bei gebrochenem Gestein","Tamaño máximo de la piedra triturada","40 mm"],
  ["Dimensions (length × width × height)","Abmessungen (Länge × Breite × Höhe)","Dimensiones (largo × ancho × alto)","6600 × 1930 × 2190 mm"],
  ["Overall weight","Gesamtgewicht","Peso total","6300 kg"],
  ["Towing speed","Schleppgeschwindigkeit","Velocidad de remolque","≤ 8 km/h"],
  ["Technical sheet reference","Referenz des technischen Datenblatts","Referencia de la ficha técnica","DHBT60S-13-132"],
];

export const sp60Model = 'SP60.13.132RS';
export const sp60Id = 'sp60-13-132rs';
export const sp60Photo = '/assets/equipment/sp60-13-132rs.webp';
export const sp60Specs = parameters.map(([en, de, es, value, german = value, spanish = value]) => ({
  en: {name: en, value}, de: {name: de, value: german}, es: {name: es, value: spanish},
}));

// Correct the previous catalog record in place, preserving ordering, custom fields
// and uploaded photos. Remove only the original photo with the 118RS chassis label.
export function correctSp60(db) {
  return db.prepare(`
    UPDATE equipment SET
      id = ?1, model_key = lower(?2), revision = revision + 1,
      document = json_set(replace(document, 'SP60.13.118RS', ?2),
        '$.id', ?1, '$.model', ?2,
        '$.images', (SELECT json_group_array(json(value)) FROM json_each(document, '$.images')
          WHERE json_extract(value, '$.url') <> '/assets/equipment/sp60-13-118rs.jpg'),
        '$.specs', (SELECT json_group_array(json(entry)) FROM (
          SELECT value AS entry FROM json_each(?3)
          UNION ALL
          SELECT old.value AS entry FROM json_each(document, '$.specs') AS old
          WHERE NOT EXISTS (SELECT 1 FROM json_each(?3) AS spec
            WHERE json_extract(spec.value, '$.en.name') = json_extract(old.value, '$.en.name'))
        )))
    WHERE id = 'sp60-13-118rs' AND model_key IN ('sp60.13.118rs', lower(?2))
      AND NOT EXISTS (SELECT 1 FROM equipment WHERE id <> 'sp60-13-118rs' AND (id = ?1 OR model_key = lower(?2)))
  `).bind(sp60Id, sp60Model, JSON.stringify(sp60Specs));
}
