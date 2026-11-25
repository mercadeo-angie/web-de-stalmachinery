// These models were supplied by name. Their technical sheets and images can be
// added to the same records from the equipment editor.
const translations = {
  en: { name: 'Concrete pump', inquiry: model => `Contact sales for technical information on the STAL ${model}.` },
  de: { name: 'Betonpumpe', inquiry: model => `Technische Auskünfte zur STAL ${model} erhalten Sie bei unserem Vertrieb.` },
  es: { name: 'Bomba de concreto', inquiry: model => `Consulte con ventas para obtener información técnica sobre la STAL ${model}.` },
};

export const additionalPumps = ['SP50', 'AP100', 'SP120'].map(model => ({
  id: model.toLowerCase(), model, category: 'pumps', images: [], specs: [],
  locales: Object.fromEntries(Object.entries(translations).map(([lang, { name, inquiry }]) => {
    const summary = inquiry(model);
    return [lang, { name, type: name, headline: [name], summary, description: summary, alt: `STAL ${model}` }];
  })),
}));
