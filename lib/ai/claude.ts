import Anthropic from '@anthropic-ai/sdk';
import { betaZodOutputFormat } from '@anthropic-ai/sdk/helpers/beta/zod';
import type * as z from 'zod/v4';

import { addUsage, getApiKey } from '@/lib/ai/key';
import { getLanguage, t } from '@/lib/i18n';
import { GAINS_TASK, GUIDE_TASK, PATTERNS_TASK, SUGGEST_TASK, SYSTEM_PROMPT } from '@/lib/ai/prompts';
import { gainsSchema, guideSchema, patternsSchema, suggestSchema, type GuideReply } from '@/lib/ai/schemas';

export const MODEL = 'claude-opus-5-6';
/** USD per million tokens; only used for the running estimate shown in Settings. */
const PRICE = { input: 4, output: 20, cacheWrite: 5, cacheRead: 0.2 };

/** A message that can be shown to the person as it is. */
export class AiError extends Error {}

function createClient(apiKey = getApiKey()) {
  if (!apiKey) throw new AiError(t('Add your Claude API key in Settings first.'));
  // The key belongs to the person holding the phone and is sent only to Anthropic.
  return new Anthropic({ apiKey, dangerouslyAllowBrowser: true, timeout: 90_000 });
}

function explain(error: unknown): AiError {
  if (error instanceof AiError) return error;
  if (error instanceof Anthropic.AuthenticationError) {
    return new AiError(t('Claude did not accept this API key. Check it in Settings.'));
  }
  if (error instanceof Anthropic.PermissionDeniedError) {
    return new AiError(t('This API key has no access to the model. Check the key’s workspace in the Claude Console.'));
  }
  if (error instanceof Anthropic.RateLimitError) {
    return new AiError(t('Too many requests right now. Try again in a minute.'));
  }
  if (error instanceof Anthropic.APIConnectionError) {
    return new AiError(t('No connection to Claude. Everything else in Marven works offline.'));
  }
  if (error instanceof Anthropic.BadRequestError && /credit balance/i.test(error.message)) {
    return new AiError(t('Your Claude Console balance is empty.'));
  }
  if (error instanceof Anthropic.APIError) {
    return new AiError(t('Claude answered with an error ({status}). Try again.', { status: error.status ?? '?' }));
  }
  return new AiError(t('Claude’s answer could not be read. Try again.'));
}

type Message = Anthropic.Beta.BetaMessageParam;

async function ask<T>(options: {
  task: string;
  messages: Message[];
  schema: z.ZodType<T>;
  effort: 'low' | 'medium';
}): Promise<{ data: T; content: Anthropic.Beta.BetaContentBlock[] }> {
  try {
    const response = await createClient().beta.messages.parse({
      model: MODEL,
      max_tokens: 8000,
      betas: ['server-side-fallback-2026-07-01'],
      fallbacks: 'default',
      system: [
        { type: 'text', text: SYSTEM_PROMPT, cache_control: { type: 'ephemeral' } },
        { type: 'text', text: options.task },
      ],
      output_config: { effort: options.effort, format: betaZodOutputFormat(options.schema) },
      messages: options.messages,
    });

    const { usage } = response;
    addUsage(
      (usage.input_tokens * PRICE.input +
        usage.output_tokens * PRICE.output +
        (usage.cache_creation_input_tokens ?? 0) * PRICE.cacheWrite +
        (usage.cache_read_input_tokens ?? 0) * PRICE.cacheRead) /
        1_000_000
    );

    if (response.stop_reason === 'refusal') {
      throw new AiError(t('Claude would rather not answer this one. Try putting it in other words.'));
    }
    if (response.stop_reason !== 'end_turn' || !response.parsed_output) {
      throw new AiError(t('Claude’s answer was cut short. Try again.'));
    }
    return { data: response.parsed_output as T, content: response.content };
  } catch (error) {
    throw explain(error);
  }
}

/** For answers that do not reply to the person's own words. */
const answerLanguage = () => tagged('answer_language', getLanguage() === 'ru' ? 'Russian' : 'English');

const tagged = (tag: string, value: unknown) =>
  `<${tag}>\n${typeof value === 'string' ? value : JSON.stringify(value)}\n</${tag}>`;

export type GuideTurn = { messages: Message[]; reply: GuideReply };

/** One turn of the conversation. History is append-only: pass back the messages of the last turn. */
export async function talkToGuide(text: string, history: Message[], context: unknown): Promise<GuideTurn> {
  const content =
    history.length === 0 ? `${tagged('what_the_app_knows', context)}\n\n${tagged('message', text)}` : text;
  const messages: Message[] = [...history, { role: 'user', content }];
  const { data, content: answer } = await ask({
    task: GUIDE_TASK,
    messages,
    schema: guideSchema,
    effort: 'medium',
  });
  return { messages: [...messages, { role: 'assistant', content: answer }], reply: data };
}

export async function suggestAnswers(input: {
  method: string;
  question: string;
  answered: Record<string, string>;
  context: unknown;
}): Promise<string[]> {
  const { data } = await ask({
    task: SUGGEST_TASK,
    messages: [{ role: 'user', content: `${tagged('practice', input)}\n${answerLanguage()}` }],
    schema: suggestSchema,
    effort: 'low',
  });
  return data.suggestions.slice(0, 3);
}

export async function findGains(situation: string, seen: string[]): Promise<string[]> {
  const { data } = await ask({
    task: GAINS_TASK,
    messages: [{ role: 'user', content: `${tagged('situation', situation)}\n${tagged('already_seen', seen)}\n${answerLanguage()}` }],
    schema: gainsSchema,
    effort: 'medium',
  });
  return data.gains;
}

export async function findPatterns(data: unknown) {
  const answer = await ask({
    task: PATTERNS_TASK,
    messages: [{ role: 'user', content: `${tagged('records', data)}\n${answerLanguage()}` }],
    schema: patternsSchema,
    effort: 'medium',
  });
  return answer.data;
}

/** Free check: reads the model's card, spends no tokens. */
export async function testApiKey(apiKey: string): Promise<void> {
  try {
    await createClient(apiKey).models.retrieve(MODEL);
  } catch (error) {
    throw explain(error);
  }
}
