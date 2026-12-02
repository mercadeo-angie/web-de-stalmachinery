import { localizedSpecs } from '../src/content/spec-sections.js';

const sections = {
  chassis: [
    ['Engine power', 'Motorleistung', 'Potencia del motor', '350 HP'],
    ['Drive configuration', 'Antriebsformel', 'Configuración de tracción', '6 × 4'],
    ['Emission standard', 'Abgasnorm', 'Norma de emisiones', 'EURO 6'],
    ['Steering position', 'Lenkradanordnung', 'Posición del volante', 'Left-hand drive', 'Linkslenker', 'Volante a la izquierda'],
  ],
  boom: [
    ['Maximum vertical boom height', 'Maximale vertikale Reichhöhe', 'Altura vertical máxima de la pluma', '38 m'],
    ['Maximum horizontal placing radius', 'Maximaler horizontaler Verteilradius', 'Radio horizontal máximo de distribución', '34 m'],
    ['Placing depth', 'Verteiltiefe', 'Profundidad de distribución', '25 m'],
    ['Boom unfolding height', 'Ausfalthöhe des Masts', 'Altura de apertura de la pluma', '7.5 m', '7,5 m', '7,5 m'],
    ['Boom section rotation angles', 'Gelenkwinkel der Mastsegmente', 'Ángulos de giro de los tramos', '90° / 180° / 180° / 235° / 235°'],
    ['Boom control', 'Maststeuerung', 'Control de la pluma', 'Electro-proportional', 'Elektroproportional', 'Electroproporcional'],
    ['Boom folding pattern', 'Faltungsart', 'Tipo de plegado de la pluma', 'RZ'],
    ['Turret rotation angle', 'Schwenkwinkel des Drehwerks', 'Ángulo de giro de la torreta', '370°'],
    ['Front outrigger spread', 'Abstützbreite vorn', 'Apertura de los estabilizadores delanteros', '6250 mm'],
    ['Rear outrigger spread', 'Abstützbreite hinten', 'Apertura de los estabilizadores traseros', '7500 mm'],
    ['Longitudinal outrigger spacing', 'Längsabstand zwischen den Stützen', 'Distancia longitudinal entre estabilizadores delanteros y traseros', '6950 mm'],
    ['Outrigger deployment pattern', 'Abstützgeometrie', 'Configuración de apertura de los estabilizadores', 'X-R'],
    ['End hose length', 'Endschlauchlänge', 'Longitud de la manguera final', '3000 mm'],
    ['Concrete delivery pipe diameter', 'Durchmesser der Betonförderleitung', 'Diámetro de la tubería de concreto', '125 (unit not stated)', '125 (Einheit nicht angegeben)', '125 (unidad sin especificar)'],
  ],
  electrical: [
    ['Operating voltage', 'Betriebsspannung', 'Tensión de funcionamiento', '24 V'],
  ],
  hydraulics: [
    ['Hydraulic circuit type', 'Art des Hydraulikkreislaufs', 'Tipo de circuito hidráulico', 'Open circuit', 'Offener Kreislauf', 'Circuito abierto'],
    ['System working pressure', 'Betriebsdruck', 'Presión de trabajo del sistema', '31.5 MPa', '31,5 MPa', '31,5 MPa'],
    ['Main pump displacement', 'Verdrängungsvolumen der Hauptpumpe', 'Cilindrada de la bomba principal', '190 mL/rev', '190 mL/U', '190 mL/rev'],
    ['Hydraulic oil tank capacity', 'Hydrauliköltankinhalt', 'Capacidad del tanque de aceite hidráulico', '600 L'],
    ['Hydraulic oil cooling', 'Hydraulikölkühlung', 'Refrigeración del aceite hidráulico', 'Forced-air cooling', 'Fremdbelüftung', 'Por aire forzado'],
    ['High/low pressure changeover valve', 'Hoch-/Niederdruck-Umschaltventil', 'Válvula de cambio entre alta y baja presión', 'None', 'Nicht vorhanden', 'Sin válvula'],
  ],
  dimensions: [
    ['Overall vehicle length', 'Gesamtlänge des Fahrzeugs', 'Longitud total del vehículo', '10855 mm'],
    ['Overall vehicle width', 'Gesamtbreite des Fahrzeugs', 'Anchura total del vehículo', '2575 mm'],
    ['Overall vehicle height', 'Gesamthöhe des Fahrzeugs', 'Altura total del vehículo', '3950 mm'],
    ['Overall vehicle weight', 'Gesamtgewicht des Fahrzeugs', 'Peso total del vehículo', '28 t'],
  ],
  pumping: [
    ['Concrete distribution valve', 'Betonumschaltventil', 'Válvula de distribución de concreto', 'S-valve', 'S-Rohr-Ventil', 'Válvula en S'],
    ['Maximum concrete outlet pressure', 'Maximaler Betondruck am Auslass', 'Presión máxima de salida del concreto', '8 MPa'],
    ['Distribution valve reversals', 'Anzahl der Ventilumschaltungen', 'Número de inversiones de la válvula', '24 (time basis not stated)', '24 (Zeitbasis nicht angegeben)', '24 (intervalo sin especificar)'],
    ['Delivery cylinder bore / stroke', 'Innendurchmesser / Hub des Förderzylinders', 'Diámetro interior / carrera del cilindro de transporte', '230 / 1650 (unit not stated)', '230 / 1650 (Einheit nicht angegeben)', '230 / 1650 (unidad sin especificar)'],
    ['Maximum feeding height', 'Maximale Einfüllhöhe', 'Altura máxima de alimentación', '1500 mm'],
    ['Hopper volume', 'Trichtervolumen', 'Volumen de la tolva', '0.65 m³', '0,65 m³', '0,65 m³'],
    ['Pumpable concrete slump', 'Setzmaß des pumpfähigen Betons', 'Asentamiento del concreto bombeable', '160–220 (unit not stated)', '160–220 (Einheit nicht angegeben)', '160–220 (unidad sin especificar)'],
    ['Maximum aggregate size', 'Maximale Korngröße', 'Tamaño máximo de árido admisible', '40 mm'],
    ['Lubrication method', 'Schmierverfahren', 'Método de lubricación', 'Centralized lubrication', 'Zentralschmierung', 'Lubricación centralizada'],
  ],
};

