/**
 * Stored in English and shown through t(), so the same feeling stays one feeling in both languages.
 * Families and shades follow the emotion chart from the method materials.
 */
export const FAMILIES: Record<string, string[]> = {
  Fear: ['Anxiety', 'Worry', 'Self-doubt', 'Vulnerability', 'Confusion', 'Panic', 'Helplessness', 'Jealousy'],
  Anger: ['Irritation', 'Frustration', 'Impatience', 'Tension', 'Resentment', 'Indignation', 'Bitterness', 'Rage'],
  Sadness: ['Disappointment', 'Loneliness', 'Emptiness', 'Heaviness', 'Guilt', 'Regret', 'Apathy', 'Longing'],
  Disgust: ['Shame', 'Envy', 'Discomfort', 'Aversion', 'Contempt', 'Estrangement'],
};
export const UNNAMED = 'I cannot name it';
export const BODY = ['Chest', 'Throat', 'Stomach', 'Head', 'Shoulders', 'Back', 'Whole body'];
