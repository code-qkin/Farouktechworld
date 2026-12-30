import type { MetadataRoute } from 'next'

export const dynamic = 'force-static'

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = 'https://farouktechworld.com'
  const lastModified = new Date()

  return [
    { url: `${baseUrl}/`, lastModified, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/services`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/pricing`, lastModified, changeFrequency: 'daily', priority: 0.9 },
    { url: `${baseUrl}/locations`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/locations/mokola-ibadan`, lastModified, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/locations/ibadan`, lastModified, changeFrequency: 'weekly', priority: 0.95 },
    { url: `${baseUrl}/locations/lagos`, lastModified, changeFrequency: 'weekly', priority: 0.9 },
    { url: `${baseUrl}/locations/nigeria`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/quote`, lastModified, changeFrequency: 'monthly', priority: 0.85 },
    { url: `${baseUrl}/track-order`, lastModified, changeFrequency: 'monthly', priority: 0.8 },
    { url: `${baseUrl}/about`, lastModified, changeFrequency: 'monthly', priority: 0.7 },
  ]
}
