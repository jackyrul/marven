import { beautyPrograms } from '@/constants/programs/beauty';
import { boundariesPrograms } from '@/constants/programs/boundaries';
import { creatorPrograms } from '@/constants/programs/creator';
import { geneKey12Programs } from '@/constants/programs/genekey12';
import { healthPrograms } from '@/constants/programs/health';
import { lineagePrograms } from '@/constants/programs/lineage';
import { moneyPrograms } from '@/constants/programs/money';
import { parenthoodPrograms } from '@/constants/programs/parenthood';
import { realityPrograms } from '@/constants/programs/reality';
import { relationshipsPrograms } from '@/constants/programs/relationships';
import { russianPrograms } from '@/constants/programs/ru';
import { successPrograms } from '@/constants/programs/success';
import { getLanguage, t } from '@/lib/i18n';

export type SphereId =
  | 'money'
  | 'success'
  | 'relationships'
  | 'health'
  | 'boundaries'
  | 'reality'
  | 'lineage'
  | 'parenthood'
  | 'beauty'
  | 'creator'
  | 'genekey12';

export type ProgramSphere = {
  id: SphereId;
  title: string;
  tagline: string;
  /** Set for Gene Key spheres; more keys can be added as their block lists arrive. */
  geneKey?: number;
  programs: readonly string[];
};

export type LibraryProgram = {
  id: string;
  sphereId: SphereId;
  text: string;
};

export const programSpheres: ProgramSphere[] = [
  {
    id: 'money',
    title: 'Money & Finances',
    tagline: 'Beliefs about lack, safety, and what money is allowed to be.',
    programs: moneyPrograms,
  },
  {
    id: 'success',
    title: 'Success & Self-Worth',
    tagline: 'How you relate to yourself, your value, and being visible.',
    programs: successPrograms,
  },
  {
    id: 'relationships',
    title: 'Relationships',
    tagline: 'Trust, closeness, and the fears that keep love at a distance.',
    programs: relationshipsPrograms,
  },
  {
    id: 'health',
    title: 'Health & Healing',
    tagline: 'Beliefs about your body, illness, and your capacity to heal.',
    programs: healthPrograms,
  },
  {
    id: 'boundaries',
    title: 'Boundaries & Ego',
    tagline: 'Where you end, others begin, and what you are allowed to protect.',
    programs: boundariesPrograms,
  },
  {
    id: 'reality',
    title: 'Creating Reality & Life',
    tagline: 'Faith in yourself, in life, and in your power to shape it.',
    programs: realityPrograms,
  },
  {
    id: 'lineage',
    title: 'Family Lineage & Maturity',
    tagline: 'Inherited duties, family loyalty, and permission to be an adult.',
    programs: lineagePrograms,
  },
  {
    id: 'parenthood',
    title: 'Parenthood',
    tagline: 'Fears and trades around becoming and being a parent.',
    programs: parenthoodPrograms,
  },
  {
    id: 'beauty',
    title: 'Beauty & Body',
    tagline: 'Beliefs about appearance, weight, food, and body safety.',
    programs: beautyPrograms,
  },
  {
    id: 'creator',
    title: 'Connection with the Creator',
    tagline: 'Separation, unworthiness, and fear in your relationship with the divine.',
    programs: creatorPrograms,
  },
  {
    id: 'genekey12',
    title: 'Gene Key 12',
    tagline: 'Shadow patterns of Gene Key 12 — vanity, superiority, and closed-off purity.',
    geneKey: 12,
    programs: geneKey12Programs,
  },
];

export function makeProgramId(sphereId: SphereId, index: number): string {
  return `${sphereId}-${index}`;
}

export function getSphereById(id: string): ProgramSphere | undefined {
  return programSpheres.find((sphere) => sphere.id === id);
}

export function getProgramById(id: string): LibraryProgram | undefined {
  const splitAt = id.lastIndexOf('-');
  if (splitAt <= 0) {
    return undefined;
  }
  const sphereId = id.slice(0, splitAt);
  const index = Number(id.slice(splitAt + 1));
  const sphere = getSphereById(sphereId);
  if (!sphere || !Number.isInteger(index) || index < 0 || index >= sphere.programs.length) {
    return undefined;
  }
  return { id, sphereId: sphere.id, text: sphere.programs[index] };
}

const INVERTED = /\s*\((?:not|not yet|not felt as true|should be “yes”)\)\s*$/;
const EXPECTED_NO = /\s*\(should be “no”\)\s*$/;
const NOT_ALLOWED = /^I am allowed to (.+?) \(not\) \/.*$/;

/**
 * The source table marks healthy statements with "(no)": they are a program when they feel untrue.
 * On a card that reads as a riddle, so the statement and the question are split apart. The marks are
 * read from the English text; the Russian list has the same order and no marks.
 */
export function describeProgram(sphere: ProgramSphere, index: number): { statement: string; untrue: boolean; title: string } {
  const text = sphere.programs[index];
  const notAllowed = text.match(NOT_ALLOWED);
  const untrue = !notAllowed && INVERTED.test(text);
  const english = notAllowed ? `I am not allowed to ${notAllowed[1]}` : text.replace(INVERTED, '').replace(EXPECTED_NO, '');
  const statement = getLanguage() === 'ru' ? russianPrograms[sphere.id][index] : english;
  return { statement, untrue, title: untrue ? t('“{statement}” does not feel true', { statement }) : statement };
}
