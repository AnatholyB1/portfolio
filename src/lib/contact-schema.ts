import { z } from 'zod';

export const contactSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().trim().max(254),
  projectType: z.string().trim().min(1).max(120),
  message: z.string().trim().min(1).max(5000),
  website: z.string().max(0).optional(),
  formRenderedAt: z.number(),
});

export type ContactSubmission = z.infer<typeof contactSchema>;

// Pages de service qui portent le formulaire court (Google Ads).
export const SERVICE_LEAD_PAGES = [
  'seo-referencement',
  'site-vitrine',
  'consultant-seo-tours',
] as const;

export type ServiceLeadPage = (typeof SERVICE_LEAD_PAGES)[number];

// Le téléphone est optionnel : sv_ingest_lead exige un e-mail (pas de migration,
// décision propriétaire Q1). Le bouton « Appeler » couvre les visiteurs qui
// préfèrent le téléphone.
export const serviceLeadSchema = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.email().trim().max(254),
  telephone: z
    .string()
    .trim()
    .max(30)
    .regex(/^\+?[0-9 .\-()]+$/)
    .optional()
    .or(z.literal('').transform(() => undefined)),
  need: z.string().trim().min(1).max(1000),
  page: z.enum(SERVICE_LEAD_PAGES),
  website: z.string().max(0).optional(),
  formRenderedAt: z.number(),
});

export type ServiceLeadSubmission = z.infer<typeof serviceLeadSchema>;
