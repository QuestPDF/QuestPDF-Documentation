/* The preview image for shared links (og:image). og/background.png holds everything that never changes; the build
   adds the NuGet and GitHub numbers on top, fetched and rounded the same way as on the homepage. The image is
   always at /og-image.png; og:image adds the numbers as a version (?v=48m-14.2k), so when they change link previews
   fetch the image again instead of showing a cached copy, and an older link still gets the current image, not a 404. */

import { readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { fileURLToPath } from 'node:url'
import type { HeadConfig } from 'vitepress'
import satori from 'satori'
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

/* one statistic: the number, then its label on the same baseline */
function statistic(value: string, label: string) {
    return {
        type: 'div',
        props: {
            style: { display: 'flex', alignItems: 'baseline', gap: 18 },
            children: [
                { type: 'span', props: { style: { fontSize: 54, fontWeight: 700, lineHeight: 1, letterSpacing: -1.62, color: 'rgba(255, 255, 245, 0.86)' }, children: value } },
                { type: 'span', props: { style: { fontSize: 32, fontWeight: 400, letterSpacing: 0.16, color: 'rgba(255, 255, 245, 0.66)' }, children: label } }
            ]
        }
    };
}

export async function writeOgImage(outDir: string): Promise<void> {
    const statistics = await getStatistics();
    const background = readFileSync(join(assets, 'background.png')).toString('base64');

    const svg = await satori(
        {
            type: 'div',
            props: {
                style: { display: 'flex', position: 'relative', width: 1200, height: 630 },
                children: [
                    { type: 'img', props: { src: `data:image/png;base64,${background}`, width: 1200, height: 630, style: { position: 'absolute', left: 0, top: 0 } } },
                    {
                        type: 'div',
                        props: {
                            style: { display: 'flex', position: 'absolute', left: 90, top: 491, alignItems: 'baseline', gap: 70 },
                            children: [
                                statistic(statistics.downloads, 'NuGet downloads'),
                                statistic(statistics.stars, 'GitHub stars')
                            ]
                        }
                    }
                ]
            }
        } as any,
        {
            width: 1200,
            height: 630,
            fonts: [
                { name: 'Inter', data: readFileSync(join(assets, 'Inter-Regular.ttf')), weight: 400, style: 'normal' },
                { name: 'Inter', data: readFileSync(join(assets, 'Inter-Bold.ttf')), weight: 700, style: 'normal' }
            ]
        }
    );

    const png = new Resvg(svg, { fitTo: { mode: 'original' } }).render().asPng();
    writeFileSync(join(outDir, fileName), png);
}
