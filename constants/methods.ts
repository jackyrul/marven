/**
 * The methodology as data. Sources: "Law of Attraction" method notes, the diagnostics and
 * release protocols, and Talpis' techniques (docs/product/11-methodology.md).
 * One question per screen; app/method/[methodId].tsx renders any of these.
 */
import type { IconName } from '@/components/iconPaths';
import { t } from '@/lib/i18n';
import type { JournalEntryKind } from '@/state/model';

export type LawId = 'attraction' | 'creation' | 'allowing';

export const laws: Record<LawId, { title: string; short: string; idea: string; question: string }> = {
  attraction: {
    title: 'Law of Attraction',
    short: 'Attention',
    idea: 'What you hold your attention and feeling on grows stronger.',
    question: 'What am I feeding with my attention?',
  },
  creation: {
    title: 'Law of Deliberate Creation',
    short: 'Creation',
    idea: 'You can choose the focus on purpose instead of reacting.',
    question: 'What do I want from this moment?',
  },
  allowing: {
    title: 'Law of Allowing',
    short: 'Allowing',
    idea: 'I allow myself to be who I am, and I allow others to be who they are.',
    question: 'Where am I holding on or resisting?',
  },
};

export type StepBase = { id: string; title: string; hint?: string; optional?: boolean };

export type MethodStep =
  | (StepBase & {
      kind: 'text';
      placeholder?: string;
      /** Shown as tap-to-fill starters, so nobody faces an empty field. */
      examples?: string[];
      /** A non-empty answer is resistance: it becomes a block. */
      makesBlock?: { emotion: string };
    })
  | (StepBase & { kind: 'choice'; options: string[]; multiple?: boolean; custom?: string })
  | (StepBase & { kind: 'intensity'; low: string; high: string })
  | (StepBase & { kind: 'stay'; phrase: string; minutes: number[] });

export type MethodId =
  | 'segment'
  | 'workshop'
  | 'evening'
  | 'pivot'
  | 'conscious-creation'
  | 'desire-clarity'
  | 'allowing'
  | 'sufficiency'
  | 'observer'
  | 'happy-future'
  | 'breath'
  | 'backtrack';

export type Method = {
  id: MethodId;
  title: string;
  /** null for release and body practices, which serve all three laws. */
  law: LawId | null;
  minutes: number;
  icon: IconName;
  tagline: string;
  why: string;
  steps: MethodStep[];
  journalKind: JournalEntryKind;
  closing: string;
  /** The answer that becomes the headline of the journal entry. */
  headline: string;
  /** Turns the answers into a saved desire. */
  desire?: { title: string; reasons?: string; belief?: string; feeling?: string };
  /** Creates one block from several answers (backtrack). */
  block?: { title: string; emotion: string; thought: string; intensity: string };
};

const FEELINGS = [
  'Calm',
  'Clear',
  'Safe',
  'Light',
  'Open',
  'Loving',
  'Inspired',
  'Confident',
  'Joyful',
  'Free',
  'Grateful',
  'Focused',
];

