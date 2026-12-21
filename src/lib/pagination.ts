export const size = 6;
export const pageCount = (count: number) =>
  Math.max(1, Math.ceil(count / size));
