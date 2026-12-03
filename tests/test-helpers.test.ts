import { boundAppends, customBottom, customTop } from './test-helpers';

describe('Test helpers', function () {
  describe('#customBottom()', function () {
    it('should return the bottom element', function () {
      const values = [
        [0, 1],
        [3, 2],
        [1, 10],
      ];
      expect(customBottom(...values)).toBe(values[2]);
    });
  });
  describe('#customTop()', function () {
    it('should return the top element', function () {});
    const values = [
      [0, 1],
      [3, 2],
      [1, 0],
    ];
    expect(customTop(...values)).toBe(values[2]);
  });
  describe('#boundAppends()', function () {
    it('should allow appends up to twice the original length and throw beyond it', function () {
      const values = [1, 2];
      const push = boundAppends(values);
      try {
        expect(values.push(3, 4)).toBe(4);
        expect(() => values.push(5)).toThrow('addAll appended more than the original input');
      } finally {
        push.mockRestore();
      }
      expect(values).toEqual([1, 2, 3, 4]);
    });
  });
});
