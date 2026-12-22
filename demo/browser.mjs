// The browser the pictures are taken in. Letters are set without hinting, the
// way a Mac or a phone sets them.
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const { chromium } = await import(process.env.PLAYWRIGHT ? pathToFileURL(path.join(process.env.PLAYWRIGHT, 'index.mjs')).href : 'playwright');

export const launch = () => chromium.launch({ args: ['--font-render-hinting=none', '--enable-font-subpixel-positioning'] });
