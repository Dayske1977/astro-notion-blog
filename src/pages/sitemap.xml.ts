import type { APIContext } from 'astro'
import {
  getAllPosts,
  getAllTags,
  getNumberOfPages,
  getNumberOfPagesByTag,
} from '../lib/notion/client.ts'
import {
  getNavLink,
  getPageLink,
  getPostLink,
  getTagLink,
} from '../lib/blog-helpers.ts'

export const prerender = true

const locales = ['ja', 'en', 'zh-Hant', 'zh-Hans'] as const

export async function GET({ site }: APIContext) {
  if (!site) {
    throw new Error('Astro site URL is required to generate the sitemap.')
  }

  const [posts, tags, postPages] = await Promise.all([
    getAllPosts(),
    getAllTags(),
    getNumberOfPages(),
  ])

  const urls = new Set<string>()
  const add = (path: string) => urls.add(new URL(path, site).toString())

  for (const locale of locales) {
    add(getNavLink('/', locale))
    add(getNavLink('/posts', locale))
    for (const post of posts) {
      add(getPostLink(post.Slug, locale))
    }
    for (const tag of tags) {
      add(getTagLink(tag.name, locale))
    }
  }

  for (let page = 2; page <= postPages; page++) {
    add(getPageLink(page, ''))
  }

  for (const tag of tags) {
    const pageCount = await getNumberOfPagesByTag(tag.name)
    for (let page = 2; page <= pageCount; page++) {
      for (const locale of locales) {
        add(getPageLink(page, tag.name, locale))
      }
    }
  }

  const entries = [...urls]
    .sort()
    .map((url) => `  <url><loc>${escapeXml(url)}</loc></url>`)
    .join('\n')

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries}
</urlset>
`

  return new Response(xml, {
    headers: {
      'Content-Type': 'application/xml; charset=utf-8',
    },
  })
}

function escapeXml(value: string) {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&apos;')
}
