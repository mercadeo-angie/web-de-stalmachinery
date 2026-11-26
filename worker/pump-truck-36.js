// Technical data supplied for the left-hand-drive FAW 36 m truck.
const sections = {
  chassis: [
    ['Nominal boom class', 'Nennklasse des Masts', 'Clase nominal de la pluma', '36 m'],
    ['Chassis make', 'Fahrgestellhersteller', 'Marca del chasis', 'FAW'],
    ['Product code', 'Produktcode', 'Código de producto', 'Q05AX484G4Q7L00MD'],
    ['Vehicle model', 'Fahrzeugmodell', 'Modelo del vehículo', 'CA5181P28K2L4E5A80'],
    ['Drive configuration', 'Antriebsformel', 'Configuración de tracción', '4 × 2'],
    ['Steering position', 'Lenkradanordnung', 'Posición del volante', 'Left-hand drive', 'Linkslenker', 'Volante a la izquierda'],
    ['Emission standard', 'Abgasnorm', 'Norma de emisiones', 'EURO 6'],
    ['Engine', 'Motor', 'Motor', 'Xichai CA6DLD-26E5'],
    ['Engine power', 'Motorleistung', 'Potencia del motor', '260 HP'],
    ['Wheelbase', 'Radstand', 'Distancia entre ejes', '4800 mm'],
    ['Maximum road speed', 'Höchstgeschwindigkeit', 'Velocidad máxima en carretera', '89 km/h'],
    ['Tire specification', 'Reifenspezifikation', 'Especificación de los neumáticos', '11.00R20 18PR'],
  ],
  boom: [
    ['Maximum vertical boom height', 'Maximale vertikale Reichhöhe', 'Altura vertical máxima de la pluma', '35.1 m', '35,1 m', '35,1 m'],
    ['Horizontal placing radius', 'Horizontaler Verteilradius', 'Radio horizontal de distribución', '31.2 m', '31,2 m', '31,2 m'],
    ['Placing depth', 'Verteiltiefe', 'Profundidad de distribución', '23 m'],
    ['Minimum boom unfolding height', 'Mindesthöhe zum Ausfalten', 'Altura mínima de apertura de la pluma', '7 m'],
    ['Boom section rotation angles', 'Gelenkwinkel der Mastsegmente', 'Ángulos de giro de los tramos', '90° / 180° / 235° / 180° / 250°'],
    ['Boom control', 'Maststeuerung', 'Control de la pluma', 'Fixed-displacement pump', 'Konstantpumpe', 'Bomba de desplazamiento fijo'],
    ['Turret rotation angle', 'Schwenkwinkel des Drehwerks', 'Ángulo de giro de la torreta', '470°'],
    ['Front outrigger spread', 'Abstützbreite vorn', 'Apertura de los estabilizadores delanteros', '6296 mm'],
    ['Rear outrigger spread', 'Abstützbreite hinten', 'Apertura de los estabilizadores traseros', '7456 mm'],
    ['Longitudinal outrigger spacing', 'Längsabstand zwischen den Stützen', 'Distancia longitudinal entre estabilizadores delanteros y traseros', '6916 mm'],
    ['Outrigger deployment pattern', 'Abstützgeometrie', 'Configuración de apertura de los estabilizadores', 'X-R'],
    ['End hose length', 'Endschlauchlänge', 'Longitud de la manguera final', '3000 mm'],
    ['Concrete delivery pipe diameter', 'Durchmesser der Betonförderleitung', 'Diámetro de la tubería de concreto', '125 mm'],
  ],
  electrical: [
    ['Control power supply', 'Stromversorgung der Steuerung', 'Alimentación del sistema de control', 'Integrated with the chassis', 'Über das Fahrgestell', 'Integrada en el chasis'],
    ['Control module', 'Steuermodul', 'Módulo de control', 'Relay', 'Relais', 'Relé'],
    ['Operating voltage', 'Betriebsspannung', 'Tensión de funcionamiento', '24 V'],
    ['Intermediate electrical components', 'Elektrische Zwischenkomponenten', 'Componentes eléctricos intermedios', 'Schneider Electric'],
    ['Wireless remote control', 'Funkfernsteuerung', 'Control remoto inalámbrico', 'HBC / domestic brand', 'HBC / inländische Marke', 'HBC / marca del país de origen'],
  ],
  hydraulics: [
    ['Hydraulic circuit type', 'Art des Hydraulikkreislaufs', 'Tipo de circuito hidráulico', 'Open circuit', 'Offener Kreislauf', 'Circuito abierto'],
    ['System working pressure', 'Betriebsdruck', 'Presión de trabajo del sistema', '31.5 MPa', '31,5 MPa', '31,5 MPa'],
    ['Main hydraulic pump make', 'Hersteller der Hydraulikhauptpumpe', 'Marca de la bomba hidráulica principal', 'Push / Rexroth'],
    ['Main pump model', 'Modell der Hauptpumpe', 'Modelo de la bomba principal', 'PD11V192C / A11VO190'],
    ['Main pump displacement', 'Verdrängungsvolumen der Hauptpumpe', 'Cilindrada de la bomba principal', '190 cm³'],
    ['Suction and return oil filters', 'Saug- und Rücklauffilter', 'Filtros de aceite de aspiración y retorno', 'Liming Hydraulics'],
    ['Boom directional valve', 'Wegeventil des Verteilermasts', 'Válvula direccional de la pluma', 'Hawe / Norma'],
    ['Boom counterbalance valve origin', 'Herkunft des Lasthalteventils am Mast', 'Origen de la válvula de contrabalance de la pluma', 'Italy', 'Italien', 'Italia'],
    ['Outrigger directional valve', 'Wegeventil der Abstützung', 'Válvula direccional de los estabilizadores', 'Italy / Taiwan Yuli', 'Italien / Taiwan Yuli', 'Italia / Taiwan Yuli'],
    ['Hydraulic cylinder seals', 'Dichtungen der Hydraulikzylinder', 'Sellos de los cilindros hidráulicos', 'Parker (USA)', 'Parker (USA)', 'Parker (EE. UU.)'],
    ['Hydraulic oil cooling', 'Hydraulikölkühlung', 'Refrigeración del aceite hidráulico', 'Air-cooled', 'Luftgekühlt', 'Por aire'],
    ['Main cylinder supplier', 'Lieferant des Hauptzylinders', 'Proveedor del cilindro principal', 'Domestic brand', 'Inländische Marke', 'Marca del país de origen'],
    ['Transfer case make', 'Hersteller des Verteilergetriebes', 'Marca de la caja de transferencia', 'Jepai / Sibold / Nanhua'],
    ['Hose connectors', 'Schlauchanschlüsse', 'Conectores de manguera', 'Eaton'],
  ],
  cleaning: [
    ['Cleaning pump', 'Reinigungspumpe', 'Bomba de limpieza', 'High-pressure water pump (air pressure)', 'Hochdruckwasserpumpe (Druckluft)', 'Bomba de agua de alta presión (aire comprimido)'],
    ['Water tank type', 'Wassertankausführung', 'Tipo de depósito de agua', 'Independent tank', 'Separater Tank', 'Depósito independiente'],
    ['Water tank capacity', 'Wassertankinhalt', 'Capacidad del depósito de agua', '420 L'],
  ],
  dimensions: [
    ['Overall vehicle length', 'Gesamtlänge des Fahrzeugs', 'Longitud total del vehículo', '9906 mm'],
    ['Overall vehicle width', 'Gesamtbreite des Fahrzeugs', 'Anchura total del vehículo', '2500 mm'],
    ['Overall vehicle height', 'Gesamthöhe des Fahrzeugs', 'Altura total del vehículo', '4000 mm'],
    ['Overall vehicle weight', 'Gesamtgewicht des Fahrzeugs', 'Peso total del vehículo', 'Approx. 20.5 t', 'Ca. 20,5 t', 'Aprox. 20,5 t'],
    ['Superstructure dimensions (L × W × H)', 'Abmessungen des Aufbaus (L × B × H)', 'Dimensiones de la superestructura (largo × ancho × alto)', '7895 × 2504 × 3589 mm'],
    ['Superstructure weight', 'Gewicht des Aufbaus', 'Peso de la superestructura', 'Approx. 15.2 t', 'Ca. 15,2 t', 'Aprox. 15,2 t'],
  ],
  pumping: [
    ['Maximum theoretical concrete output', 'Maximaler theoretischer Förderstrom', 'Producción teórica máxima de concreto', '105 m³/h'],
    ['Maximum concrete outlet pressure', 'Maximaler Betondruck am Auslass', 'Presión máxima de salida del concreto', '8 MPa'],
    ['Concrete distribution valve', 'Betonumschaltventil', 'Válvula de distribución de concreto', 'S-valve', 'S-Rohr-Ventil', 'Válvula en S'],
    ['Concrete piston origin', 'Herkunft des Betonkolbens', 'Origen del pistón de concreto', 'Domestic', 'Inländisch', 'País de origen del equipo'],
    ['Pumping cylinder specification', 'Spezifikation des Pumpzylinders', 'Especificación del cilindro de bombeo', '140 / 80 (unit not stated)', '140 / 80 (Einheit nicht angegeben)', '140 / 80 (unidad sin especificar)'],
    ['Delivery cylinder bore / stroke', 'Innendurchmesser / Hub des Förderzylinders', 'Diámetro interior / carrera del cilindro de transporte', '230 × 1450 (unit not stated)', '230 × 1450 (Einheit nicht angegeben)', '230 × 1450 (unidad sin especificar)'],
    ['Theoretical maximum stroke count', 'Theoretische maximale Hubzahl', 'Número máximo teórico de carreras', '29 (time basis not stated)', '29 (Zeitbasis nicht angegeben)', '29 (intervalo sin especificar)'],
    ['Hopper volume', 'Trichtervolumen', 'Volumen de la tolva', '0.8 m³', '0,8 m³', '0,8 m³'],
    ['Pumpable concrete slump', 'Setzmaß des pumpfähigen Betons', 'Asentamiento del concreto bombeable', '160–220 (unit not stated)', '160–220 (Einheit nicht angegeben)', '160–220 (unidad sin especificar)'],
    ['Maximum aggregate size', 'Maximale Korngröße', 'Tamaño máximo de árido admisible', '40 mm'],
    ['Lubrication method', 'Schmierverfahren', 'Método de lubricación', 'Centralized lubrication', 'Zentralschmierung', 'Lubricación centralizada'],
  ],
};

