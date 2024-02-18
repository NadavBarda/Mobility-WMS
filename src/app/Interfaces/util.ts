export type AtLeast<T, K extends keyof T> = Partial<T> & Pick<T, K>;

export type BooleanStrings = 'true' | 'false';

export type LoadingStatuses = 'idle' | 'loading' | 'success' | 'error';
