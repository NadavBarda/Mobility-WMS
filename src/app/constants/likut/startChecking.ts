export const START_CHECKING_ACTIONS = {
  START: 'התחל בדיקה',
} as const;

export type StartCheckingActionType =
  typeof START_CHECKING_ACTIONS[keyof typeof START_CHECKING_ACTIONS];