const specs = Object.entries(sections).flatMap(([section, rows]) =>
  rows.map(([en, de, es, value, german = value, spanish = value]) => ({
    section, en: {name: en, value}, de: {name: de, value: german}, es: {name: es, value: spanish},
  }))
);

export const faw36 = {
  id: 'faw-36m', model: 'FAW 36 m', category: 'pumps',
  images: [{url:'/assets/equipment/faw-36m.webp'}], specs,
  locales: {
    en: {
      name:'Truck-mounted concrete pump', type:'Boom pump', headline:['36 m truck-mounted', 'concrete pump'],
      summary:'Built on a left-hand-drive FAW 4 × 2 chassis, the boom reaches 35.1 m vertically and 31.2 m horizontally. The pump delivers a theoretical maximum of 105 m³/h.',
      description:'A left-hand-drive FAW chassis carries a placing boom with 35.1 m of vertical reach and a concrete pump rated at up to 105 m³/h theoretical output.',
      alt:'Side view of the STAL FAW 36 m concrete pump truck with its blue boom folded.',
    },
    de: {
      name:'Autobetonpumpe mit Verteilermast', type:'Autobetonpumpe', headline:['Autobetonpumpe', 'der 36-m-Klasse'],
      summary:'Der Verteilermast auf dem linksgelenkten FAW-4×2-Fahrgestell erreicht 35,1 m in der Höhe und 31,2 m in der Horizontalen. Der theoretische Förderstrom beträgt bis zu 105 m³/h.',
      description:'Das linksgelenkte FAW-Fahrgestell trägt einen Verteilermast mit 35,1 m vertikaler Reichhöhe. Die Pumpe erreicht einen theoretischen Förderstrom von bis zu 105 m³/h.',
      alt:'Seitenansicht der STAL FAW 36 m mit eingeklapptem blauem Verteilermast.',
    },
    es: {
      name:'Bomba de concreto sobre camión', type:'Bomba pluma', headline:['Bomba pluma', 'de 36 m'],
      summary:'Montada sobre un chasis FAW 4 × 2 con volante a la izquierda, la pluma alcanza 35,1 m en vertical y un radio horizontal de 31,2 m. La producción teórica máxima es de 105 m³/h.',
      description:'El chasis FAW con volante a la izquierda incorpora una pluma de 35,1 m de alcance vertical y una bomba con producción teórica de hasta 105 m³/h.',
      alt:'Vista lateral de la bomba de concreto STAL FAW de 36 m con la pluma azul plegada.',
    },
  },
};
