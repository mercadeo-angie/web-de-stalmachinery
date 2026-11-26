export const maxSpecRows = 100;
export const specSections = {
  power: {en:'Power system',de:'Antriebssystem',es:'Sistema de potencia'},
  concreteTransport: {en:'Concrete, dimensions and transport',de:'Beton, Abmessungen und Transport',es:'Concreto, dimensiones y traslado'},
  boom: {"en":"Placing boom and outriggers","de":"Verteilermast und Abstützung","es":"Pluma y estabilizadores"},
  cleaning: {en:'Cleaning system',de:'Reinigungssystem',es:'Sistema de limpieza'},
  chassis: {"en":"Chassis","de":"Fahrgestell","es":"Chasis"},
  pumping: {"en":"Concrete pumping system","de":"Betonfördersystem","es":"Sistema de bombeo de concreto"},
  hydraulics: {"en":"Hydraulic system","de":"Hydrauliksystem","es":"Sistema hidráulico"},
  electrical: {"en":"Electrical controls","de":"Elektrische Steuerung","es":"Control eléctrico"},
  dimensions: {"en":"Dimensions and weight","de":"Abmessungen und Gewicht","es":"Dimensiones y peso"},
};
export const ungrouped = { en: 'General specifications', de: 'Allgemeine Angaben', es: 'Características generales' };

export function localizedSpecs(sections) {
  return Object.entries(sections).flatMap(([section, rows]) =>
    rows.map(([en, de, es, value, german = value, spanish = value]) => ({
      section, en: {name: en, value}, de: {name: de, value: german}, es: {name: es, value: spanish},
    }))
  );
}
