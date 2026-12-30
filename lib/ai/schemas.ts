import * as z from 'zod/v4';

import { methods } from '@/constants/methods';

const nextStep = z.object({
  method: z.enum([
    'metatrack',
    'evening-release',
    'secondary-gains',
    'library',
    ...methods.map((method) => method.id),
  ]),
  reason: z.string().describe('One short sentence to the person.'),
});
export type NextStep = z.infer<typeof nextStep>;

export const guideSchema = z.object({
  support: z.boolean().describe('True only when the person may be in danger.'),
  reply: z.string(),
  blocks: z.array(
    z.object({
      title: z.string().describe('The thought or feeling in first person, under 80 characters.'),
      emotion: z.string().describe('One or two words.'),
      body: z.string().describe('Where it sits in the body, or an empty string if not said.'),
      intensity: z.number().describe('Your estimate from 1 to 10; the person will correct it.'),
    })
  ),
  pivot: z
    .object({ dont: z.string(), want: z.string(), thought: z.string() })
    .nullable(),
  next: nextStep.nullable(),
});
export type GuideReply = z.infer<typeof guideSchema>;

export const suggestSchema = z.object({ suggestions: z.array(z.string()) });
export const gainsSchema = z.object({ gains: z.array(z.string()) });

export const patternsSchema = z.object({
  summary: z.string(),
  themes: z.array(z.object({ belief: z.string(), evidence: z.string() })),
  next: nextStep.nullable(),
});
export type Patterns = z.infer<typeof patternsSchema>;
