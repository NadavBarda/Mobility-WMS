// 1. Define the strongly-typed codes
export enum LIKUT_ACTIONS {
  None = 0,
  StartChecking = 'התחל בדיקה',
}

export const LIKUT_ACTIONS_MAP: Record<LIKUT_ACTIONS, number> = {
  [LIKUT_ACTIONS.None]: 0,
  [LIKUT_ACTIONS.StartChecking]: 1,
};

export type LikutActionsCode = typeof LIKUT_ACTIONS_MAP[LIKUT_ACTIONS];