export const methods: Method[] = [
  {
    id: 'segment',
    title: 'New Segment',
    law: 'creation',
    minutes: 2,
    icon: 'plus',
    tagline: 'Choose what you want before the next part of your day begins.',
    why: 'A day is a row of segments: morning, work, a call, the road, rest. Entering each one on purpose keeps you creating instead of reacting.',
    journalKind: 'segment',
    headline: 'want',
    closing: 'Enter this segment with attention.',
    steps: [
      {
        id: 'segment',
        kind: 'choice',
        title: 'What is beginning now?',
        options: ['Morning', 'Work', 'Meeting', 'Call', 'On the road', 'Family time', 'Rest', 'Evening', 'Sleep'],
        custom: 'Something else…',
      },
      {
        id: 'want',
        kind: 'text',
        title: 'What do you want from this segment?',
        placeholder: 'I want…',
        examples: ['One clear step at a time', 'To listen without defending myself', 'To finish with energy left'],
      },
      {
        id: 'state',
        kind: 'choice',
        title: 'How do you want to feel in it?',
        options: FEELINGS,
        multiple: true,
      },
      {
        id: 'result',
        kind: 'text',
        optional: true,
        title: 'What result would make it feel complete?',
        placeholder: 'By the end…',
      },
    ],
  },
  {
    id: 'workshop',
    title: 'The Workshop',
    law: 'attraction',
    minutes: 15,
    icon: 'sun',
    tagline: 'Fifteen minutes a day of building the feeling you want to live in.',
    why: 'The central daily practice: you choose thoughts that bring a strong, good feeling, and you stay in it. The feeling matters more than the picture.',
    journalKind: 'workshop',
    headline: 'create',
    closing: 'Carry this feeling into the next thing you do.',
    steps: [
      {
        id: 'create',
        kind: 'text',
        title: 'What do you want to create?',
        hint: 'Pick the one that feels alive today.',
        placeholder: 'I want to create…',
      },
      {
        id: 'why',
        kind: 'text',
        title: 'Why do you want it?',
        hint: 'Reasons raise the feeling. Keep going until something warms up inside.',
        placeholder: 'Because…',
      },
      {
        id: 'feelings',
        kind: 'choice',
        title: 'Which feelings do you want to live in?',
        options: FEELINGS,
        multiple: true,
      },
      {
        id: 'proof',
        kind: 'text',
        title: 'What already shows this is possible?',
        hint: 'Small signs count.',
        placeholder: 'I already…',
        examples: ['It has worked for me before, in a small way', 'I know someone who lives like this', 'Today I felt it for a minute'],
      },
      {
        id: 'thought',
        kind: 'text',
        title: 'Which thought feels a little better?',
        hint: 'Not the biggest one. The one your body believes.',
        placeholder: 'It is possible that…',
      },
      {
        id: 'stay',
        kind: 'stay',
        title: 'Stay in the feeling',
        phrase: 'See one scene where it is already so. Let the feeling fill the body, and rest there.',
        minutes: [3, 5, 10],
      },
      {
        id: 'allow',
        kind: 'text',
        title: 'What do you allow yourself today?',
        placeholder: 'I allow myself…',
        examples: ['To receive without earning it', 'To move slowly', 'To want more'],
      },
    ],
  },
  {
    id: 'evening',
    title: 'Evening Review',
    law: 'attraction',
    minutes: 6,
    icon: 'moon',
    tagline: 'Close the day: what was good, what came up, what comes next.',
    why: 'The last thoughts of the day set the tone of the next morning. You finish on what you want to grow.',
    journalKind: 'workshop',
    headline: 'good',
    closing: 'The day is complete. You can put it down.',
    steps: [
      {
        id: 'good',
        kind: 'text',
        title: 'What felt good today?',
        placeholder: 'Even something small…',
      },
      {
        id: 'body',
        kind: 'text',
        optional: true,
        title: 'What did you notice in your body?',
        placeholder: 'Shoulders, breath, belly…',
      },
      {
        id: 'charged',
        kind: 'text',
        optional: true,
        title: 'Is anything from today still charged?',
        hint: 'If so, name it. It will wait for you in Blocks.',
        placeholder: 'I am still holding…',
        makesBlock: { emotion: 'Charge of the day' },
      },
      {
        id: 'tomorrow',
        kind: 'text',
        title: 'What do you want to create tomorrow?',
        placeholder: 'Tomorrow I want…',
      },
      {
        id: 'allow',
        kind: 'text',
        optional: true,
        title: 'What are you ready to allow?',
        placeholder: 'I allow…',
      },
    ],
  },
  {
    id: 'pivot',
    title: 'The Pivot',
    law: 'attraction',
    minutes: 3,
    icon: 'repeat',
    tagline: 'Turn from what you do not want to what you do.',
    why: 'Every "I do not want this" carries its opposite. Naming the opposite moves your attention, and attention is what grows.',
    journalKind: 'insight',
    headline: 'want',
    closing: 'You have turned. Keep facing this way.',
    steps: [
      {
        id: 'dont',
        kind: 'text',
        title: 'What do you not want?',
        hint: 'Say it plainly, once.',
        placeholder: 'I do not want…',
        examples: ['To worry about money', 'To argue again', 'To feel behind everyone'],
      },
      {
        id: 'want',
        kind: 'text',
        title: 'So what do you want instead?',
        placeholder: 'I want…',
        examples: ['To feel calm and steady with money', 'To be heard and to hear', 'To move at my own pace'],
      },
      {
        id: 'feel',
        kind: 'choice',
        title: 'How does it feel to have that?',
        options: FEELINGS,
        multiple: true,
      },
      {
        id: 'thought',
        kind: 'text',
        title: 'Which thought feels slightly better now?',
        placeholder: 'Maybe…',
      },
      {
        id: 'action',
        kind: 'text',
        optional: true,
        title: 'One small step from this state?',
        placeholder: 'I will…',
      },
    ],
  },
  {
    id: 'conscious-creation',
    title: 'Conscious Creation',
    law: 'creation',
    minutes: 7,
    icon: 'star',
    tagline: 'Shape a desire: why you want it, why it will happen, how it feels.',
    why: 'Hold up to three desires at a time. Reasons and belief give them strength; every "but" shows the block to clear first.',
    journalKind: 'intention',
    headline: 'desire',
    closing: 'Your desire is saved in Me. Come back to its feeling, not to its absence.',
    desire: { title: 'desire', reasons: 'reasons', belief: 'belief', feeling: 'feeling' },
    steps: [
      {
        id: 'desire',
        kind: 'text',
        title: 'What do you want?',
        hint: 'Say it as something you move toward.',
        placeholder: 'I want…',
        examples: ['To live from my own work with ease', 'A warm, honest relationship', 'To feel at home in my body'],
      },
      {
        id: 'reasons',
        kind: 'text',
        title: 'I want this for these reasons…',
        placeholder: 'Because…',
      },
      {
        id: 'belief',
        kind: 'text',
        title: 'I believe it will happen because…',
        placeholder: 'Because…',
      },
      {
        id: 'feeling',
        kind: 'choice',
        title: 'When it is real, how do you feel?',
        options: FEELINGS,
        multiple: true,
      },
      {
        id: 'but',
        kind: 'text',
        optional: true,
        title: 'I want it, but…',
        hint: 'Listen inside. If a "but" shows up, write it down: it becomes a block to release.',
        placeholder: 'but…',
        examples: ['…I will be judged', '…I do not deserve it', '…it never works for me'],
        makesBlock: { emotion: 'Resistance' },
      },
    ],
  },
  {
    id: 'desire-clarity',
    title: 'Desire Clarity',
    law: 'creation',
    minutes: 6,
    icon: 'search',
    tagline: 'Tell your own desires from the ones that were handed to you.',
    why: 'A true desire comes with a strong good feeling. A borrowed one feels like duty, proof or fear.',
    journalKind: 'intention',
    headline: 'true',
    closing: 'This one is yours.',
    desire: { title: 'true', reasons: 'judged', feeling: 'feeling' },
    steps: [
      {
        id: 'candidate',
        kind: 'text',
        title: 'What do you think you want?',
        hint: 'The first thing that comes. It may turn out not to be the one.',
        placeholder: 'I think I want…',
        examples: ['To earn more', 'To be in a relationship', 'To change my work', 'I honestly do not know'],
      },
      {
        id: 'whose',
        kind: 'choice',
        title: 'Whose desire is it?',
        options: ['Mine', 'My family’s', 'What people expect', 'To prove something', 'Not sure'],
        multiple: true,
      },
      {
        id: 'source',
        kind: 'choice',
        title: 'When you picture it, what moves you?',
        options: ['Joy', 'Curiosity', 'Love', 'Fear', 'Lack', 'Comparison'],
        multiple: true,
      },
      {
        id: 'judged',
        kind: 'text',
        title: 'If nobody could judge you, what would you choose?',
        placeholder: 'I would…',
      },
      {
        id: 'feeling',
        kind: 'choice',
        title: 'What do you really want to feel?',
        options: FEELINGS,
        multiple: true,
      },
      {
        id: 'true',
        kind: 'text',
        title: 'So what is the true desire underneath?',
        hint: 'Read it aloud. Lighter in the body means closer to yours.',
        placeholder: 'I want…',
      },
    ],
  },
  {
    id: 'allowing',
    title: 'Art of Allowing',
    law: 'allowing',
    minutes: 6,
    icon: 'wind',
    tagline: 'Find where you resist or control, and loosen the grip.',
    why: 'Allowing is not putting up with things. It is stopping the inner fight, with yourself and with others, so that energy can move.',
    journalKind: 'practice_note',
    headline: 'self',
    closing: 'Nothing to hold right now.',
    steps: [
      {
        id: 'resist',
        kind: 'text',
        title: 'Where are you resisting or controlling right now?',
        placeholder: 'I am trying to control…',
        examples: ['How someone treats me', 'How fast things happen', 'What people think of me'],
      },
      {
        id: 'who',
        kind: 'text',
        title: 'Who or what are you not allowing to be as it is?',
        placeholder: 'I do not allow…',
      },
      {
        id: 'fear',
        kind: 'text',
        optional: true,
        title: 'What are you afraid will happen if you let go?',
        hint: 'This is usually the block itself.',
        placeholder: 'If I let go…',
        makesBlock: { emotion: 'Fear of letting go' },
      },
      {
        id: 'self',
        kind: 'text',
        title: 'What can you allow yourself?',
        placeholder: 'I allow myself…',
      },
      {
        id: 'other',
        kind: 'text',
        optional: true,
        title: 'What can you allow the other person?',
        placeholder: 'I allow them…',
      },
    ],
  },
  {
    id: 'sufficiency',
    title: 'Enoughness',
    law: 'allowing',
    minutes: 4,
    icon: 'heart',
    tagline: 'Want from fullness, not from lack.',
    why: 'When you want from lack, the body tightens and the wanting repeats itself. First let the body feel that this moment is enough.',
    journalKind: 'practice_note',
    headline: 'here',
    closing: 'You can want more and still have enough.',
    steps: [
      {
        id: 'here',
        kind: 'text',
        title: 'What is already here, and enough?',
        placeholder: 'I have…',
        examples: ['A roof, warmth, food', 'Someone who is glad I exist', 'This breath'],
      },
      {
        id: 'stay',
        kind: 'stay',
        title: 'Repeat until the body softens',
        phrase: 'I have everything. Thank you. I agree.',
        minutes: [2, 4, 7],
      },
      {
        id: 'bodyAnswer',
        kind: 'choice',
        title: 'What does your body say now?',
        options: ['It softened', 'Neutral', 'Something resists'],
      },
      {
        id: 'resists',
        kind: 'text',
        optional: true,
        title: 'If something resists, what does it say?',
        placeholder: 'No, because…',
        makesBlock: { emotion: 'Lack' },
      },
    ],
  },
  {
    id: 'observer',
    title: 'Watch It Like a Film',
    law: 'allowing',
    minutes: 5,
    icon: 'eye',
    tagline: 'Step back until your body is neutral about it.',
    why: 'Strong wanting and strong fear both keep feeding the same scene. As a viewer you stop producing it, and the charge drops.',
    journalKind: 'practice_note',
    headline: 'scene',
    closing: 'The film can go on without you holding it.',
    steps: [
      {
        id: 'scene',
        kind: 'text',
        title: 'What holds a strong charge for you?',
        hint: 'A wish, a person or a situation.',
        placeholder: 'I cannot stop thinking about…',
      },
      {
        id: 'stay',
        kind: 'stay',
        title: 'Move it away from you',
        phrase:
          'Put it across the room, on a screen. It is someone else’s film. You do not direct it, you only watch, until your body returns to neutral.',
        minutes: [2, 5, 8],
      },
      {
        id: 'left',
        kind: 'intensity',
        title: 'How strong is it now?',
        low: 'Neutral',
        high: 'Just as strong',
      },
      {
        id: 'still',
        kind: 'text',
        optional: true,
        title: 'If it still pulls, what is the thought?',
        placeholder: 'It says that…',
        makesBlock: { emotion: 'Attachment' },
      },
    ],
  },
  {
    id: 'happy-future',
    title: 'Happy at Seventy',
    law: 'creation',
    minutes: 6,
    icon: 'sunrise',
    tagline: 'Look back from a long, good life.',
    why: 'A picture that reaches far ahead gives today a direction and quietly answers what truly matters.',
    journalKind: 'intention',
    headline: 'scene',
    closing: 'That person is already on the way.',
    steps: [
      {
        id: 'scene',
        kind: 'text',
        title: 'You are seventy and happy. What does a morning look like?',
        hint: 'Where are you, who is near, how do you look and move?',
        placeholder: 'I wake up…',
      },
      {
        id: 'proud',
        kind: 'text',
        title: 'What are you glad you allowed yourself?',
        placeholder: 'I am glad that I…',
      },
      {
        id: 'message',
        kind: 'text',
        title: 'What does that version of you say to you today?',
        placeholder: 'Dear…',
      },
      {
        id: 'step',
        kind: 'text',
        optional: true,
        title: 'What is one step toward that life?',
        placeholder: 'This week I…',
      },
    ],
  },
  {
    id: 'breath',
    title: 'Breath and Body',
    law: null,
    minutes: 3,
    icon: 'wind',
    tagline: 'Settle the nervous system and hear the body.',
    why: 'Use it before any other practice, or when there are no words yet.',
    journalKind: 'practice_note',
    headline: 'where',
    closing: 'Stay close to your body.',
    steps: [
      {
        id: 'stay',
        kind: 'stay',
        title: 'Breathe with the circle',
        phrase: 'In as it grows, out as it settles. Shoulders heavy, jaw loose.',
        minutes: [1, 3, 5],
      },
      {
        id: 'where',
        kind: 'choice',
        title: 'Where is your attention drawn now?',
        options: ['Chest', 'Throat', 'Stomach', 'Head', 'Shoulders', 'Back', 'Whole body', 'Nowhere, it is quiet'],
        multiple: true,
      },
      {
        id: 'says',
        kind: 'text',
        optional: true,
        title: 'If that place could speak, what would it say?',
        placeholder: 'I am…',
        makesBlock: { emotion: 'Body tension' },
      },
    ],
  },
  {
    id: 'backtrack',
    title: 'Backtrack',
    law: null,
    minutes: 5,
    icon: 'rewind',
    tagline: 'Walk back through the years and collect what is still charged.',
    why: 'Going back year by year makes it easier to remember. Each event with a charge becomes one block, and the strongest go first.',
    journalKind: 'insight',
    headline: 'event',
    closing: 'One more piece of the past is on the list, not on your shoulders.',
    block: { title: 'event', emotion: 'emotion', thought: 'thought', intensity: 'intensity' },
    steps: [
      {
        id: 'age',
        kind: 'text',
        title: 'How old were you?',
        hint: 'Start from now and move back one or two years at a time.',
        placeholder: 'For example, 27',
      },
      {
        id: 'event',
        kind: 'text',
        title: 'What happened, and who was there?',
        hint: 'A few words are enough. No need to relive it.',
        placeholder: 'That year…',
      },
      {
        id: 'emotion',
        kind: 'choice',
        title: 'What is still there when you recall it?',
        options: ['Fear', 'Anger', 'Sadness', 'Shame', 'Guilt', 'Resentment', 'Loneliness', 'Disgust'],
      },
      {
        id: 'thought',
        kind: 'text',
        optional: true,
        title: 'What did you decide about yourself then?',
        placeholder: 'Since then I think that I…',
      },
      {
        id: 'intensity',
        kind: 'intensity',
        title: 'How strong is it right now?',
        low: 'Barely there',
        high: 'Like yesterday',
      },
    ],
  },
];

