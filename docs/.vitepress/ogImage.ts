/* Preview image for shared links: logo, headline, NuGet/GitHub numbers and a page in outline.
   og:image adds the design's number and the statistics as ?v=, so link previews fetch the image again when either changes. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { getStatistics, type Statistics } from './statistics.ts'

const assets = fileURLToPath(new URL('./og/', import.meta.url))
const publicDir = fileURLToPath(new URL('../public/', import.meta.url))
const siteUrl = 'https://www.questpdf.com'
const fileName = 'og-image.jpg'

/* raise it whenever the image's look changes */
const design = 3;

function getVersion({ downloads, stars }: Statistics): string {
    return `${design}-${downloads}-${stars}`.toLowerCase();
}

export async function getOgImageHead(): Promise<HeadConfig[]> {
    const statistics = await getStatistics();

    return [
        /* Discord, Slack and X show the image full width instead of as a small thumbnail */
        ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
        ['meta', { property: 'og:image', content:`${siteUrl}/${fileName}?v=${getVersion(statistics)}` }],
        ['meta', { property: 'og:image:width', content: '1200' }],
        ['meta', { property: 'og:image:height', content: '630' }],
        ['meta', { property: 'og:image:alt', content: `QuestPDF: Code-first PDF library for C#. ${statistics.downloads} NuGet downloads, ${statistics.stars} GitHub stars.` }]
    ];
}

/* The homepage's hero as a card: its band (CustomPages.css), title and facts (HomePageHero.vue), with a page drawn as
   the homepage cards' figures are (figures/figure.css). A link preview has one image for both themes, so the band's
   shades lie between its light and its dark ones. The gradients, inks and shadows below are those files' own values,
   the band's as [light, dark]: change them together. */

const width = 1200;
const height = 630;

const margin = 64;

/* an A4 page, as far from the top and the bottom edge as from the right one */
const page = { x: 797, y: 103, width: 300, height: 424 };

const factWidth = 272;
const factGap = 32;

/* where the band stands between the light theme (0) and the dark one (1) */
const night = 0.5;

function mix([light, dark]: number[]): number {
    return light + (dark - light) * night;
}

/* two #rrggbb colors, mixed channel by channel */
function mixColor(colors: string[]): string {
    const channels = [1, 3, 5].map(start => mix(colors.map(color => parseInt(color.slice(start, start + 2), 16))));
    return `rgb(${channels.map(Math.round).join(', ')})`;
}

/* a CSS radial-gradient(ellipse rx ry at x y, color, transparent to), its lengths in fractions of the card */
function pool(id: string, [rx, ry]: number[], [x, y]: number[], colors: string[], opacities: number[], to = 1): string {
    const color = mixColor(colors);

    return `<radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(${x * width} ${y * height}) scale(${rx * width} ${ry * height})">
        <stop offset="0" stop-color="${color}" stop-opacity="${mix(opacities)}"/>
        <stop offset="${to}" stop-color="${color}" stop-opacity="0"/>
    </radialGradient>`;
}

function fact(index: number, value: string, label: string): string {
    const x = margin + index * (factWidth + factGap);

    return `<rect x="${x}" y="440" width="${factWidth}" height="1.5" fill="#fff" fill-opacity="0.28"/>
        <g filter="url(#text-shadow)">
            <text x="${x}" y="516" font-size="60" font-weight="700" letter-spacing="-1.8" fill="#fff">${value}</text>
            <text x="${x}" y="564" font-size="30" font-weight="500" fill="#fff" fill-opacity="0.88">${label}</text>
        </g>`;
}

/* the figures' inks on light: a slate in the canvas's blue */
const ink = { soft: 0.16, strong: 0.38, deep: 0.6 };

function bar(x: number, y: number, width: number, height: number, tone: keyof typeof ink = 'soft', radius = 3): string {
    return `<rect x="${x}" y="${y}" width="${width}" height="${height}" rx="${radius}" fill="#264260" fill-opacity="${ink[tone]}"/>`;
}

/* an invoice in outline: a logo and a title, two addresses, a table and, in the accent, its total */
function getPageContent(): string {
    const addresses = [32, 158].flatMap(x => [
        bar(x, 104, 44, 8, 'strong'),
        bar(x, 121, 84, 7),
        bar(x, 135, 64, 7)
    ]);

    const rows = [96, 72, 108, 84, 64].flatMap((name, index) => {
        const y = 206 + index * 24;
        return [bar(32, y, name, 8), bar(168, y, 28, 8), bar(224, y, 44, 8)];
    });

    return [
        bar(32, 32, 36, 36, 'deep', 9),
        bar(172, 34, 96, 13, 'strong', 4),
        bar(208, 55, 60, 7),
        ...addresses,
        bar(32, 170, 236, 20, 'strong', 6),
        ...rows,
        bar(168, 334, 36, 8, 'strong'),
        bar(224, 334, 44, 8, 'strong'),
        '<rect x="168" y="356" width="100" height="32" rx="8" fill="#1b8cf2"/>'
    ].join('\n');
}

