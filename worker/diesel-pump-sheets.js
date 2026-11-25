// Each configuration comes from the corresponding supplier data sheet.
function specifications({reference, output, pressure, frequency, cylinder, power, dimensions, engine}) {
  const rows = {
    pumping: [
      ['Technical sheet reference','Datenblattreferenz','Referencia de la ficha de origen',reference],
      ['Theoretical concrete output','Theoretischer Förderstrom','Producción teórica de concreto',output+' m³/h'],
      ['Theoretical delivery pressure','Theoretischer Förderdruck','Presión teórica de bombeo',pressure+' MPa'],
      ['Maximum pumping frequency','Maximale Hubfrequenz','Frecuencia máxima de bombeo',frequency+' cycles/min',frequency+' Hübe/min',frequency+' ciclos/min'],
      ['Theoretical vertical pumping height','Theoretische Förderhöhe','Altura vertical teórica de bombeo','260 m'],
      ['Theoretical horizontal pumping distance','Theoretische horizontale Förderweite','Distancia horizontal teórica de bombeo','600 m'],
      ['Distribution valve','Umschaltventil','Válvula de distribución','S-tube valve','S-Rohr-Ventil','Válvula de tubo en S'],
      ['Concrete cylinder bore × stroke','Förderzylinderbohrung × Hub','Diámetro × carrera del cilindro de concreto',cylinder],
      ['Hopper capacity','Trichtervolumen','Capacidad de la tolva','600 L'],
      ['Feeding height','Einfüllhöhe','Altura de alimentación','1400 mm'],
      ['Outlet diameter','Auslassdurchmesser','Diámetro de salida','Ø125 mm'],
      ['Delivery pipe inside diameter','Innendurchmesser der Förderleitung','Diámetro interior de la tubería de bombeo','Ø125 mm'],
    ],
    power: [
      ...(engine ? [['Diesel engine manufacturer','Hersteller des Dieselmotors','Fabricante del motor diésel',engine]] : []),
      ['Diesel engine power','Leistung des Dieselmotors','Potencia del motor diésel',power+' kW'],
      ['Rated engine speed','Nenndrehzahl','Régimen nominal del motor','2100 rpm','2100 U/min','2100 rpm'],
      ['Idle speed','Leerlaufdrehzahl','Régimen de ralentí','800 rpm','800 U/min','800 rpm'],
      ['Battery voltage','Batteriespannung','Tensión de la batería','24 V'],
      ['Diesel fuel tank capacity','Dieseltankinhalt','Capacidad del tanque de combustible diésel','150 L'],
    ],
    hydraulics: [
      ['Hydraulic circuit type','Art des Hydraulikkreislaufs','Tipo de circuito hidráulico','Open circuit','Offener Kreislauf','Circuito abierto'],
      ['Main cylinder bore / rod diameter × stroke','Hauptzylinderbohrung / Stangendurchmesser × Hub','Diámetro del cilindro principal / vástago × carrera','Ø180 / Ø125 × 1800 mm'],
      ['Oil tank capacity','Öltankinhalt','Capacidad del tanque de aceite','500 L'],
      ['Maximum pumping system oil pressure','Maximaler Öldruck im Pumpkreis','Presión hidráulica máxima del sistema de bombeo','32 MPa'],
      ['Maximum mixing system oil pressure','Maximaler Öldruck im Rührwerkskreis','Presión hidráulica máxima del sistema de mezcla','14 MPa'],
      ['Maximum agitator speed','Maximale Rührwerksdrehzahl','Velocidad máxima de agitación','24 rpm','24 U/min','24 rpm'],
    ],
    concreteTransport: [
      ['Concrete slump range','Setzmaß des Betons','Rango de asentamiento del concreto','80–200 mm'],
      ['Maximum rounded aggregate size','Maximale Korngröße bei Rundkorn','Tamaño máximo del canto rodado','50 mm'],
      ['Maximum crushed stone size','Maximale Korngröße bei gebrochenem Gestein','Tamaño máximo de la piedra triturada','40 mm'],
      ['Dimensions (length × width × height)','Abmessungen (Länge × Breite × Höhe)','Dimensiones (largo × ancho × alto)',dimensions],
      ['Overall weight','Gesamtgewicht','Peso total','7600 kg'],
      ['Towing speed','Schleppgeschwindigkeit','Velocidad de remolque','≤ 8 km/h'],
    ],
  };
  return Object.entries(rows).flatMap(([section, entries]) =>
    entries.map(([en, de, es, value, german=value, spanish=value]) => ({
      section,
      en:{name:en,value}, de:{name:de,value:german}, es:{name:es,value:spanish},
    }))
  );
}

export const dhbt100Specs = specifications({
  reference:'DHBT100-21-191', output:100, pressure:21, frequency:24, cylinder:'Ø230 × 1800 mm',
  engine:'Cummins', power:191, dimensions:'6600 × 1930 × 2190 mm',
});

export const dhbt120Specs = specifications({
  reference:'DHBT120-27-336', output:120, pressure:27, frequency:28, cylinder:'Ø200 × 1800 mm',
  power:336, dimensions:'7600 × 2100 × 2300 mm',
});
