export const ACTION = 'action';

export enum LIKUT_ACTIONS {
  None = 'none', // Set this to a string value so it matches string query parameters consistently
  StartChecking = 'התחל בדיקה',
}

// Create a runtime Set containing all valid enum values
export const LIKUT_ACTIONS_SET: ReadonlySet<string> = new Set<string>(Object.values(LIKUT_ACTIONS));

export type LikutAction = LIKUT_ACTIONS;