export const boomPump38 = {
  id:"truck-mounted-boom-pump-38m", model:"38 m Truck-Mounted Boom Pump", category:'pumps',
  images:[{url:"/assets/equipment/truck-mounted-boom-pump-38m.webp"}], specs:localizedSpecs(sections),
  locales: {
    "en": {
      "name": "Truck-mounted concrete pump",
      "type": "Boom pump",
      "headline": [
        "38 m Truck-Mounted",
        "Boom Pump"
      ],
      "summary": "The 350 HP, 6 × 4 chassis carries an RZ-folding boom with 38 m of vertical reach and a 34 m horizontal placing radius.",
      "description": "The RZ boom reaches 38 m vertically and 25 m below the truck. The left-hand-drive chassis has a 350 HP engine.",
      "alt": "Side view of the three-axle STAL concrete pump truck with a folded blue boom and a 38 m marking."
    },
    "de": {
      "name": "Autobetonpumpe mit Verteilermast",
      "type": "Autobetonpumpe",
      "headline": [
        "Autobetonpumpe",
        "der 38-m-Klasse"
      ],
      "summary": "Der Verteilermast mit RZ-Faltung auf dem 350 HP starken 6×4-Fahrgestell erreicht 38 m in der Höhe und einen horizontalen Verteilradius von 34 m.",
      "description": "Der Mast mit RZ-Faltung erreicht 38 m in der Höhe und eine Verteiltiefe von 25 m. Das linksgelenkte Fahrgestell hat eine Motorleistung von 350 HP.",
      "alt": "Seitenansicht der dreiachsigen STAL mit eingeklapptem blauem Verteilermast und der Aufschrift 38 m."
    },
    "es": {
      "name": "Bomba de concreto sobre camión",
      "type": "Bomba pluma",
      "headline": [
        "Bomba pluma",
        "de 38 m"
      ],
      "summary": "Sobre un chasis 6 × 4 de 350 HP, la pluma con plegado RZ alcanza 38 m en vertical y un radio horizontal de distribución de 34 m.",
      "description": "La pluma con plegado RZ alcanza 38 m en vertical y 25 m de profundidad. El chasis cuenta con volante a la izquierda y motor de 350 HP.",
      "alt": "Vista lateral de la bomba STAL de tres ejes, con pluma azul plegada y la inscripción 38 m."
    }
  },
};
