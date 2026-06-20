const fs = require('fs');
const path = require('path');

const rawData = JSON.parse(fs.readFileSync(path.join(__dirname, 'raw-countries.json'), 'utf8'));

const countries = rawData.map(c => ({
  name: c.name,
  alpha2: c['alpha-2'].toLowerCase(),
  alpha3: c['alpha-3'],
  id: parseInt(c['country-code'], 10).toString() // Convert "004" to "4" to match TopoJSON IDs
}));

const content = `export interface Country {
  name: string;
  alpha2: string;
  alpha3: string;
  id: string;
}

export const countries: Country[] = ${JSON.stringify(countries, null, 2)};
`;

if (!fs.existsSync(path.join(__dirname, '../src/constants'))) {
  fs.mkdirSync(path.join(__dirname, '../src/constants'), { recursive: true });
}

fs.writeFileSync(path.join(__dirname, '../src/constants/countries.ts'), content);
console.log('src/constants/countries.ts generated successfully');