export async function writeOgImage(outDir: string): Promise<void> {
    const { downloads, stars } = await getStatistics();

    const logo = readFileSync(join(publicDir, 'questpdf-logo-white.svg')).toString('base64');

    const pools = [
        pool('navy', [0.45, 0.7], [0, 0], ['#081e8c', '#040e38'], [0.55, 0.14], 0.7),
        pool('cyan', [0.4, 0.65], [0.92, 0.04], ['#40d2ff', '#28aaf0'], [0.5, 0.08], 0.7),
        pool('violet', [0.45, 0.6], [0.08, 1], ['#6040eb', '#6040eb'], [0.45, 0.28], 0.7),
        pool('light', [0.34, 0.3], [0.5, 0.26], ['#8cc8ff', '#6eaaff'], [0.2, 0.1], 0.7),
        pool('blue', [0.4, 0.5], [1, 1], ['#143cbe', '#061464'], [0.38, 0.4], 0.7),
        pool('sheen', [0.6, 0.7], [0.85, 0], ['#78beff', '#5096ff'], [0.3, 0.14])
    ];

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" font-family="Inter">
        <defs>
            <!-- linear-gradient(160deg): the line through the centre that reaches the corners -->
            <linearGradient id="band" gradientUnits="userSpaceOnUse" x1="428.6" y1="-156" x2="771.4" y2="786">
                <stop offset="0" stop-color="${mixColor(['#1945ae', '#0a1d50'])}"/>
                <stop offset="0.45" stop-color="${mixColor(['#2058bf', '#0b2158'])}"/>
                <stop offset="1" stop-color="${mixColor(['#3278d2', '#0e2d6b'])}"/>
            </linearGradient>
            ${pools.join('\n')}

            <filter id="text-shadow" filterUnits="userSpaceOnUse" x="0" y="0" width="${width}" height="${height}" color-interpolation-filters="sRGB">
                <feDropShadow dx="0" dy="2" stdDeviation="5" flood-color="${mixColor(['#051950', '#020a28'])}" flood-opacity="${mix([0.16, 0.22])}"/>
                <feDropShadow dx="0" dy="1" stdDeviation="1" flood-color="${mixColor(['#051950', '#020a28'])}" flood-opacity="${mix([0.22, 0.3])}"/>
            </filter>
            <!-- black, not the band's navy: resvg rounds a tint this faint into visible rings -->
            <filter id="page-shadow" filterUnits="userSpaceOnUse" x="-100" y="-100" width="500" height="624" color-interpolation-filters="sRGB">
                <feDropShadow dx="0" dy="16" stdDeviation="24" flood-color="#000" flood-opacity="0.24"/>
                <feDropShadow dx="0" dy="2" stdDeviation="3" flood-color="#000" flood-opacity="0.14"/>
            </filter>
            <linearGradient id="paper" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stop-color="#fff"/>
                <stop offset="1" stop-color="#f3f7fb"/>
            </linearGradient>
        </defs>

        ${['band', 'sheen', 'blue', 'light', 'violet', 'cyan', 'navy'].map(id => `<rect width="${width}" height="${height}" fill="url(#${id})"/>`).join('\n')}

        <g transform="translate(${page.x} ${page.y})">
            <rect width="${page.width}" height="${page.height}" rx="12" fill="url(#paper)" filter="url(#page-shadow)"/>
            ${getPageContent()}
        </g>

        <image href="data:image/svg+xml;base64,${logo}" x="${margin}" y="${margin}" width="335" height="56"/>

        <!-- each line pulled left by its first letter's side bearing, so both start on the logo's edge -->
        <g filter="url(#text-shadow)" font-size="75" font-weight="700" letter-spacing="-2.6" word-spacing="6" fill="#fff">
            <text x="${margin - 2.5}" y="256">Code-first</text>
            <text x="${margin - 4}" y="341">PDF library for C#</text>
        </g>

        ${fact(0, downloads, 'NuGet downloads')}
        ${fact(1, stars, 'GitHub stars')}
    </svg>`;

    const png = new Resvg(svg, {
        fitTo: { mode: 'original' },
        font: {
            /* the site's Inter at its display size (opsz 32) in the hero's two weights, 500 and 650; the 650 is
               registered as 700, because resvg reads only whole hundreds */
            fontFiles: [join(assets, 'Inter-500.ttf'), join(assets, 'Inter-650.ttf')],
            loadSystemFonts: false,
            defaultFontFamily: 'Inter'
        }
    }).render().asPng();

    await sharp(png)
        .jpeg({ quality: 95, chromaSubsampling: '4:4:4', mozjpeg: true })
        .toFile(join(outDir, fileName));
}
