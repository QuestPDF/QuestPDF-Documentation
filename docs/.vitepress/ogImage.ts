/* The preview image for shared links (og:image). og/background.png holds everything that never changes; the build
   adds the NuGet and GitHub numbers on top, fetched and rounded the same way as on the homepage. The image is
   always at /og-image.png; og:image adds the numbers as a version (?v=48m-14.2k), so when they change link previews
   fetch the image again instead of showing a cached copy, and an older link still gets the current image, not a 404. */

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import { Resvg } from '@resvg/resvg-js'
import { getGithubStars, getNugetDownloads, toMillions, toThousands } from './theme/statistics.data.ts'

type Statistics = { downloads: string; stars: string }

const assets = fileURLToPath(new URL('./og/', import.meta.url))
const siteUrl = 'https://www.questpdf.com'
const fileName = 'og-image.png'

let statistics: Promise<Statistics> | undefined

/* fetched once per build: the head of every page and the image itself use the same numbers */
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

const number = 'font-size="54" font-weight="700" letter-spacing="-1.62" fill="#fffff5" fill-opacity="0.86"';
const label = 'font-size="32" font-weight="400" letter-spacing="0.16" fill="#fffff5" fill-opacity="0.66"';

export async function writeOgImage(outDir: string): Promise<void> {
    const { downloads, stars } = await getStatistics();
    const background = readFileSync(join(assets, 'background.png')).toString('base64');

    /* one line of text on a shared baseline: each part follows the previous one, dx is the gap before it.
       GitHub gets 20, not 18: resvg kerns the K of the stars number into the G, which closes the gap by 2px */
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
        <image href="data:image/png;base64,${background}" width="1200" height="630"/>
        <text x="90" y="537" font-family="Inter">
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

    writeFileSync(join(outDir, fileName), png);
}
