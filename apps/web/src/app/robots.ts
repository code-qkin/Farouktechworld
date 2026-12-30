import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function robots(): MetadataRoute.Robots {
  const disallow = ['/admin/', '/secretary/', '/technician/', '/api/']

  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        disallow,
      },
      {
        userAgent: [
          'Googlebot',
          'Bingbot',
          'GPTBot',
          'OAI-SearchBot',
          'ChatGPT-User',
          'ClaudeBot',
          'Claude-SearchBot',
          'Claude-User',
          'PerplexityBot',
          'Perplexity-User',
          'Google-Extended',
          'GoogleOther',
          'Applebot',
          'Applebot-Extended',
          'Amazonbot',
          'FacebookBot',
          'Meta-ExternalAgent',
          'DuckAssistBot',
        ],
        allow: '/',
        disallow,
      },
    ],
    sitemap: 'https://farouktechworld.com/sitemap.xml',
  }
}
