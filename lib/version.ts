/** Commit the web build was made from; "dev" while running locally. */
export const BUILD_ID = process.env.EXPO_PUBLIC_BUILD_ID || 'dev';
export const BASE_URL = process.env.EXPO_BASE_URL || '';
