/* Preview image for shared links: logo, headline and NuGet/GitHub numbers.
   og:image adds the numbers as ?v=, so link previews fetch the image again when they change. */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import { Resvg } from '@resvg/resvg-js'
import sharp from 'sharp'
import { getGithubStars, getNugetDownloads, toMillions, toThousands } from './theme/statistics.data.ts'

type Statistics = { downloads: string; stars: string }

const assets = fileURLToPath(new URL('./og/', import.meta.url))
const siteUrl = 'https://www.questpdf.com'
const fileName = 'og-image.jpg'

let statistics: Promise<Statistics> | undefined

/* once per build, shared by every page's head and the image */
function getStatistics(): Promise<Statistics> {
    statistics ??= Promise.all([getNugetDownloads(), getGithubStars()]).then(([downloads, stars]) => ({
        downloads: `${toMillions(downloads)}M`,
        stars: `${toThousands(stars)}K`
    }));

    return statistics;
}

function getVersion({ downloads, stars }: Statistics): string {
    return `${downloads}-${stars}`.toLowerCase();
}

export async function getOgImageHead(): Promise<HeadConfig[]> {
    const statistics = await getStatistics();

    return [
        ['meta', { property: 'og:image', content: `${siteUrl}/${fileName}?v=${getVersion(statistics)}` }],
        ['meta', { property: 'og:image:width', content: '1200' }],
        ['meta', { property: 'og:image:height', content: '630' }],
        ['meta', { property: 'og:image:alt', content: `QuestPDF: Code-first PDF library for C#. ${statistics.downloads} NuGet downloads, ${statistics.stars} GitHub stars.` }]
    ];
}

const headline = 'font-size="86" font-weight="700" letter-spacing="-3.01"';
const number = 'font-size="54" font-weight="700" letter-spacing="-1.62" fill="#ffffff" fill-opacity="0.86"';
const label = 'font-size="32" font-weight="400" letter-spacing="0.16" fill="#ffffff" fill-opacity="0.66"';

function toDataUrl(path: string): string {
    return `data:image/png;base64,${readFileSync(path).toString('base64')}`;
}

export async function writeOgImage(outDir: string): Promise<void> {
    const { downloads, stars } = await getStatistics();

    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
        <defs>
            <!-- the homepage hero gradient -->
            <linearGradient id="code-first" gradientUnits="userSpaceOnUse" x1="88" y1="238" x2="500" y2="311">
                <stop offset="0" stop-color="#4ed4ff"/>
                <stop offset="0.5" stop-color="#2faefa"/>
                <stop offset="1" stop-color="#5c8dff"/>
            </linearGradient>
            <linearGradient id="divider">
                <stop offset="0" stop-color="#ffffff" stop-opacity="0.165"/>
                <stop offset="0.56" stop-color="#ffffff" stop-opacity="0.165"/>
                <stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
            </linearGradient>
        </defs>

        <image href="${toDataUrl(join(assets, 'background.png'))}" width="1200" height="630"/>
        <!-- public/questpdf-logo-dark.png averaged down 4x, drawn 1:1: resvg's own downscaling is jagged -->
        <image href="${toDataUrl(join(assets, 'questpdf-logo.png'))}" x="90" y="90" width="396" height="64"/>

        <text x="90" y="306" ${headline} fill="url(#code-first)">Code-first</text>
        <text x="90" y="396" ${headline} fill="#fffff5" fill-opacity="0.86">PDF library for C#</text>

        <!-- equal space above and below -->
        <rect x="90" y="446" width="690" height="1" fill="url(#divider)"/>

        <!-- dx is the gap before each part; GitHub gets 20, not 18, because resvg kerns the K into the G -->
        <text x="90" y="536" font-family="Inter">
            <tspan ${number}>${downloads}</tspan><tspan dx="18" ${label}>NuGet downloads</tspan><tspan dx="70" ${number}>${stars}</tspan><tspan dx="20" ${label}>GitHub stars</tspan>
        </text>
    </svg>`;

    const png = new Resvg(svg, {
        fitTo: { mode: 'original' },
        font: {
            fontFiles: [join(assets, 'Inter-Regular.ttf'), join(assets, 'Inter-Bold.ttf')],
            loadSystemFonts: false,
            defaultFontFamily: 'Inter'
        }
    }).render().asPng();

    await sharp(png)
        .jpeg({ quality: 95, mozjpeg: true })
        .toFile(join(outDir, fileName));
}
