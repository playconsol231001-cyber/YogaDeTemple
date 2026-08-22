const PRIORITY_ISO = ['PH', 'IN', 'AU'];

export function sortCountries(countries = []) {
  const priority = [];
  const rest = [];
  countries.forEach(item => {
    if (PRIORITY_ISO.includes(item.iso)) priority.push(item);
    else rest.push(item);
  });
  priority.sort((a, b) => PRIORITY_ISO.indexOf(a.iso) - PRIORITY_ISO.indexOf(b.iso));
  rest.sort((a, b) => String(a.country).localeCompare(String(b.country)));
  return [...priority, ...rest];
}

export function findCountry(countries, value) {
  if (!value) return null;
  const raw = String(value).trim();
  return (
    countries.find(item => item.iso === raw) ||
    countries.find(item => item.country.toLowerCase() === raw.toLowerCase()) ||
    null
  );
}

export function countryLabel(country) {
  if (!country) return 'Select country';
  return country.country;
}
