export const languageOptions = [
  { code: 'en', label: 'English', path: '/' },
  { code: 'de', label: 'Deutsch', path: '/de/' },
  { code: 'es', label: 'Español', path: '/es/' },
];

export const languageCodes = languageOptions.map(language => language.code);
export const sitePath = code => languageOptions.find(language => language.code === code).path;
