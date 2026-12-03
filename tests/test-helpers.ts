export const someValues: Array<any> = [3, 15, 2, 300, 16, 4, 1, 8, 50, 21, 58, 7, 4, 9, 78, 88, 100];
export const customValues: Array<any> = someValues.map((n) => [n % 10, n]);

export const customTop = (...values: any[]) => {
  let min = values[0];
  for (const value of values) {
    if (min[1] > value[1]) {
      min = value;
    }
  }
  return min;
};

export const customBottom = (...values: any[]) => {
  let max = values[0];
  for (const value of values) {
    if (max[1] < value[1]) {
      max = value;
    }
  }
  return max;
};

export const equalUnsortedArrays = (array: any[], values: any[]) => {
  expect(array.length).toBe(values.length);
  for (const value of values) {
    expect(array).toContainEqual(value);
  }
};

export const aliasCases = [
  { name: 'min heap', compare: (a: number, b: number) => a - b, limit: 0 },
  { name: 'max heap', compare: (a: number, b: number) => b - a, limit: 0 },
  { name: 'limited min heap', compare: (a: number, b: number) => a - b, limit: 4 },
  { name: 'limited max heap', compare: (a: number, b: number) => b - a, limit: 4 },
];

/**
 * Makes `values.push` throw once the array grows past twice its current length,
 * so a self-appending `addAll` fails fast instead of hanging the test run.
 */
export const boundAppends = (values: number[]) => {
  const maxLength = values.length * 2;
  return jest.spyOn(values, 'push').mockImplementation((...items: number[]) => {
    if (values.length + items.length > maxLength) {
      throw new Error('addAll appended more than the original input');
    }
    return Array.prototype.push.apply(values, items);
  });
};
