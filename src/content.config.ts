import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const campaigns = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/campaigns' }),
  schema: z.object({
    active: z.boolean().default(false),
    badge: z.string(),
    title: z.string(),
    summary: z.string(),
    ctaLabel: z.string().default('Lihat alur & cara ikut'),
    pageTitle: z.string(),
    pageDescription: z.string(),
    startDate: z.string(),
    endDate: z.string(),
    registrationDeadline: z.string(),
    scoring: z.string(),
    expectations: z.string(),
    quotaNote: z.string(),
    whatsappMessage: z.string(),
    steps: z.array(
      z.object({
        num: z.string(),
        title: z.string(),
        detail: z.string(),
      })
    ),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/guides' }),
  schema: z.object({
    title: z.string(),
    description: z.string(),
    category: z.string(),
    readTime: z.string(),
    publishDate: z.string(),
    ctaText: z.string().optional(),
    ctaHref: z.string().optional(),
  }),
});

export const collections = { campaigns, guides };
