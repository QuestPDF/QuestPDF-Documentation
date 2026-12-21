import type {IconDefinition} from '@fortawesome/fontawesome-common-types'
import {
    faBars, faCheck, faChevronRight, faCopy, faEllipsis, faMagnifyingGlass, faMoon, faPlus, faSunBright
} from '@fortawesome/pro-regular-svg-icons'
import type {Plugin} from 'vitepress'

/* VitePress draws its icons as CSS masks, so the theme's Icon component cannot replace them. This stylesheet swaps the
   images for Font Awesome's, taken from the installed packages; theme/index.ts imports it. */
const moduleId = 'virtual:vitepress-icons.css'
const resolvedModuleId = `\0${moduleId}`

/* only the icons this site shows; VitePress turns the right-pointing chevron down itself */
const icons: Record<string, IconDefinition> = {
    'chevron-right': faChevronRight,
    'chevron-down': faChevronRight,
    'ellipsis': faEllipsis,
    'moon': faMoon,
    'plus': faPlus,
    'search': faMagnifyingGlass,
    'sun': faSunBright,
    'text-align-start': faBars,
}

/* VitePress's own chevron leaves a margin in its box, and the sizes count on it; Font Awesome's fills it */
const chevronBox = 720

function toUrl(definition: IconDefinition, fill = 'black') {
    const [width, height, , , path] = definition.icon
    const box = definition === faChevronRight ? chevronBox : Math.max(width, height)
    const viewBox = `${(width - box) / 2} ${(height - box) / 2} ${box} ${box}`
    const svg = `<svg xmlns='http://www.w3.org/2000/svg' viewBox='${viewBox}'><path fill='${fill}' d='${path}'/></svg>`

    return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`
}

function getStyles() {
    /* the code blocks' copy icons are background images, not masks, so they carry their colour */
    const copyColor = 'rgb(128,128,128)'

    return [
        ...Object.entries(icons).map(([name, icon]) => `span.vpi-${name} { --icon: ${toUrl(icon)}; }`),
        `html:root { --vp-icon-copy: ${toUrl(faCopy, copyColor)}; --vp-icon-copied: ${toUrl(faCheck, copyColor)}; }`
    ].join('\n')
}

export function iconsPlugin(): Plugin {
    return {
        name: 'questpdf:icons',

        resolveId(id) {
            return id === moduleId ? resolvedModuleId : undefined
        },

        load(id) {
            return id === resolvedModuleId ? getStyles() : undefined
        }
    }
}
