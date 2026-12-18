import Heap from '../../src/Heap';
import { aliasCases, boundAppends, customBottom, customTop, customValues, someValues } from '../test-helpers';

describe('Heap instances', function () {
  const heaps = [
    {
      type: 'min heap (default)',
      factory: () => new Heap<any>(),
      values: someValues,
      top: Math.min,
      bottom: Math.max,
    },
    {
      type: 'max heap',
      factory: () => new Heap<any>(Heap.maxComparator),
      values: someValues,
      top: Math.max,
      bottom: Math.min,
    },
    {
      type: 'min number heap',
      factory: () => new Heap<any>(Heap.minComparatorNumber),
      values: someValues,
      top: Math.min,
      bottom: Math.max,
    },
    {
      type: 'max number heap',
      factory: () => new Heap<any>(Heap.maxComparatorNumber),
      values: someValues,
      top: Math.max,
      bottom: Math.min,
    },
    {
      type: 'custom array heap',
      factory: () => new Heap<any>((a, b) => a[1] - b[1]),
      values: customValues,
      top: customTop,
      bottom: customBottom,
    },
  ];

  describe.each(heaps)('heap types', (heapInstance) => {
    const { type, factory, values, top, bottom } = heapInstance;
    let heap = factory();
    describe(type, function () {
      beforeEach(function () {
        heap = factory();
      });

      describe('#bottom(N)', function () {
        it('should return an empty array for an empty heap', function () {
          expect(heap.bottom()).toEqual([]);
          expect(heap.bottom(10)).toEqual([]);
        });
        it('should return an empty array for invalid N', function () {
          heap.init(values);
          expect(heap.bottom(0)).toEqual([]);
          expect(heap.bottom(-10)).toEqual([]);
        });
        it('should return the peek for an one-element heap', function () {
          heap.push(1);
          expect(heap.bottom()).toEqual([1]);
          expect(heap.bottom(10)).toEqual([1]);
        });
        it('should return the lowest value N (<= length) elements of the heap', function () {
          heap.init(values.concat(values));
          const bottom = heap.toArray().slice(0);
          bottom.sort(heap._invertedCompare);
          for (const slice of [1, 6, values.length, values.length + 100]) {
            const b = heap.bottom(slice);
            b.sort(heap._invertedCompare);
            expect(b).toEqual(bottom.slice(0, slice));
          }
        });
        it('should return the lowest element of the heap if no N', function () {
          heap.init(values.concat(values));
          expect(heap.bottom()).toEqual(heap.bottom(1));
        });
      });

      describe('#check()', function () {
        it('should check if the heap is sorted', function () {
          heap.init(values);
          expect(heap.check()).not.toBeDefined();
          // Change comparison function to fail check
          heap.compare = (a, b) => 1;
          expect(heap.check()).toBeDefined();
        });
      });

      describe('#clear()', function () {
        it('should clear the heap', function () {
          heap.init(values);
          heap.clear();
          expect(heap.length).toEqual(0);
          expect(heap.toArray()).toEqual([]);
        });
      });

      describe('#clone()', function () {
        it('should clone the heap to a new one', function () {
          heap.init(values);
          const cloned = heap.clone();
          expect(cloned.length).toEqual(heap.length);
          expect(heap.heapArray).not.toBe(cloned.heapArray);
          expect(cloned.heapArray).toEqual(heap.heapArray);
          expect(cloned.compare(2, 5)).toEqual(heap.compare(2, 5));
          expect(cloned.limit).toEqual(heap.limit);
        });
      });

      describe('#comparator()', function () {
        it('should return the comparison function', function () {
          const fn = heap.comparator();
          expect(typeof fn).toBe('function');
          expect(heap.compare).toEqual(fn);
        });
      });

      describe('#contains(element)', function () {
        it('should find an element in the heap', function () {
          heap.init(values);
          expect(heap.contains(values[5])).toBe(true);
        });
        it('should not find an element not in the heap', function () {
          heap.init(values);
          expect(heap.contains(5000)).toBe(false);
        });
      });

      describe('#contains(element, fn)', function () {
        it('should find an element in the heap', function () {
          heap.init(values);
          expect(heap.contains(values[5], (el, o) => el > o)).toBe(true);
        });
        it('should not find an element not in the heap', function () {
          heap.init(values);
          expect(heap.contains(1, (el, o) => el < o)).toBe(false);
        });
      });

      describe('#get(index)', function () {
        it('should return the element', function () {
          heap.init(values);
          expect(heap.get(0)).toEqual(heap.peek());
          expect(heap.get(5)).toEqual(heap.heapArray[5]);
        });
      });

      describe('#getChildrenOf(index)', function () {
        it('should return children elements', function () {
          heap.init(values);
          expect(heap.getChildrenOf(heap.length - 1)).toEqual([]);
          expect(heap.getChildrenOf(5)).toEqual(Heap.getChildrenIndexOf(5).map(heap.get.bind(heap)));
        });
      });

      describe('#getParentOf(index)', function () {
        it('should return the parent element', function () {
          heap.init(values);
          expect(heap.getParentOf(0)).toBeUndefined();
          expect(heap.getParentOf(5)).toBe(heap.get(2));
        });
      });

      describe('#indexOf(element)', function () {
        it('should return the index of the first occurrence of any element', function () {
          heap.init(values);
          let idx = 0;
          while (idx < heap.length) {
            const foundIdx = heap.indexOf(heap.heapArray[idx]);
            expect(Heap.defaultIsEqual(heap.heapArray[foundIdx], heap.heapArray[idx])).toBe(true);
            expect(foundIdx).toBeLessThanOrEqual(idx);
            idx += 1;
          }
        });
        it('should return -1 if the element is not in the heap', function () {
          heap.init(values);
          expect(heap.indexOf(99999)).toEqual(-1);
        });
        it('should return -1 if the heap is empty', function () {
          heap.init([]);
          expect(heap.indexOf(1)).toEqual(-1);
        });
        describe('with a custom equality function', function () {
          it('should return the index of any element', function () {
            heap.init(values);
            let idx = 0;
            while (idx < heap.length) {
              const foundIdx = heap.indexOf(heap.heapArray[idx], (el, o) => el === o);
              expect(Heap.defaultIsEqual(heap.heapArray[foundIdx], heap.heapArray[idx])).toBe(true);
              idx += 1;
              expect(foundIdx).toBeLessThanOrEqual(idx);
            }
          });
          it('should return -1 if the element is not in the heap', function () {
            heap.init(values);
            expect(heap.indexOf(99999, (el, o) => el === o)).toEqual(-1);
          });
          it('should return -1 if the heap is empty', function () {
            heap.init([]);
            expect(heap.indexOf(1, (el, o) => el === o)).toEqual(-1);
          });
        });
      });

      describe('#indexOfEvery()', function () {
        it('should return the index of every occurrence of any element', function () {
          heap.init(values);
          expect(heap.indexOfEvery(heap.heapArray[0])).toEqual([0]);
          heap.push(...values);
          const indexes = heap.indexOfEvery(heap.heapArray[0]);
          expect(indexes.length).toEqual(2);
          for (const index of indexes) {
            expect(heap.heapArray[index]).toEqual(heap.heapArray[0]);
          }
        });
        it('should return an empty array if the element is not in the heap', function () {
          heap.init(values);
          expect(heap.indexOfEvery(99999)).toEqual([]);
        });
        it('should return an empty array if the heap is empty', function () {
          heap.init([]);
          expect(heap.indexOfEvery(1)).toEqual([]);
        });
        describe('with a custom equality function', function () {
          it('should return the index of every occurrence of any element', function () {
            heap.init(values);
            expect(heap.indexOfEvery(heap.heapArray[0], (el, o) => el === o)).toEqual([0]);
            heap.push(...values);
            const indexes = heap.indexOfEvery(heap.heapArray[0], (el, o) => el === o);
            expect(indexes.length).toEqual(2);
            for (const index of indexes) {
              expect(heap.heapArray[index]).toEqual(heap.heapArray[0]);
            }
          });
          it('should return an empty array if the element is not in the heap', function () {
            heap.init(values);
            expect(heap.indexOfEvery(99999, (el, o) => el === o)).toEqual([]);
          });
        });
      });
      describe('#init()', function () {
        it('should initialize a new heap', function () {
          const otherValues = values.slice(0, Math.floor(values.length / 2));
          heap.init(values);
          heap.init(otherValues);
          expect(heap.length).toEqual(otherValues.length);
        });
        it('should balance the heap', function () {
          heap.heapArray = values.slice(0);
          heap.init();
          expect(heap.length).toEqual(values.length);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#isEmpty()', function () {
        it('should return if heap is empty', function () {
          const filledHeap = factory();
          filledHeap.add(values[0]);
          expect(heap.isEmpty()).toBe(true);
          expect(filledHeap.isEmpty()).toBe(false);
        });
      });

      describe('#leafs()', function () {
        it('should return an empty array for an empty heap', function () {
          expect(heap.leafs()).toEqual([]);
        });
        it('should return the peek in a heap size one', function () {
          heap.init([1]);
          expect(heap.leafs()).toEqual([1]);
        });
        it('should return all the nodes without children', function () {
          heap.init(values);
          const pi = Heap.getParentIndexOf(values.length - 1);
          expect(heap.leafs()).toEqual(heap.toArray().slice(pi + 1));

          const otherValues = values.slice(0, Math.floor(values.length / 2));
          const pio = Heap.getParentIndexOf(otherValues.length - 1);
          heap.init(otherValues);
          expect(heap.leafs()).toEqual(heap.toArray().slice(pio + 1));
        });
      });

      describe('#length / size()', function () {
        it('should return the heap length', function () {
          expect(heap.length).toEqual(0);
          expect(heap.size()).toEqual(0);
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          expect(heap.size()).toEqual(values.length);
        });
      });

      describe('#limit', function () {
        const lowLimit = Math.floor(values.length / 3);
        const midLimit = Math.floor(values.length / 2);
        const highLimit = values.length * 10;
        const extraValues = values.slice(0, Math.floor(values.length / 2));
        it('should set the limit', function () {
          heap.limit = midLimit;
          expect(heap.limit).toEqual(midLimit);
          heap.limit = lowLimit;
          expect(heap.limit).toEqual(lowLimit);
        });
        it('should limit the heap length', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = lowLimit;
          expect(heap.limit).toEqual(lowLimit);
          expect(heap.length).toEqual(lowLimit);
          heap.push(...extraValues);
          expect(heap.length).toEqual(lowLimit);
          expect(heap.check()).not.toBeDefined();
        });
        it('should apply the limit to the heap length', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = midLimit;
          expect(heap.limit).toEqual(midLimit);
          expect(heap.length).toEqual(midLimit);
          expect(heap.check()).not.toBeDefined();
          heap.limit = lowLimit;
          expect(heap.limit).toEqual(lowLimit);
          expect(heap.length).toEqual(lowLimit);
          expect(heap.check()).not.toBeDefined();
          heap.limit = highLimit;
          expect(heap.limit).toEqual(highLimit);
          expect(heap.length).toEqual(lowLimit);
          expect(heap.check()).not.toBeDefined();
        });
        it('should not limit the heap length if the limit is higher than the length', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = highLimit;
          expect(heap.limit).toEqual(highLimit);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length + extraValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should not wrap large limits to a smaller capacity', function () {
          heap.init(values);
          heap.limit = 2 ** 32 + 1;
          expect(heap.length).toEqual(values.length);
          expect(heap.limit).toEqual(2 ** 32 + 1);
        });
        it('should not limit the heap length if the limit is 0', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = 0;
          expect(heap.limit).toEqual(0);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length + extraValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should not limit the heap length if the limit is negative', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = -1;
          expect(heap.limit).toEqual(0);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length + extraValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should not limit the heap length if the limit is NaN', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = NaN;
          expect(heap.limit).toEqual(0);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length + extraValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should not limit the heap length if the limit is Infinity', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = Infinity;
          expect(heap.limit).toEqual(0);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length + extraValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should limit the heap length if the limit is one', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = 1;
          expect(heap.limit).toEqual(1);
          expect(heap.length).toEqual(1);
          heap.push(...extraValues);
          expect(heap.length).toEqual(1);
          expect(heap.check()).not.toBeDefined();
        });
        it('should limit the heap length if the limit is the length', function () {
          heap.init(values);
          expect(heap.length).toEqual(values.length);
          heap.limit = values.length;
          expect(heap.limit).toEqual(values.length);
          expect(heap.length).toEqual(values.length);
          heap.push(...extraValues);
          expect(heap.length).toEqual(values.length);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#setLimit()', function () {
        it('should set the limit if valid, returning the limit', function () {
          expect(heap.setLimit(10)).toBe(10);
          expect(heap.limit).toEqual(10);
          expect(heap.setLimit(0)).toBe(0);
          expect(heap.limit).toEqual(0);
          expect(heap.setLimit(Infinity)).toBe(0);
          expect(heap.limit).toEqual(0);
        });
        it('should set the limit to 0 if invalid, returning NaN', function () {
          expect(heap.setLimit(-10)).toBe(NaN);
          expect(heap.limit).toEqual(0);
          expect(heap.setLimit(NaN)).toBe(NaN);
          expect(heap.limit).toEqual(0);
        });
      });

      describe('#limit keeps top N best values', function () {
        it('should keep the N smallest values for min-heap', function () {
          const minHeap = new Heap(Heap.minComparatorNumber);
          minHeap.limit = 3;
          minHeap.push(5, 1, 8, 2, 9, 3, 7);
          expect(minHeap.length).toEqual(3);
          expect(minHeap.toArray().sort((a, b) => a - b)).toEqual([1, 2, 3]);
        });

        it('should keep the N largest values for max-heap', function () {
          const maxHeap = new Heap(Heap.maxComparatorNumber);
          maxHeap.limit = 3;
          maxHeap.push(5, 1, 8, 2, 9, 3, 7);
          expect(maxHeap.length).toEqual(3);
          expect(maxHeap.toArray().sort((a, b) => b - a)).toEqual([9, 8, 7]);
        });

        it('should keep the N best values when limit is set after init', function () {
          const minHeap = new Heap(Heap.minComparatorNumber);
          minHeap.init([5, 1, 8, 2, 9, 3, 7]);
          minHeap.limit = 3;
          expect(minHeap.length).toEqual(3);
          expect(minHeap.toArray().sort((a, b) => a - b)).toEqual([1, 2, 3]);
        });

        it('should reject elements worse than the worst kept when at capacity', function () {
          const minHeap = new Heap(Heap.minComparatorNumber);
          minHeap.limit = 3;
          minHeap.push(1, 2, 3);
          expect(minHeap.add(4)).toBe(false); // 4 is worse than 3 (the worst kept)
          expect(minHeap.add(5)).toBe(false); // 5 is worse than 3
          expect(minHeap.length).toEqual(3);
          expect(minHeap.toArray().sort((a, b) => a - b)).toEqual([1, 2, 3]);
        });

        it('should accept elements better than the worst kept when at capacity', function () {
          const minHeap = new Heap(Heap.minComparatorNumber);
          minHeap.limit = 3;
          minHeap.push(3, 4, 5);
          expect(minHeap.add(2)).toBe(true); // 2 is better than 5 (the worst kept)
          expect(minHeap.add(1)).toBe(true); // 1 is better than 4
          expect(minHeap.length).toEqual(3);
          expect(minHeap.toArray().sort((a, b) => a - b)).toEqual([1, 2, 3]);
        });

        it('should maintain heap property after limit enforcement', function () {
          const minHeap = new Heap(Heap.minComparatorNumber);
          minHeap.limit = 5;
          for (let i = 100; i > 0; i--) {
            minHeap.push(i);
          }
          expect(minHeap.length).toEqual(5);
          expect(minHeap.check()).toBeUndefined();
          expect(minHeap.toArray().sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
        });
      });

      describe('#peek()', function () {
        it('should return the top element of the heap', function () {
          const minValue = top(...values);
          const maxValue = bottom(...values);
          const peek = heap.compare(minValue, maxValue) < 0 ? minValue : maxValue;
          heap.init(values);
          expect(heap.peek()).toEqual(peek);
        });
      });

      describe('#pop() / poll', function () {
        it('should return undefined if heap is empty', function () {
          expect(heap.pop()).toBeUndefined();
        });
        it('should extract the peek if length is 1', function () {
          heap.init([999]);
          expect(heap.pop()).toBe(999);
          expect(heap.length).toBe(0);
        });
        it('should extract the element at the top, and keep the heap sorted', function () {
          heap.init(values);
          const peek = heap.peek();
          const len = heap.length;
          expect(heap.pop()).toEqual(peek);
          expect(heap.length).toEqual(len - 1);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#push() / add, offer, addAll', function () {
        it('should add one element to the heap, sorted', function () {
          const len = heap.length;
          values.forEach((el) => heap.push(el));
          expect(heap.length).toEqual(len + values.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should add many elements to the heap, sorted', function () {
          heap.init(values);
          const len = heap.length;
          const otherValues = values.slice(0, Math.floor(values.length / 2));
          heap.push(...otherValues);
          expect(heap.length).toEqual(len + otherValues.length);
          expect(heap.check()).not.toBeDefined();
        });
        it('should ignore empty calls', function () {
          heap.push(...values);
          const len = heap.length;
          expect(heap.push()).toBe(false);
          expect(heap.length).toEqual(len);
        });
      });

      describe('#pushpop(element)', function () {
        it('should return the element without comparing when the heap is empty', function () {
          const compare = jest.spyOn(heap, 'compare');
          const element = values[0];
          expect(heap.pushpop(element)).toBe(element);
          expect(heap.toArray()).toEqual([]);
          expect(compare).not.toHaveBeenCalled();
        });
        it('should push a below-peek and pop the peek, and keep the heap sorted', function () {
          // Get first child of peek
          heap.init(values);
          const next = heap.heapArray[1];
          // Load the heap without that element
          const heapArray = [...heap.heapArray];
          heapArray.splice(1, 1);
          heap.init(heapArray);
          const peek = heap.peek();
          const len = heap.length;
          // Add it
          expect(heap.pushpop(next)).toEqual(peek);
          expect(heap.length).toEqual(len);
          expect(heap.check()).not.toBeDefined();
        });
        it('should push an above-peek and pop the peek, and keep the heap sorted', function () {
          // Get the peek
          heap.init(values);
          const next = heap.heapArray[0];
          // Load the heap without that element
          const heapArray = heap.heapArray.slice(1);
          heap.init(heapArray);
          const len = heap.length;
          // Add it
          expect(heap.pushpop(next)).toEqual(next);
          expect(heap.length).toEqual(len);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#remove()', function () {
        it('should skip an empty heap', function () {
          expect(heap.remove()).toBe(false);
        });
        it('should skip if no element matches', function () {
          heap.init(values);
          const len = heap.length;
          expect(heap.remove(50000)).toBe(false);
          expect(heap.length).toBe(len);
        });
        it('should remove the peek if it matches and length is 1', function () {
          heap.init([999]);
          expect(heap.remove(999)).toBe(true);
          expect(heap.length).toBe(0);
        });
        it('should remove the leaf if it matches the end', function () {
          heap.init(values);
          const len = heap.length;
          const bottom = heap.heapArray[heap.length - 1];
          expect(heap.remove(bottom)).toBe(true);
          expect(heap.heapArray[heap.length - 1]).not.toBe(bottom);
          expect(heap.length).toBe(len - 1);
          expect(heap.check()).not.toBeDefined();
        });
        it('should remove the element from the heap, and keep the heap sorted', function () {
          heap.init(values);
          const len = heap.length;
          expect(heap.remove(values[3])).toBe(true);
          expect(heap.remove(values[4])).toBe(true);
          expect(heap.length).toBe(len - 2);
          expect(heap.check()).not.toBeDefined();
        });
        it('without element, should remove the peek', function () {
          heap.init(values);
          const peek = heap.peek();
          const len = heap.length;
          expect(heap.remove()).toBe(true);
          expect(heap.peek()).not.toBe(peek);
          expect(heap.length).toBe(len - 1);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#replace(element)', function () {
        it('should put the element at the top, and then sort it', function () {
          heap.init(values);
          const len = heap.length;
          const peek = heap.peek();
          expect(heap.replace(3000)).toEqual(peek);
          expect(heap.length).toEqual(len);
          expect(heap.contains(3000)).toBe(true);
          expect(heap.check()).not.toBeDefined();
        });
      });

      describe('#top(N)', function () {
        it('should return an empty array for an empty heap', function () {
          expect(heap.top()).toEqual([]);
          expect(heap.top(10)).toEqual([]);
        });
        it('should return an empty array for invalid N', function () {
          heap.init(values);
          expect(heap.top(0)).toEqual([]);
          expect(heap.top(-10)).toEqual([]);
        });
        it('should return the top N (<= length) elements of the heap', function () {
          heap.init(values.concat(values));
          const top = heap.toArray().slice(0);
          top.sort(heap.comparator());
          for (const slice of [1, 6, values.length, values.length + 100]) {
            const topValues = heap.top(slice);
            topValues.sort(heap.compare);
            expect(topValues).toEqual(top.slice(0, slice));
          }
        });
        it('should return the top element of the heap if no N', function () {
          heap.init(values.concat(values));
          expect(heap.top()).toEqual(heap.top(1));
        });
        it('should return the peek at index 0 for every N', function () {
          heap.init(values.concat(values));
          for (let n = 1; n <= heap.length + 1; ++n) {
            expect(heap.top(n)[0]).toEqual(heap.peek());
          }
        });
      });

      describe('#toArray()', function () {
        it('should return an array', function () {
          heap.init(values);
          const arr = heap.toArray();
          expect(Array.isArray(arr)).toBe(true);
          expect(arr.length).toEqual(values.length);
          const clonedValues = values.slice(0);
          clonedValues.sort(heap.comparator());
          arr.sort(heap.comparator());
          expect(arr).toEqual(clonedValues);
        });
      });

      describe('#toString()', function () {
        it('should return an string', function () {
          heap.init(values);
          expect(heap.toString().length).toEqual(values.toString().length);
        });
      });

      describe('is Iterable', function () {
        it('should be iterable via for...of in order, without consuming the heap', function () {
          heap.init(values.concat(values));
          const before = heap.toArray();
          const top = before.slice(0).sort(heap.comparator());
          const resultFirstRound: unknown[] = [];
          for (const value of heap) {
            resultFirstRound.push(value);
          }
          expect(resultFirstRound).toEqual(top);
          expect([...heap]).toEqual(top);
          expect(heap.toArray()).toEqual(before);
        });
        it('should throw if the heap is modified while iterating', function () {
          heap.init(values);
          expect(() => {
            for (const value of heap) {
              heap.push(value);
            }
          }).toThrow('Heap modified during iteration');
          heap.init(values);
          expect(() => {
            for (const _ of heap) {
              heap.pop();
            }
          }).toThrow('Heap modified during iteration');
        });
      });
      describe('#drain()', function () {
        it('should iterate in order consuming the heap', function () {
          heap.init(values.concat(values));
          const top = heap.toArray().sort(heap.comparator());
          expect([...heap.drain()]).toEqual(top);
          expect(heap.length).toBe(0);
          expect([...heap.drain()]).toEqual([]);
        });
        it('should yield elements pushed while draining, in order', function () {
          heap.init(values);
          const extra = values.slice(0, 3);
          const expected = values.concat(extra).sort(heap.comparator());
          const result: unknown[] = [];
          let pushed = false;
          for (const value of heap.drain()) {
            result.push(value);
            if (!pushed) {
              heap.push(...extra);
              pushed = true;
            }
          }
          expect(result).toEqual(expected);
          expect(heap.length).toBe(0);
        });
      });
      describe('#iterator()', function () {
        it('returns an iterable that does not consume the heap', function () {
          heap.init(values.concat(values));
          const top = heap.toArray().slice(0);
          const resultFirstRound: unknown[] = [];
          for (const value of heap.iterator()) {
            resultFirstRound.push(value);
          }
          const resultSecondRound: unknown[] = [];
          for (const value of heap.iterator()) {
            resultSecondRound.push(value);
          }
          expect(resultFirstRound).toEqual(top);
          expect(resultSecondRound).toEqual(top);
        });
      });
      describe('#sortedIterator()', function () {
        it('should yield nothing for an empty heap', function () {
          expect([...heap.sortedIterator()]).toEqual([]);
        });
        it('should iterate in order of priority without modifying the heap', function () {
          heap.init(values.concat(values));
          const before = heap.toArray();
          const sorted = before.slice(0).sort(heap.comparator());
          expect([...heap.sortedIterator()]).toEqual(sorted);
          expect([...heap.sortedIterator()]).toEqual(sorted);
          expect(heap.toArray()).toEqual(before);
        });
        it('should yield the first N in order when stopped early', function () {
          heap.init(values.concat(values));
          const sorted = heap.toArray().sort(heap.comparator());
          for (const n of [1, 3, values.length]) {
            const result: unknown[] = [];
            for (const value of heap.sortedIterator()) {
              result.push(value);
              if (result.length === n) break;
            }
            expect(result).toEqual(sorted.slice(0, n));
          }
        });
      });
    });
  });
});

describe('Heap#sortedIterator() with random data', function () {
  it('should match a sorted copy for many sizes', function () {
    for (let size = 0; size <= 200; size++) {
      const data = Array.from({ length: size }, () => Math.floor(Math.random() * 50));
      const heap = Heap.heapify(data.slice(0), Heap.minComparatorNumber);
      const before = heap.toArray();
      expect([...heap.sortedIterator()]).toEqual(data.sort((a, b) => a - b));
      expect(heap.toArray()).toEqual(before);
    }
  });
});

describe('Heap with custom IsEqual function', function () {
  describe('when using object heap with custom IsEqual', function () {
    let heap: Heap<{ value: number }>;

    beforeEach(function () {
      heap = new Heap<{ value: number }>((a, b) => b.value - a.value);
      heap.add({ value: 1 });
      heap.add({ value: 2 });
      heap.add({ value: 3 });
    });

    describe('#contains(element, fn)', function () {
      it('should find element using custom IsEqual that ignores the needle parameter', function () {
        // Using a custom IsEqual that only checks the element, ignoring the needle
        expect(heap.contains(0 as any, (a) => a.value === 2)).toBe(true);
        expect(heap.contains(0 as any, (a) => a.value === 1)).toBe(true);
        expect(heap.contains(0 as any, (a) => a.value === 3)).toBe(true);
        expect(heap.contains(0 as any, (a) => a.value === 99)).toBe(false);
      });
    });

    describe('#indexOf(element, fn)', function () {
      it('should find index using custom IsEqual that ignores the needle parameter', function () {
        // Should find the element regardless of what needle is passed
        expect(heap.indexOf(0 as any, (a) => a.value === 2)).not.toBe(-1);
        expect(heap.indexOf(0 as any, (a) => a.value === 1)).not.toBe(-1);
        expect(heap.indexOf(0 as any, (a) => a.value === 3)).not.toBe(-1);
        expect(heap.indexOf(0 as any, (a) => a.value === 99)).toBe(-1);
      });

      it('should find correct element at returned index', function () {
        const idx = heap.indexOf(0 as any, (a) => a.value === 2);
        expect(heap.heapArray[idx].value).toBe(2);
      });
    });

    describe('#indexOfEvery(element, fn)', function () {
      it('should find all indexes using custom IsEqual', function () {
        heap.add({ value: 2 }); // Add duplicate
        const indexes = heap.indexOfEvery(0 as any, (a) => a.value === 2);
        expect(indexes.length).toBe(2);
        for (const idx of indexes) {
          expect(heap.heapArray[idx].value).toBe(2);
        }
      });
    });

    describe('#remove(element, fn)', function () {
      it('should remove element using custom IsEqual that ignores the needle parameter', function () {
        // This was the failing case from the issue
        expect(heap.remove(0 as any, (a) => a.value === 2)).toBe(true);
        expect(heap.length).toBe(2);
        expect(heap.contains(0 as any, (a) => a.value === 2)).toBe(false);
        expect(heap.check()).not.toBeDefined();
      });

      it('should remove any element regardless of heap position', function () {
        // Test removing elements at different positions
        const heap2 = new Heap<{ value: number }>((a, b) => b.value - a.value);
        heap2.add({ value: 1 });
        heap2.add({ value: 2 });
        heap2.add({ value: 3 });

        expect(heap2.remove(0 as any, (a) => a.value === 1)).toBe(true);
        expect(heap2.check()).not.toBeDefined();

        const heap3 = new Heap<{ value: number }>((a, b) => b.value - a.value);
        heap3.add({ value: 1 });
        heap3.add({ value: 2 });
        heap3.add({ value: 3 });

        expect(heap3.remove(0 as any, (a) => a.value === 3)).toBe(true);
        expect(heap3.check()).not.toBeDefined();
      });

      it('should return false when element is not found', function () {
        expect(heap.remove(0 as any, (a) => a.value === 99)).toBe(false);
        expect(heap.length).toBe(3);
      });
    });
  });
});

describe('Heap with options constructor', function () {
  describe('constructor', function () {
    it('should accept a comparator function (backward compatibility)', function () {
      const heap = new Heap<number>((a, b) => b - a);
      heap.push(1, 2, 3);
      expect(heap.peek()).toBe(3);
    });

    it('should accept an options object with compare only', function () {
      const heap = new Heap<number>({ compare: (a, b) => b - a });
      heap.push(1, 2, 3);
      expect(heap.peek()).toBe(3);
    });

    it('should accept an options object with compare and isEqual', function () {
      const isEqual = (a: { id: number }, b: { id: number }) => a.id === b.id;
      const heap = new Heap<{ id: number; name: string }>({
        compare: (a, b) => a.id - b.id,
        isEqual,
      });
      heap.push({ id: 1, name: 'a' }, { id: 2, name: 'b' }, { id: 3, name: 'c' });
      expect(heap.isEqual).toBe(isEqual);
    });

    it('should use default comparator when no options provided', function () {
      const heap = new Heap<number>();
      heap.push(3, 1, 2);
      expect(heap.peek()).toBe(1);
    });

    it('should use default isEqual when not provided in options', function () {
      const heap = new Heap<number>({ compare: (a, b) => a - b });
      expect(heap.isEqual).toBe(Heap.defaultIsEqual);
    });

    it('should use defaults when empty options object provided', function () {
      const heap = new Heap<number>({});
      heap.push(3, 1, 2);
      expect(heap.peek()).toBe(1);
      expect(heap.isEqual).toBe(Heap.defaultIsEqual);
    });
  });

  describe('with configured isEqual', function () {
    type Item = { id: number; name: string };
    let heap: Heap<Item>;
    const isEqual = (a: Item, b: Item) => a.id === b.id;

    beforeEach(function () {
      heap = new Heap<Item>({
        compare: (a, b) => a.id - b.id,
        isEqual,
      });
      heap.push({ id: 1, name: 'one' }, { id: 2, name: 'two' }, { id: 3, name: 'three' });
    });

    describe('#contains', function () {
      it('should use configured isEqual by default', function () {
        expect(heap.contains({ id: 2, name: 'different' })).toBe(true);
        expect(heap.contains({ id: 99, name: 'not found' })).toBe(false);
      });

      it('should allow override with method callback', function () {
        expect(heap.contains({ id: 2, name: 'two' }, (a, b) => a.name === b.name)).toBe(true);
        expect(heap.contains({ id: 2, name: 'wrong' }, (a, b) => a.name === b.name)).toBe(false);
      });
    });

    describe('#indexOf', function () {
      it('should use configured isEqual by default', function () {
        const idx = heap.indexOf({ id: 2, name: 'different' });
        expect(idx).not.toBe(-1);
        expect(heap.heapArray[idx].id).toBe(2);
      });

      it('should return -1 when not found', function () {
        expect(heap.indexOf({ id: 99, name: 'not found' })).toBe(-1);
      });
    });

    describe('#indexOfEvery', function () {
      it('should use configured isEqual by default', function () {
        heap.push({ id: 2, name: 'two-duplicate' });
        const indexes = heap.indexOfEvery({ id: 2, name: 'any' });
        expect(indexes.length).toBe(2);
        for (const idx of indexes) {
          expect(heap.heapArray[idx].id).toBe(2);
        }
      });
    });

    describe('#remove', function () {
      it('should use configured isEqual by default', function () {
        expect(heap.remove({ id: 2, name: 'different' })).toBe(true);
        expect(heap.length).toBe(2);
        expect(heap.contains({ id: 2, name: 'any' })).toBe(false);
        expect(heap.check()).not.toBeDefined();
      });

      it('should return false when not found', function () {
        expect(heap.remove({ id: 99, name: 'not found' })).toBe(false);
        expect(heap.length).toBe(3);
      });
    });

    describe('#clone', function () {
      it('should preserve isEqual configuration', function () {
        const cloned = heap.clone();
        expect(cloned.isEqual).toBe(isEqual);
        expect(cloned.contains({ id: 2, name: 'different' })).toBe(true);
      });
    });
  });
});

describe('addAll with large arrays', function () {
  it('should handle 500k elements without throwing', function () {
    const heap = new Heap<number>(Heap.minComparatorNumber);
    const big = new Array(500_000);
    for (let i = 0; i < big.length; i++) big[i] = Math.random();
    expect(() => heap.addAll(big)).not.toThrow();
    expect(heap.length).toBe(500_000);
    expect(heap.check()).toBeUndefined();
  });
});

describe('Heap.check() with falsy child values', function () {
  it.each(
    [
      [1, 0],
      [1, -0],
      [2, 0, 1],
      [2, 3, 0],
    ].map((values) => [values])
  )('detects a violation in %j', function (values) {
    const heap = new Heap<number>();
    heap.heapArray = values;
    expect(heap.check()).toBe(values[0]);
    expect(heap.heapArray).toEqual(values);
  });

  it('detects an empty string child', function () {
    const heap = new Heap<string>();
    heap.heapArray = ['a', ''];
    expect(heap.check()).toBe('a');
  });

  it('detects a false child', function () {
    const heap = new Heap<boolean>();
    heap.heapArray = [true, false];
    expect(heap.check()).toBe(true);
  });

  it('continues checking later parents', function () {
    const heap = new Heap<number>();
    heap.heapArray = [-1, 1, 2, 0];
    expect(heap.check()).toBe(1);
  });

  it('detects a falsy child with a custom comparator', function () {
    const heap = new Heap<number>((a, b) => Math.abs(a) - Math.abs(b));
    heap.heapArray = [-1, 0];
    expect(heap.check()).toBe(-1);
  });

  it.each([[], [0], [0, 1], [-1, 0, 0]].map((values) => [values]))(
    'accepts the valid heap %j',
    function (values) {
      const heap = new Heap<number>();
      heap.heapArray = values;
      expect(heap.check()).toBeUndefined();
    }
  );
});

describe('Linear search fixes (#669)', function () {
  it('remove with needle-ignoring callback finds the element (#669 repro)', function () {
    const heap = new Heap<{ value: number }>((a, b) => b.value - a.value);
    heap.add({ value: 1 });
    heap.add({ value: 2 });
    heap.add({ value: 3 });
    expect(heap.remove(0 as any, (a) => a.value === 2)).toBe(true);
    expect(heap.length).toBe(2);
    expect(heap.check()).toBeUndefined();
  });

  it('remove(null) on object heap does not throw (#669 repro)', function () {
    const heap = new Heap<{ value: number }>((a, b) => b.value - a.value);
    heap.add({ value: 1 });
    heap.add({ value: 2 });
    heap.add({ value: 3 });
    expect(heap.remove(null as any)).toBe(false);
    expect(heap.length).toBe(3);
  });

  it('contains with needle-ignoring callback finds the element', function () {
    const heap = new Heap<{ value: number }>((a, b) => b.value - a.value);
    heap.add({ value: 1 });
    heap.add({ value: 2 });
    heap.add({ value: 3 });
    expect(heap.contains(0 as any, (a) => a.value === 2)).toBe(true);
    expect(heap.contains(0 as any, (a) => a.value === 99)).toBe(false);
  });

  it('indexOf with needle-ignoring callback finds the element', function () {
    const heap = new Heap<{ value: number }>((a, b) => b.value - a.value);
    heap.add({ value: 1 });
    heap.add({ value: 2 });
    heap.add({ value: 3 });
    const idx = heap.indexOf(0 as any, (a) => a.value === 2);
    expect(idx).not.toBe(-1);
    expect(heap.heapArray[idx].value).toBe(2);
  });

  it('configured isEqual finds elements without callback override', function () {
    const heap = new Heap<{ id: number }>({
      compare: (a, b) => a.id - b.id,
      isEqual: (a, b) => a.id === b.id,
    });
    heap.push({ id: 1 }, { id: 2 }, { id: 3 }, { id: 4 });
    expect(heap.contains({ id: 4 })).toBe(true);
    expect(heap.contains({ id: 99 })).toBe(false);
  });

  it('addAll handles 500k elements without throwing', function () {
    const heap = new Heap<number>(Heap.minComparatorNumber);
    const big = new Array(500_000);
    for (let i = 0; i < big.length; i++) big[i] = Math.random();
    expect(() => heap.addAll(big)).not.toThrow();
    expect(heap.length).toBe(500_000);
    expect(heap.check()).toBeUndefined();
  });
});

describe('Hybrid _applyLimit', function () {
  it('eviction path: replaces worst leaf (not last) and re-sorts', function () {
    const heap = new Heap<number>(Heap.minComparatorNumber);
    heap.heapArray = [1, 3, 2, 7, 5, 4, 6];
    heap.limit = 6;
    expect(heap.length).toBe(6);
    expect(heap.check()).toBeUndefined();
    expect(heap.toArray()).not.toContain(7);
  });

  it('pop-trim path: rebuilds heap when rm is large relative to limit', function () {
    const heap = new Heap<number>(Heap.minComparatorNumber);
    for (let i = 0; i < 1000; i++) heap.push(i);
    heap.limit = 3;
    expect(heap.length).toBe(3);
    expect(heap.check()).toBeUndefined();
    expect(heap.toArray().sort((a, b) => a - b)).toEqual([0, 1, 2]);
  });

  it('seeded best-N fuzz: limit always keeps the N best', function () {
    let seed = 42;
    function lcg() {
      seed = (seed * 1664525 + 1013904223) & 0x7fffffff;
      return seed;
    }
    for (let trial = 0; trial < 20; trial++) {
      const n = 5 + (lcg() % 20);
      const limit = 2 + (lcg() % (n - 1));
      const heap = new Heap<number>(Heap.minComparatorNumber);
      heap.limit = limit;
      const all: number[] = [];
      for (let i = 0; i < n; i++) {
        const v = lcg() % 10000;
        all.push(v);
        heap.add(v);
      }
      all.sort((a, b) => a - b);
      const expected = all.slice(0, limit);
      const got = heap.toArray().sort((a, b) => a - b);
      expect(got).toEqual(expected);
      expect(heap.check()).toBeUndefined();
    }
  });
});

describe('top(n) dispatch', function () {
  const SIZE = 200;
  const permuted = Array.from({ length: SIZE }, (_, i) => (i * 7919) % SIZE);
  const sorted = permuted.slice().sort((a, b) => a - b);

  function makeHeap() {
    const heap = new Heap<number>(Heap.minComparatorNumber);
    heap.init(permuted.slice());
    return heap;
  }

  it.each([1, 5, 10, 25, 50, 100, 199])(
    'top(%i) returns correct elements with top(n)[0] === peek()',
    function (n) {
      const heap = makeHeap();
      const result = heap.top(n);
      expect(result.length).toBe(n);
      expect(result[0]).toBe(heap.peek());
      expect(result.slice().sort((a, b) => a - b)).toEqual(sorted.slice(0, n));
    }
  );
});

describe('bottom(n)', function () {
  it.each([200, 20000])('returns the least valuable elements of a heap of %i', function (size) {
    const permuted = Array.from({ length: size }, (_, i) => (i * 7919) % size);
    const heap = new Heap<number>(Heap.minComparatorNumber);
    heap.init(permuted);
    for (const n of [1, 10, size / 10, size - 1]) {
      const result = heap.bottom(n);
      expect(result.slice().sort((a, b) => a - b)).toEqual(
        permuted
          .slice()
          .sort((a, b) => a - b)
          .slice(-n)
      );
    }
  });
});

describe('Heap#addAll() with the array passed to heapify', function () {
  it.each(aliasCases)('duplicates the original values in a $name', function ({ compare, limit }) {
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

  it('does not add anything for an empty aliased array', function () {
    const values: number[] = [];
    const heap = Heap.heapify(values);
    expect(heap.addAll(values)).toBe(true);
    expect(values).toEqual([]);
  });
});