export const getMethod = (id: string | undefined): Method | undefined =>
  methods.find((method) => method.id === id);

/** The same practice in the language of the interface. Ids and block emotions stay as they are. */
export function localMethod(id: string | undefined): Method | undefined {
  const method = getMethod(id);
  if (!method) return undefined;
  const say = (text: string | undefined) => (text === undefined ? undefined : t(text));
  const steps = method.steps.map((step): MethodStep => {
    const base = { title: t(step.title), hint: say(step.hint) };
    switch (step.kind) {
      case 'text':
        return { ...step, ...base, placeholder: say(step.placeholder), examples: step.examples?.map((item) => t(item)) };
      case 'choice':
        return { ...step, ...base, options: step.options.map((item) => t(item)), custom: say(step.custom) };
      case 'intensity':
        return { ...step, ...base, low: t(step.low), high: t(step.high) };
      case 'stay':
        return { ...step, ...base, phrase: t(step.phrase) };
    }
  });
  return { ...method, title: t(method.title), tagline: t(method.tagline), why: t(method.why), closing: t(method.closing), steps };
}

/** Turns a tapped answer back into the English option, the form in which emotions are stored. */
export function canonicalOption(method: Method, stepId: string, answer: string | undefined): string | undefined {
  const options = (from: Method | undefined) => {
    const step = from?.steps.find((item) => item.id === stepId);
    return step?.kind === 'choice' ? step.options : [];
  };
  return options(getMethod(method.id))[options(method).indexOf(answer ?? '')] ?? answer;
}

export type Answers = Record<string, string>;

/** The journal keeps the questions next to the answers, so entries still make sense in a month. */
export function summarizeAnswers(method: Method, answers: Answers): string {
  return method.steps
    .filter((step) => step.kind !== 'stay' && answers[step.id]?.trim())
    .map((step) => {
      const value = answers[step.id].trim();
      return `${step.title}\n${step.kind === 'intensity' ? `${value}/10` : value}`;
    })
    .join('\n\n');
}
