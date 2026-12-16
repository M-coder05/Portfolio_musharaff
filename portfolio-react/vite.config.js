import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'
import { readFile, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import portfolioData from './src/data/portfolioData.js'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), 'VITE_')
  const configuredUrl = env.VITE_SITE_URL?.trim().replace(/\/+$/, '')
  const siteUrl = configuredUrl || 'https://mohammedmusharaffm.in'
  const siteOrigin = new URL(siteUrl).origin
  const isGitHubPages = new URL(siteUrl).hostname.endsWith('github.io')
  const base = isGitHubPages ? '/portfolio/' : '/'

  const metadata = {
    name: portfolioData.personal.name,
    description: portfolioData.seo.description,
    url: `${siteUrl}/`,
    image: new URL(
      portfolioData.seo.image.replace(/^\//, ''),
      `${siteOrigin}${base}`
    ).toString(),
    imageAlt: `Portfolio preview for ${portfolioData.personal.name}, ${portfolioData.personal.title}`,
    jobTitle: portfolioData.personal.title,
    email: `mailto:${portfolioData.personal.email}`,
    sameAs: portfolioData.personal.sameAs
  }

  const metadataPlugin = {
    name: 'portfolio-metadata',
    transformIndexHtml(html) {
      const canonical = `<link rel="canonical" href="${metadata.url}">`
      const tags = [
        canonical,
        '<meta property="og:type" content="website">',
        `<meta property="og:site_name" content="${metadata.name}">`,
        '<meta property="og:locale" content="en_IN">',
        `<meta property="og:url" content="${metadata.url}">`,
        `<meta property="og:title" content="${portfolioData.seo.title}">`,
        `<meta property="og:description" content="${portfolioData.seo.description}">`,
        `<meta property="og:image" content="${metadata.image}">`,
        `<meta property="og:image:alt" content="${metadata.imageAlt}">`,
        '<meta property="og:image:type" content="image/png">',
        '<meta property="og:image:width" content="1200">',
        '<meta property="og:image:height" content="630">',
        '<meta name="twitter:card" content="summary_large_image">',
        `<meta name="twitter:title" content="${portfolioData.seo.title}">`,
        `<meta name="twitter:description" content="${portfolioData.seo.description}">`,
        `<meta name="twitter:image" content="${metadata.image}">`,
        `<meta name="twitter:image:alt" content="${metadata.imageAlt}">`,
        `<script type="application/ld+json">${JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'Person',
          name: metadata.name,
          jobTitle: metadata.jobTitle,
          email: metadata.email,
          sameAs: metadata.sameAs,
          ...(metadata.url ? { url: metadata.url } : {}),
          image: metadata.image,
          description: metadata.description
        })}</script>`
      ].filter(Boolean).join('\n    ')
      return html.replace('<!-- PORTFOLIO_DYNAMIC_METADATA -->', tags)
    },
    async closeBundle() {
      const buildDate = new Date().toISOString().slice(0, 10)

      for (const fileName of ['robots.txt', 'sitemap.xml', '404.html']) {
        const path = resolve(process.cwd(), 'dist', fileName)
        const contents = await readFile(path, 'utf8')
        await writeFile(
          path,
          contents
            .replaceAll('__SITE_URL__', siteUrl)
            .replaceAll('__BASE_URL__', base)
            .replaceAll('__BUILD_DATE__', buildDate)
        )
      }
    }
  }

  return {
    base,
    plugins: [react(), { ...metadataPlugin, apply: 'build' }]
  }
})
