// Specifications from the corrected five-section P38X-5RZ manual.
const sections = {
  boom: [
    ["Maximum vertical boom reach", "Maximale vertikale Reichhöhe", "Altura vertical máxima de la pluma", "38 m"],
    ["Horizontal placing radius", "Horizontaler Verteilradius", "Radio horizontal de distribución", "34 m"],
    ["Placing depth", "Verteiltiefe", "Profundidad de distribución", "25.7 m", "25,7 m", "25,7 m"],
    ["Boom unfolding height", "Ausfalthöhe des Masts", "Altura de apertura de la pluma", "7.5 m", "7,5 m", "7,5 m"],
    ["Number of boom sections", "Anzahl der Mastsegmente", "Número de tramos de la pluma", "5"],
    ["Length of boom section 1", "Länge des 1. Mastsegments", "Longitud del tramo 1", "7800 mm"],
    ["Length of boom section 2", "Länge des 2. Mastsegments", "Longitud del tramo 2", "6500 mm"],
    ["Length of boom section 3", "Länge des 3. Mastsegments", "Longitud del tramo 3", "6250 mm"],
    ["Length of boom section 4", "Länge des 4. Mastsegments", "Longitud del tramo 4", "6700 mm"],
    ["Length of boom section 5", "Länge des 5. Mastsegments", "Longitud del tramo 5", "6700 mm"],
    ["Articulation angles of sections 1–5", "Gelenkwinkel der Mastsegmente 1–5", "Ángulos de giro de los tramos 1–5", "90° / 180° / 180° / 235° / 235°"],
    ["Boom control", "Maststeuerung", "Control de la pluma", "Electro-proportional", "Elektroproportional", "Electroproporcional"],
    ["Boom folding pattern", "Faltungsart", "Tipo de plegado de la pluma", "RZ"],
    ["Turret rotation angle", "Schwenkwinkel des Drehwerks", "Ángulo de giro de la torreta", "±235°"],
    ["Front outrigger spread", "Abstützbreite vorn", "Distancia entre estabilizadores delanteros", "6250 mm"],
    ["Rear outrigger spread", "Abstützbreite hinten", "Distancia entre estabilizadores traseros", "8450 mm"],
    ["Longitudinal distance between front and rear outriggers", "Längsabstand zwischen vorderen und hinteren Stützen", "Distancia longitudinal entre estabilizadores delanteros y traseros", "7520 mm"],
    ["Outrigger opening pattern", "Abstützgeometrie", "Configuración de apertura de los estabilizadores", "X-R"],
    ["End hose length", "Endschlauchlänge", "Longitud de la manguera final", "3000 mm"],
    ["Concrete delivery pipe diameter", "Durchmesser der Betonförderleitung", "Diámetro de la tubería de concreto", "125 mm"],
  ],
  electrical: [
    ["Operating voltage", "Betriebsspannung", "Tensión de funcionamiento", "24 V"],
  ],
  hydraulics: [
    ["Hydraulic circuit type", "Art des Hydraulikkreislaufs", "Tipo de circuito hidráulico", "Open circuit", "Offener Kreislauf", "Circuito abierto"],
    ["Hydraulic system working pressure", "Betriebsdruck des Hydrauliksystems", "Presión de trabajo del sistema hidráulico", "31.5 (Pa in manual, unit unconfirmed)", "31,5 (Pa laut Handbuch, Einheit unbestätigt)", "31,5 (el manual indica Pa, unidad por confirmar)"],
    ["Main hydraulic pump displacement", "Verdrängungsvolumen der Hydraulikhauptpumpe", "Cilindrada de la bomba hidráulica principal", "130 + 130 mL/rev", "130 + 130 mL/U", "130 + 130 mL/rev"],
    ["Hydraulic oil tank capacity", "Hydrauliköltankinhalt", "Capacidad del tanque de aceite hidráulico", "500 L"],
    ["Hydraulic oil cooling", "Hydraulikölkühlung", "Refrigeración del aceite hidráulico", "Air cooling", "Luftkühlung", "Refrigeración por aire"],
    ["High/low pressure switching valve", "Hoch-/Niederdruck-Umschaltventil", "Válvula de cambio entre alta y baja presión", "None", "Nicht vorhanden", "Sin válvula"],
  ],
  pumping: [
    ["Concrete distribution valve", "Betonumschaltventil", "Válvula de distribución de concreto", "S-valve", "S-Rohr-Ventil", "Válvula en S"],
    ["Maximum concrete outlet pressure", "Maximaler Betondruck am Auslass", "Presión máxima de salida del concreto", "6.25 (Pa in manual, unit unconfirmed)", "6,25 (Pa laut Handbuch, Einheit unbestätigt)", "6,25 (el manual indica Pa, unidad por confirmar)"],
    ["Number of valve reversals", "Anzahl der Ventilumschaltungen", "Número de inversiones de la válvula", "28"],
    ["Delivery cylinder bore / stroke", "Innendurchmesser / Hub des Förderzylinders", "Diámetro interior / carrera del cilindro de bombeo", "260 / 1650 (unit not stated)", "260 / 1650 (Einheit nicht angegeben)", "260 / 1650 (unidad sin especificar)"],
    ["Maximum loading height", "Maximale Einfüllhöhe", "Altura máxima de carga", "1450 (unit not stated)", "1450 (Einheit nicht angegeben)", "1450 (unidad sin especificar)"],
    ["Hopper volume", "Trichtervolumen", "Volumen de la tolva", "0.8 (unit not stated)", "0,8 (Einheit nicht angegeben)", "0,8 (unidad sin especificar)"],
    ["Pumpable concrete slump", "Setzmaß des pumpfähigen Betons", "Asentamiento del concreto bombeable", "160–220 (unit not stated)", "160–220 (Einheit nicht angegeben)", "160–220 (unidad sin especificar)"],
    ["Maximum aggregate size", "Maximale Korngröße", "Tamaño máximo de árido admisible", "40 (unit not stated)", "40 (Einheit nicht angegeben)", "40 (unidad sin especificar)"],
    ["Lubrication method", "Schmierverfahren", "Método de lubricación", "Centralized lubrication", "Zentralschmierung", "Lubricación centralizada"],
  ],
};

export const pumpTruckSpecs = Object.entries(sections).flatMap(([section, rows]) =>
  rows.map(([en, de, es, value, german = value, spanish = value]) => ({
    section,
    en: { name: en, value },
    de: { name: de, value: german },
    es: { name: es, value: spanish },
  }))
);
