export const isSortedAsc = <T>(values: T[]): boolean =>
  values.every((v, i) => i === 0 || values[i - 1] <= v);

export const isSortedDesc = <T>(values: T[]): boolean =>
  values.every((v, i) => i === 0 || values[i - 1] >= v);
