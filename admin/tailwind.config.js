import { fileURLToPath } from 'node:url';
import site from '../tailwind.config.js';

const root = fileURLToPath(new URL('..', import.meta.url)).replace(/\\/g, '/');

/** Same colours and fonts as the main site. */
export default {
  presets: [site],
  content: [`${root}admin/index.html`, `${root}admin/src/**/*.jsx`, `${root}src/components/booking/*.jsx`, `${root}src/components/{VideoCard,SoundButton,ErrorBoundary}.jsx`],
};
