// The XG936N figures are transcribed from the supplied product sheet.
// XG955N reference: https://xgma.com.cn/en/products/n/202208/t20220825_32193.html
const labels = {
  bucket: ['Bucket capacity', 'Schaufelinhalt', 'Capacidad del cucharón'],
  load: ['Rated load', 'Nennlast', 'Carga nominal'],
  power: ['Rated power', 'Nennleistung', 'Potencia nominal'],
  weight: ['Operating weight', 'Einsatzgewicht', 'Peso operativo'],
};

function spec(key, en, translated = en) {
  const [english, german, spanish] = labels[key];
  return {
    en: {name: english, value: en},
    de: {name: german, value: translated},
    es: {name: spanish, value: translated},
  };
}

const details = [
  {
    model: 'XG936N',
    specs: [spec('bucket', '1.8 m³', '1,8 m³'), spec('load', '3.2 t', '3,2 t'), spec('power', '92 kW'), spec('weight', '10.8 t', '10,8 t')],
    text: {
      en: ['Wheel loader', 'The front bucket collects aggregate from stockpiles and transfers it to trucks or hoppers.', 'Wheel loader with a 1.8 m³ bucket and a rated load of 3.2 t.', 'Side view of the XG936N in navy and black STAL livery with its bucket raised.'],
      de: ['Radlader', 'Die Frontschaufel nimmt Schüttgut von der Halde auf und lädt es in Lkw oder Trichter.', 'Radlader mit 1,8 m³ Schaufelinhalt und 3,2 t Nennlast.', 'Seitenansicht des XG936N mit angehobener Schaufel in dunkelblauer und schwarzer STAL-Lackierung.'],
      es: ['Cargador frontal', 'El cucharón recoge agregados de las pilas de acopio y los descarga en camiones o tolvas.', 'Cargador frontal con cucharón de 1,8 m³ y carga nominal de 3,2 t.', 'Vista lateral del XG936N en azul marino y negro de STAL con el cucharón elevado.'],
    },
  },
  {
    model: 'XG955N',
    specs: [spec('bucket', '3.0 m³', '3,0 m³'), spec('power', '162 kW'), spec('weight', '17.2 t', '17,2 t')],
    text: {
      en: ['Wheel loader', 'A 3.0 m³ bucket handles bulk material during stockpiling and truck loading.', 'Wheel loader with a 3.0 m³ bucket and 162 kW of rated power.', 'Front three-quarter view of the XG955N in STAL livery with its toothed bucket raised.'],
      de: ['Radlader', 'Die 3,0-m³-Schaufel nimmt Schüttgut zum Aufhalden und zum Beladen von Lkw auf.', 'Radlader mit 3,0 m³ Schaufelinhalt und 162 kW Nennleistung.', 'Schrägansicht des XG955N in STAL-Lackierung mit angehobener Zahnschaufel.'],
      es: ['Cargador frontal', 'Su cucharón de 3,0 m³ permite acopiar materiales a granel y cargarlos en camiones.', 'Cargador frontal con cucharón de 3,0 m³ y potencia nominal de 162 kW.', 'Vista frontal en tres cuartos del XG955N con los colores de STAL y el cucharón dentado elevado.'],
    },
  },
];

export const loaders = details.map(({model, specs, text}) => {
  const id = model.toLowerCase();
  const locales = {};
  for (const [code, [name, description, summary, alt]] of Object.entries(text)) {
    locales[code] = {name, type:name, headline:[name], description, summary, alt};
  }
  return {id, model, category:'wheel-loaders', locales, specs, images:[{url:'/assets/equipment/'+id+'.jpg'}]};
});
