import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const projects = defineCollection({
  loader: glob({ pattern: '*.json', base: './src/content/projects' }),
  schema: z.object({
    title: z.string(),
    developer: z.string().default(''),
    type: z.string().default(''),
    location: z.string().default(''),
    category: z.string().default('Exterior'),
    featured: z.boolean().default(false),
    order: z.number().default(50),
    youtube: z.string().default(''),
    summary: z.string().default(''),
    gallery: z
      .array(
        z.object({
          src: z.string(),
          thumb: z.string().optional(),
          width: z.number().optional(),
          height: z.number().optional(),
          alt: z.string().default(''),
        }),
      )
      .default([]),
  }),
});

export const collections = { projects };
