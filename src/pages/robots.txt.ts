import type { APIContext } from 'astro'
import { getStaticFilePath } from '../lib/blog-helpers.ts'

export const prerender = true

export function GET({ site }: APIContext) {
  if (!site) {
    throw new Error('Astro site URL is required to generate robots.txt.')
  }

  const isProduction = site.hostname === 'funakidaisuke.work'
  const sitemapUrl = new URL(getStaticFilePath('/sitemap.xml'), site).toString()
  const body = isProduction
    ? `User-agent: *\nAllow: /\nSitemap: ${sitemapUrl}\n`
    : 'User-agent: *\nDisallow: /\n'

  return new Response(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
    },
  })
}
