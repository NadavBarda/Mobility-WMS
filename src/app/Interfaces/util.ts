export type AtLeast<T, K extends keyof T> = Partial<T> & Pick<T, K>;

export type BooleanStrings = `${boolean}`;

export type PropertyExtractor<K extends keyof T, T, V extends keyof T[K]> = {
  [Key in K]: T[Key][V];
};

export type LoadingStatuses = 'idle' | 'loading' | 'success' | 'error';

export type Range<N extends number, Result extends Array<unknown> = []> = Result['length'] extends N
  ? Result[number]
  : Range<N, [...Result, Result['length']]>;

export type ExcludeKeys<T, K extends keyof T> = Exclude<keyof T, K>;
