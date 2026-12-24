import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import {defineConfig} from 'vite';
import {
  HTML_LANG_ATTR,
  SITE_ORIGIN,
  getAllStaticSeoRoutes,
  getLocalizedPath,
} from './src/shared/seoRoutes';

function escapeHtmlAttr(str: string): string {
  return str
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      // Copies src/assets into dist/ so root-relative URLs like
      // "/src/assets/images/..." still resolve in production builds.
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const distAssets = path.resolve(distDir, 'src/assets');
          if (fs.existsSync(distDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, distAssets, {recursive: true, force: true});
          }
        },
      },
      // Emits route-specific static HTML files for English, Odia, and Hindi URLs
      // so Googlebot and social crawlers see dedicated canonical, hreflang, title,
      // and description tags on every page in Cloudflare Pages and Vercel.
      {
        name: 'generate-multilingual-seo-pages',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) return;
          const distDir = path.resolve(__dirname, 'dist');
          const baseHtmlPath = path.join(distDir, 'index.html');
          if (!fs.existsSync(baseHtmlPath)) return;

          const baseHtml = fs.readFileSync(baseHtmlPath, 'utf-8');
          const routes = getAllStaticSeoRoutes();

          for (const route of routes) {
            if (route.path === '/') continue;

            const canonicalUrl = `${SITE_ORIGIN}${route.path}`;
            const enUrl = `${SITE_ORIGIN}${getLocalizedPath(route.view, 'en')}`;
            const orUrl = `${SITE_ORIGIN}${getLocalizedPath(route.view, 'or')}`;
            const hiUrl = `${SITE_ORIGIN}${getLocalizedPath(route.view, 'hi')}`;

            let html = baseHtml;
            html = html.replace(/<html lang="[^"]*">/, `<html lang="${HTML_LANG_ATTR[route.lang]}">`);
            html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtmlAttr(route.title)}</title>`);
            html = html.replace(
              /<link rel="canonical" href="[^"]*"\s*\/>/,
              `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`,
            );
            html = html.replace(
              /<link rel="alternate" hreflang="en" href="[^"]*"\s*\/>/,
              `<link rel="alternate" hreflang="en" href="${escapeHtmlAttr(enUrl)}" />`,
            );
            html = html.replace(
              /<link rel="alternate" hreflang="or" href="[^"]*"\s*\/>/,
              `<link rel="alternate" hreflang="or" href="${escapeHtmlAttr(orUrl)}" />`,
            );
            html = html.replace(
              /<link rel="alternate" hreflang="hi" href="[^"]*"\s*\/>/,
              `<link rel="alternate" hreflang="hi" href="${escapeHtmlAttr(hiUrl)}" />`,
            );
            html = html.replace(
              /<link rel="alternate" hreflang="x-default" href="[^"]*"\s*\/>/,
              `<link rel="alternate" hreflang="x-default" href="${escapeHtmlAttr(enUrl)}" />`,
            );
            html = html.replace(
              /<meta\s+name="description"\s+content="[^"]*"\s*\/>/,
              `<meta name="description" content="${escapeHtmlAttr(route.description)}" />`,
            );
            html = html.replace(
              /<meta property="og:url" content="[^"]*"\s*\/>/,
              `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
            );
            html = html.replace(
              /<meta property="og:locale" content="[^"]*"\s*\/>/,
              `<meta property="og:locale" content="${escapeHtmlAttr(route.ogLocale)}" />`,
            );
            html = html.replace(
              /<meta property="og:title" content="[^"]*"\s*\/>/,
              `<meta property="og:title" content="${escapeHtmlAttr(route.title)}" />`,
            );
            html = html.replace(
              /<meta\s+property="og:description"\s+content="[^"]*"\s*\/>/,
              `<meta property="og:description" content="${escapeHtmlAttr(route.description)}" />`,
            );
            html = html.replace(
              /<meta name="twitter:url" content="[^"]*"\s*\/>/,
              `<meta name="twitter:url" content="${escapeHtmlAttr(canonicalUrl)}" />`,
            );
            html = html.replace(
              /<meta name="twitter:title" content="[^"]*"\s*\/>/,
              `<meta name="twitter:title" content="${escapeHtmlAttr(route.title)}" />`,
            );
            html = html.replace(
              /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/>/,
              `<meta name="twitter:description" content="${escapeHtmlAttr(route.description)}" />`,
            );

            const clean = route.path.replace(/^\/+/, '');
            if (clean.endsWith('/')) {
              const targetDir = path.join(distDir, clean);
              fs.mkdirSync(targetDir, {recursive: true});
              fs.writeFileSync(path.join(targetDir, 'index.html'), html, 'utf-8');
            } else {
              const fileTarget = path.join(distDir, `${clean}.html`);
              fs.mkdirSync(path.dirname(fileTarget), {recursive: true});
              fs.writeFileSync(fileTarget, html, 'utf-8');
              const dirTarget = path.join(distDir, clean);
              fs.mkdirSync(dirTarget, {recursive: true});
              fs.writeFileSync(path.join(dirTarget, 'index.html'), html, 'utf-8');
            }
          }
        },
      },
    ],
    optimizeDeps: {
      include: ['react', 'react-dom', 'react-dom/client', 'lucide-react'],
    },
    resolve: {
      dedupe: ['react', 'react-dom'],
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
