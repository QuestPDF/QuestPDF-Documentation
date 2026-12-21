import DefaultTheme from 'vitepress/theme';
import type { Theme } from 'vitepress';

import Layout from './Layout.vue';
import NavDocumentationMenu from './NavDocumentationMenu.vue';
import { redirectRetiredPages } from './retiredPages';

import 'virtual:vitepress-icons.css'
import './VitepressAdjustments.css'
import './CustomPages.css'
import './DocPages.css'

export default {
    ...DefaultTheme,
    Layout: Layout,
    enhanceApp(context) {
        DefaultTheme.enhanceApp?.(context);
        context.app.component('NavDocumentationMenu', NavDocumentationMenu);
        redirectRetiredPages(context.router);
    }
} satisfies Theme;
