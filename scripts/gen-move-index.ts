// Writes src/content/library-index.json from the library files: names, tags and filters load with the app,
// the how-to text stays in the library chunk and loads when needed. Run: npm run gen:moves
import { writeFileSync } from 'node:fs';
import { LIBRARY } from '../src/content/library';
import { toIndex } from '../src/content/library/define';

const index = toIndex(LIBRARY);
writeFileSync('src/content/library-index.json', `[\n${index.map((e) => JSON.stringify(e)).join(',\n')}\n]\n`);
console.log(`library-index.json: ${index.length} moves`);
