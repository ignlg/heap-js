import Heap, { HeapAsync } from '../src/Heap';

const cases = [
  { name: 'min heap', compare: (a: number, b: number) => a - b, limit: 0 },
  { name: 'max heap', compare: (a: number, b: number) => b - a, limit: 0 },
  { name: 'limited min heap', compare: (a: number, b: number) => a - b, limit: 4 },
  { name: 'limited max heap', compare: (a: number, b: number) => b - a, limit: 4 },
];

// Fail promptly if addAll starts appending its own output indefinitely.
function boundAppends(values: number[]) {
  const maxLength = values.length * 2;
  return jest.spyOn(values, 'push').mockImplementation((...items: number[]) => {
    if (values.length + items.length > maxLength) {
      throw new Error('addAll appended more than the original input');
    }
    return Array.prototype.push.apply(values, items);
  });
}

describe('addAll with the array passed to heapify', function () {
  it.each(cases)('duplicates the original values in a $name', function ({ compare, limit }) {
    const values = [3, 1, 4, 1, 2];
    const heap = Heap.heapify(values, compare);
    heap.limit = limit;
    const original = values.slice();
    const expected = original.concat(original).sort(compare);
    if (limit) expected.length = limit;
    const push = boundAppends(values);
    try {
      expect(heap.addAll(values)).toBe(true);
    } finally {
      push.mockRestore();
    }
    expect(heap.heapArray).toBe(values);
    expect(Array.from(heap.drain())).toEqual(expected);
  });

  it.each(cases)('duplicates the original values in an async $name', async function ({ compare, limit }) {
    const values = [3, 1, 4, 1, 2];
    const heap = await HeapAsync.heapify(values, async (a, b) => compare(a, b));
    await heap.setLimit(limit);
    const original = values.slice();
    const expected = original.concat(original).sort(compare);
    if (limit) expected.length = limit;
    const push = boundAppends(values);
    try {
      expect(await heap.addAll(values)).toBe(true);
    } finally {
      push.mockRestore();
    }
    expect(heap.heapArray).toBe(values);
    const actual = [];
    for await (const value of heap.drain()) actual.push(value);
    expect(actual).toEqual(expected);
  });

  it('does not add anything for an empty aliased array', async function () {
    const values: number[] = [];
    const heap = Heap.heapify(values);
    expect(heap.addAll(values)).toBe(true);
    const asyncHeap = await HeapAsync.heapify(values);
    expect(await asyncHeap.addAll(values)).toBe(true);
    expect(values).toEqual([]);
  });
});
