/**
 * Marven works with heavy material, so a few phrases must lead to people, not to a track.
 * Deliberately broad: a gentle extra card is fine, a missed one is not.
 */
const PATTERNS: RegExp[] = [
  /\b(kill|hurt|harm)(ing)? myself\b/i,
  /\bsuicid/i,
  /\bend (my|it all|my own) ?life\b/i,
  /\b(want|wish|ready|going) to die\b/i,
  /\bI must die\b/i,
  /\bdo(n't| not) want to (live|be alive|exist)\b/i,
  /\bbetter (off )?(if I (did not|didn't) exist|without me|dead)\b/i,
  /\bbless(ed)? (myself )?for death\b/i,
  /\bway to leave the game\b/i,
  /\b(I want to live|I must live|I am worthy of living) \(not\)/i,
  /(не хочу|незачем|нет смысла) (больше )?жить/i,
  /(хочу|хочется|лучше) (бы )?(умереть|сдохнуть|исчезнуть)/i,
  /(поконч(у|ить)|убь?(ю|ить)) (с )?соб(ой|я)/i,
  /(убью|убить|порезать|режу) себя/i,
  /суицид|самоубий/i,
  /(должен|должна|необходимо|нужно) умереть/i,
  /благослов\S* (себя )?на смерть/i,
  /выйти из игры/i,
  /лучше бы меня не было/i,
  /(хочу|достоин|достойна|должен|должна) жить» – не/i,
  /(не хочу|нема сенсу) (більше )?жити/i,
  /(хочу|краще) (б )?(померти|зникнути)/i,
  /самогубств/i,
];

export function needsSupport(text: string): boolean {
  return PATTERNS.some((pattern) => pattern.test(text));
}
