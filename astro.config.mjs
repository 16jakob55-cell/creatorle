// @ts-check
import { defineConfig } from 'astro/config';
import preact from '@astrojs/preact';
import sitemap from '@astrojs/sitemap';

// Arbeitstitel-Domain; wird geändert, sobald Name und Domain feststehen.
// shortcut: Domain hart im Code, Änderung nur hier nötig, sobald die Domain feststeht.
export default defineConfig({
	site: 'https://creatorraten.de',
	integrations: [preact(), sitemap()],
});
