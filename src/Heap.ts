export * from './HeapAsync';

export type Comparator<T> = (a: T, b: T) => number;
export type IsEqual<T> = (e: T, o: T) => boolean;

/**
 * Heap configuration options.
 */
export interface HeapOptions<T> {
  /**
   * Comparison function for heap ordering.
   * @default Heap.minComparator
   */
  compare?: Comparator<T>;
  /**
   * Default equality function for indexOf, contains, and remove.
   * When provided, these methods use heap-optimized search.
   * @default Heap.defaultIsEqual
   */
  isEqual?: IsEqual<T>;
}

export const toInt = (n: number): number => ~~n;

/**
 * Heap
 * @type {Class}
 */
export class Heap<T> implements Iterable<T> {
  heapArray: Array<T> = [];
  _limit = 0;
  isEqual: IsEqual<T> = Heap.defaultIsEqual;
  compare: Comparator<T>;

  /**
   * Alias of {@link add}
   * @see add
   */
  offer = this.add;

  /**
   * Alias of {@link peek}
   * @see peek
   */
  element = this.peek;

  /**
   * Alias of {@link pop}
   * @see pop
   */
  poll = this.pop;

  /**
   * Alias of {@link clear}
   * @see clear
   */
  removeAll = this.clear;

  /**
   * Heap instance constructor.
   * @param  {Function | HeapOptions} compareOrOptions Optional comparison function or options object
   */
  constructor(compareOrOptions?: Comparator<T> | HeapOptions<T>) {
    if (typeof compareOrOptions === 'function') {
      this.compare = compareOrOptions;
    } else if (compareOrOptions) {
      this.compare = compareOrOptions.compare ?? Heap.minComparator;
      this.isEqual = compareOrOptions.isEqual ?? Heap.defaultIsEqual;
    } else {
      this.compare = Heap.minComparator;
    }
  }

  /*
            Static methods
   */

  /**
   * Gets children indices for given index.
   * @param  {Number} idx     Parent index
   * @return {Array(Number)}  Array of children indices
   */
  static getChildrenIndexOf(idx: number): Array<number> {
    return [idx * 2 + 1, idx * 2 + 2];
  }

  /**
   * Gets parent index for given index.
   * @param  {Number} idx  Children index
   * @return {Number | undefined}      Parent index, -1 if idx is 0
   */
  static getParentIndexOf(idx: number): number {
    if (idx <= 0) {
      return -1;
    }
    return (idx - 1) >> 1;
  }

  /**
   * Gets sibling index for given index.
   * @param  {Number} idx  Children index
   * @return {Number | undefined}      Sibling index, -1 if idx is 0
   */
  static getSiblingIndexOf(idx: number): number {
    if (idx <= 0) {
      return -1;
    }
    const whichChildren = idx % 2 ? 1 : -1;
    return idx + whichChildren;
  }

  /**
   * Min heap comparison function, default.
   * @param  {any} a     First element
   * @param  {any} b     Second element
   * @return {Number}    0 if they're equal, positive if `a` goes up, negative if `b` goes up
   */
  static minComparator<N>(a: N, b: N): number {
    if (a > b) {
      return 1;
    } else if (a < b) {
      return -1;
    } else {
      return 0;
    }
  }

  /**
   * Max heap comparison function.
   * @param  {any} a     First element
   * @param  {any} b     Second element
   * @return {Number}    0 if they're equal, positive if `a` goes up, negative if `b` goes up
   */
  static maxComparator<N>(a: N, b: N): number {
    if (b > a) {
      return 1;
    } else if (b < a) {
      return -1;
    } else {
      return 0;
    }
  }

  /**
   * Min number heap comparison function, default.
   * @param  {Number} a     First element
   * @param  {Number} b     Second element
   * @return {Number}    0 if they're equal, positive if `a` goes up, negative if `b` goes up
   */
  static minComparatorNumber(a: number, b: number): number {
    return a - b;
  }

  /**
   * Max number heap comparison function.
   * @param  {Number} a     First element
   * @param  {Number} b     Second element
   * @return {Number}    0 if they're equal, positive if `a` goes up, negative if `b` goes up
   */
  static maxComparatorNumber(a: number, b: number): number {
    return b - a;
  }

  /**
   * Default equality function.
   * @param  {any} a    First element
   * @param  {any} b    Second element
   * @return {Boolean}  True if equal, false otherwise
   */
  static defaultIsEqual<N>(a: N, b: N): boolean {
    return a === b;
  }

  /**
   * Prints a heap.
   * @param  {Heap} heap Heap to be printed
   * @returns {String}
   */
  static print<N>(heap: Heap<N>): string {
    function deep(i: number) {
      const pi = Heap.getParentIndexOf(i);
      return Math.floor(Math.log2(pi + 1));
    }

    function repeat(str: string, times: number) {
      let out = '';
      for (; times > 0; --times) {
        out += str;
      }
      return out;
    }

    let node = 0;
    const lines: Array<Array<string>> = [];
    const maxLines = deep(heap.length - 1) + 2;
    let maxLength = 0;

    while (node < heap.length) {
      let i = deep(node) + 1;
      if (node === 0) {
        i = 0;
      }
      // Text representation
      const nodeText = String(heap.get(node));
      if (nodeText.length > maxLength) {
        maxLength = nodeText.length;
      }
      // Add to line
      lines[i] = lines[i] || [];
      lines[i].push(nodeText);
      node += 1;
    }

    return lines
      .map((line, i) => {
        const times = Math.pow(2, maxLines - i) - 1;
        return (
          repeat(' ', Math.floor(times / 2) * maxLength) +
          line
            .map((el) => {
              // centered
              const half = (maxLength - el.length) / 2;
              return repeat(' ', Math.ceil(half)) + el + repeat(' ', Math.floor(half));
            })
            .join(repeat(' ', times * maxLength))
        );
      })
      .join('\n');
  }

  /*
            Python style
   */
  /**
   * Converts an array into an array-heap, in place
   * @param  {Array}    arr      Array to be modified
   * @param  {Function} compare  Optional compare function
   * @return {Heap}              For convenience, it returns a Heap instance
   */
  static heapify<N>(arr: Array<N>, compare?: Comparator<N>): Heap<N> {
    const heap = new Heap(compare);
    heap.heapArray = arr;
    heap.init();
    return heap;
  }
  /**
   * Extract the peek of an array-heap
   * @param  {Array}    heapArr  Array to be modified, should be a heap
   * @param  {Function} compare  Optional compare function
   * @return {any}               Returns the extracted peek
   */
  static heappop<N>(heapArr: Array<N>, compare?: Comparator<N>): N | undefined {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    return heap.pop();
  }
  /**
   * Pushes a item into an array-heap
   * @param  {Array}    heapArr  Array to be modified, should be a heap
   * @param  {any}      item     Item to push
   * @param  {Function} compare  Optional compare function
   */
  static heappush<N>(heapArr: Array<N>, item: N, compare?: Comparator<N>): void {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    heap.push(item);
  }
  /**
   * Push followed by pop, faster
   * @param  {Array}    heapArr  Array to be modified, should be a heap
   * @param  {any}      item     Item to push
   * @param  {Function} compare  Optional compare function
   * @return {any}               Returns the extracted peek
   */
  static heappushpop<N>(heapArr: Array<N>, item: N, compare?: Comparator<N>): N {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    return heap.pushpop(item);
  }
  /**
   * Replace peek with item
   * @param  {Array}    heapArr  Array to be modified, should be a heap
   * @param  {any}      item     Item as replacement
   * @param  {Function} compare  Optional compare function
   * @return {any}               Returns the extracted peek
   */
  static heapreplace<N>(heapArr: Array<N>, item: N, compare?: Comparator<N>): N {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    return heap.replace(item);
  }

  /**
   * Return the `n` most valuable elements of a heap-like Array
   * @param  {Array}    heapArr  Array, should be an array-heap
   * @param  {number}   n        Max number of elements
   * @param  {Function} compare  Optional compare function
   * @return {any}               Elements
   */
  static heaptop<N>(heapArr: Array<N>, n = 1, compare?: Comparator<N>): Array<N> {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    return heap.top(n);
  }

  /**
   * Return the `n` least valuable elements of a heap-like Array
   * @param  {Array}    heapArr  Array, should be an array-heap
   * @param  {number}   n        Max number of elements
   * @param  {Function} compare  Optional compare function
   * @return {any}               Elements
   */
  static heapbottom<N>(heapArr: Array<N>, n = 1, compare?: Comparator<N>): Array<N> {
    const heap = new Heap(compare);
    heap.heapArray = heapArr;
    return heap.bottom(n);
  }

  /**
   * Return the `n` most valuable elements of an iterable
   * @param  {number}   n        Max number of elements
   * @param  {Iterable} Iterable Iterable list of elements
   * @param  {Function} compare  Optional compare function
   * @return {any}               Elements
   */
  static nlargest<N>(n: number, iterable: Iterable<N>, compare?: Comparator<N>): Array<N> {
    const heap = new Heap(compare);
    heap.heapArray = [...iterable];
    heap.init();
    return heap.top(n);
  }

  /**
   * Return the `n` least valuable elements of an iterable
   * @param  {number}   n        Max number of elements
   * @param  {Iterable} Iterable Iterable list of elements
   * @param  {Function} compare  Optional compare function
   * @return {any}               Elements
   */
  static nsmallest<N>(n: number, iterable: Iterable<N>, compare?: Comparator<N>): Array<N> {
    const heap = new Heap(compare);
    heap.heapArray = [...iterable];
    heap.init();
    return heap.bottom(n);
  }

  /*
            Instance methods
   */

  /**
   * Adds an element to the heap. Aliases: {@link offer}.
   * Same as: {@link push}(element).
   * @param {any} element Element to be added
   * @return {Boolean} true if added, false if limit exceeded and element not good enough
   */
  add(element: T): boolean {
    if (this._limit > 0 && this.heapArray.length >= this._limit) {
      const worstIdx = this._worstIndex();
      if (this.compare(element, this.heapArray[worstIdx]) >= 0) {
        return false; // New element is not better than worst keeper
      }
      // Replace worst with new element
      this.heapArray[worstIdx] = element;
      this._sortNodeUp(worstIdx);
      return true;
    }
    this._sortNodeUp(this.heapArray.push(element) - 1);
    return true;
  }

  /**
   * Adds an array of elements to the heap.
   * Similar as: {@link push}(element, element, ...).
   * Passing the heap's own array (e.g. the one given to heapify) adds a copy of every element.
   * @param {Array} elements Elements to be added
   * @return {Boolean} true
   */
  addAll(elements: Array<T>): boolean {
    const start = this.length;
    const length = elements.length;
    for (let j = 0; j < length; j++) {
      this.heapArray.push(elements[j]);
    }
    for (let i = start; i < this.heapArray.length; i++) {
      this._sortNodeUp(i);
    }
    this._applyLimit();
    return true;
  }

  /**
   * Return the bottom (lowest value) N elements of the heap.
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}     Array of length <= N.
   */
  bottom(n = 1): Array<T> {
    if (this.heapArray.length === 0 || n <= 0) {
      // Nothing to do
      return [];
    } else if (this.heapArray.length === 1) {
      // Just the peek
      return [this.heapArray[0]];
    } else if (n >= this.heapArray.length) {
      // The whole heap
      return [...this.heapArray];
    } else {
      // Some elements
      return this._bottomN_push(~~n);
    }
  }

  /**
   * Check if the heap is sorted, useful for testing purposes.
   * @return {Undefined | Element}  Returns an element if something wrong is found, otherwise it's undefined
   */
  check(): T | undefined {
    return this.heapArray.find((el: T, j: number) =>
      this.getChildrenOf(j).some((ch) => this.compare(el, ch) > 0)
    );
  }

  /**
   * Remove all of the elements from this heap.
   */
  clear(): void {
    this.heapArray = [];
  }

  /**
   * Clone this heap
   * @return {Heap}
   */
  clone(): Heap<T> {
    const cloned = new Heap<T>(this.comparator());
    cloned.heapArray = this.toArray();
    cloned._limit = this._limit;
    cloned.isEqual = this.isEqual;
    return cloned;
  }

  /**
   * Returns the comparison function.
   * @return {Function}
   */
  comparator(): Comparator<T> {
    return this.compare;
  }

  /**
   * Returns true if this queue contains the specified element.
   * @param  {any}      o   Element to be found
   * @param  {Function} callbackFn  Optional comparison function, receives (element, needle)
   * @return {Boolean}
   */
  contains(o: T, callbackFn?: IsEqual<T>): boolean {
    return this.indexOf(o, callbackFn) !== -1;
  }

  /**
   * Initialize a heap, sorting nodes
   * @param  {Array} array Optional initial state array
   */
  init(array?: Array<T>): void {
    if (array) {
      this.heapArray = [...array];
    }
    for (let i = Heap.getParentIndexOf(this.length - 1); i >= 0; --i) {
      this._sortNodeDown(i);
    }
    this._applyLimit();
  }

  /**
   * Test if the heap has no elements.
   * @return {Boolean} True if no elements on the heap
   */
  isEmpty(): boolean {
    return this.length === 0;
  }

  /**
   * Get the index of the first occurrence of the element in the heap.
   * @param  {any}      element    Element to be found
   * @param  {Function} callbackFn Optional comparison function, receives (element, needle). Note: Custom callbacks trigger O(n) full scan vs O(log n) average for default equality.
   * @return {Number}              Index or -1 if not found
   */
  indexOf(element: T, callbackFn?: IsEqual<T>): number {
    const arr = this.heapArray;
    const len = arr.length;
    if (len === 0) {
      return -1;
    }
    const isEqual = callbackFn ?? this.isEqual;
    if (isEqual === Heap.defaultIsEqual) {
      return arr.indexOf(element);
    }
    for (let i = 0; i < len; i++) {
      if (isEqual(arr[i], element)) {
        return i;
      }
    }
    return -1;
  }

  /**
   * Get the indexes of every occurrence of the element in the heap.
   * @param  {any}      element    Element to be found
   * @param  {Function} callbackFn Optional comparison function, receives (element, needle)
   * @return {Array}               Array of indexes or empty array if not found
   */
  indexOfEvery(element: T, callbackFn?: IsEqual<T>): number[] {
    const arr = this.heapArray;
    const len = arr.length;
    if (len === 0) {
      return [];
    }
    const isEqual = callbackFn ?? this.isEqual;
    const result: number[] = [];
    if (isEqual === Heap.defaultIsEqual) {
      for (let i = 0; i < len; i++) {
        if (arr[i] === element) {
          result.push(i);
        }
      }
    } else {
      for (let i = 0; i < len; i++) {
        if (isEqual(arr[i], element)) {
          result.push(i);
        }
      }
    }
    return result;
  }

  /**
   * Get the leafs of the tree (no children nodes).
   * See also: {@link getChildrenOf} and {@link bottom}.
   * @return {Array}
   * @see getChildrenOf
   * @see bottom
   */
  leafs(): Array<T> {
    if (this.heapArray.length === 0) {
      return [];
    }
    const pi = Heap.getParentIndexOf(this.heapArray.length - 1);
    return this.heapArray.slice(pi + 1);
  }

  /**
   * Length of the heap. Aliases: {@link size}.
   * @return {Number}
   * @see size
   */
  get length(): number {
    return this.heapArray.length;
  }

  /**
   * Get length limit of the heap.
   * Use {@link setLimit} or {@link limit} to set the limit.
   * @return {Number}
   * @see setLimit
   */
  get limit(): number {
    return this._limit;
  }

  /**
   * Set length limit of the heap. Same as using {@link setLimit}.
   * @description If the heap is longer than the limit, the needed amount of leafs are removed.
   * @param {Number} _l Limit, defaults to 0 (no limit). Negative, Infinity, or NaN values set the limit to 0.
   * @see setLimit
   */
  set limit(_l: number) {
    if (_l <= 0 || !isFinite(_l)) {
      // NaN, negative, and Infinity are treated as 0
      this._limit = 0;
    } else {
      // truncating a floating-point number to an integer
      this._limit = Math.floor(_l);
    }
    this._applyLimit();
  }

  /**
   * Set length limit of the heap.
   * Same as assigning to {@link limit} but returns NaN if the value was invalid.
   * @param {Number} _l Limit. Negative, Infinity, or NaN values set the limit to 0.
   * @return {Number} The limit or NaN if the value was negative, or NaN.
   * @see limit
   */
  setLimit(_l: number): number {
    this.limit = _l;
    if (_l < 0 || isNaN(_l)) {
      return NaN;
    } else {
      return this._limit;
    }
  }

  /**
   * Top node. Aliases: {@link element}.
   * Same as: {@link top}(1)[0].
   * @return {any} Top node
   * @see top
   */
  peek(): T | undefined {
    return this.heapArray[0];
  }

  /**
   * Extract the top node (root). Aliases: {@link poll}.
   * @return {any} Extracted top node, undefined if empty
   */
  pop(): T | undefined {
    const last = this.heapArray.pop();
    if (this.length > 0 && last !== undefined) {
      return this.replace(last);
    }
    return last;
  }

  /**
   * Pushes element(s) to the heap.
   * See also: {@link add} and {@link addAll}.
   * @param  {...any} elements Elements to insert
   * @return {Boolean} True if elements are present
   */
  push(...elements: Array<T>): boolean {
    if (elements.length < 1) {
      return false;
    } else if (elements.length === 1) {
      return this.add(elements[0]);
    } else {
      return this.addAll(elements);
    }
  }

  /**
   * Same as push & pop in sequence, but faster
   * @param  {any} element Element to insert
   * @return {any}  Extracted top node
   */
  pushpop(element: T): T {
    if (this.heapArray.length > 0 && this.compare(this.heapArray[0], element) < 0) {
      [element, this.heapArray[0]] = [this.heapArray[0], element];
      this._sortNodeDown(0);
    }
    return element;
  }

  /**
   * Remove the first occurrence of an element from the heap.
   * @param  {any}   o      Element to be found
   * @param  {Function} callbackFn  Optional equality function, receives (element, needle)
   * @return {Boolean}      True if the heap was modified
   */
  remove(o?: T, callbackFn?: IsEqual<T>): boolean {
    if (!this.heapArray.length) return false;
    if (o === undefined) {
      this.pop();
      return true;
    }
    const idx = this.indexOf(o, callbackFn);
    if (idx === -1) {
      return false;
    }
    this._removeAt(idx);
    return true;
  }

  /**
   * Pop the current peek value, and add the new item.
   * @param  {any} element  Element to replace peek
   * @return {any}         Old peek
   */
  replace(element: T): T {
    const peek = this.heapArray[0];
    this.heapArray[0] = element;
    this._sortNodeDown(0);
    return peek;
  }

  /**
   * Size of the heap
   * @return {Number}
   */
  size(): number {
    return this.length;
  }

  /**
   * Return the top (highest value) N elements of the heap.
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}    Array of length <= N.
   */
  top(n = 1): Array<T> {
    if (this.heapArray.length === 0 || n <= 0) {
      // Nothing to do
      return [];
    } else if (this.heapArray.length === 1 || n === 1) {
      // Just the peek
      return [this.heapArray[0]];
    } else if (n >= this.heapArray.length) {
      // The whole peek
      return [...this.heapArray];
    } else {
      // Some elements
      return this._topN_fill(~~n);
    }
  }

  /**
   * Clone the heap's internal array
   * @return {Array}
   */
  toArray(): Array<T> {
    return [...this.heapArray];
  }

  /**
   * String output, call to Array.prototype.toString()
   * @return {String}
   */
  toString(): string {
    return this.heapArray.toString();
  }

  /**
   * Get the element at the given index.
   * @param  {Number} i Index to get
   * @return {any}       Element at that index
   */
  get(i: number): T {
    return this.heapArray[i];
  }

  /**
   * Get the elements of these node's children
   * @param  {Number} idx Node index
   * @return {Array(any)}  Children elements
   */
  getChildrenOf(idx: number): Array<T> {
    return Heap.getChildrenIndexOf(idx)
      .map((i) => this.heapArray[i])
      .filter((e) => e !== undefined);
  }

  /**
   * Get the element of this node's parent
   * @param  {Number} idx Node index
   * @return {any}     Parent element
   */
  getParentOf(idx: number): T | undefined {
    const pi = Heap.getParentIndexOf(idx);
    return this.heapArray[pi];
  }

  /**
   * Iterator interface. Iterates in order of priority without consuming the heap.
   * Same as {@link sortedIterator}. Use {@link drain} to consume it.
   */
  [Symbol.iterator](): Iterator<T> {
    return this.sortedIterator();
  }

  /**
   * Iterates over the heap in order of priority consuming it, the same as calling `pop()` in a loop.
   * Elements pushed while draining are also yielded in order.
   */
  *drain(): Generator<T, void, undefined> {
    while (this.length) {
      yield this.pop() as T;
    }
  }

  /**
   * Returns an iterator. To comply with Java interface.
   */
  iterator(): Iterable<T> {
    return this.toArray();
  }

  /**
   * Iterates over the heap in order of priority without consuming or modifying it.
   * Lazy: the first k elements cost O(k log k), regardless of the heap size.
   * Throws if the heap length changes while iterating; use {@link drain} to push while consuming.
   */
  *sortedIterator(): Generator<T, void, undefined> {
    const arr = this.heapArray;
    const { length } = arr;
    if (length === 0) return;
    const compare = this.compare;
    // Min-heap of indices into arr, holding the frontier of unvisited nodes
    const frontier: number[] = [0];
    for (;;) {
      const idx = frontier[0];
      yield arr[idx];
      if (this.heapArray !== arr || arr.length !== length) {
        throw new Error('Heap modified during iteration, use drain() to consume it');
      }
      const left = 2 * idx + 1;
      // Replace the root with its left child (or the last frontier node) and sift it down
      if (left < length) {
        frontier[0] = left;
      } else {
        const last = frontier.pop() as number;
        if (!frontier.length) break;
        frontier[0] = last;
      }
      const size = frontier.length;
      let i = 0;
      const node = frontier[0];
      const value = arr[node];
      let c = 1;
      while (c < size) {
        if (c + 1 < size && compare(arr[frontier[c + 1]], arr[frontier[c]]) < 0) c++;
        if (compare(arr[frontier[c]], value) >= 0) break;
        frontier[i] = frontier[c];
        i = c;
        c = 2 * i + 1;
      }
      frontier[i] = node;
      // Push the right child and sift it up
      const right = left + 1;
      if (right < length) {
        let j = frontier.length;
        const rightValue = arr[right];
        while (j > 0) {
          const p = (j - 1) >> 1;
          if (compare(rightValue, arr[frontier[p]]) >= 0) break;
          frontier[j] = frontier[p];
          j = p;
        }
        frontier[j] = right;
      }
    }
  }

  /**
   * Remove the element at the given index, re-establishing the heap property.
   * @param  {Number} idx Index of the element to remove
   */
  _removeAt(idx: number): void {
    if (idx === 0) {
      this.pop();
    } else if (idx === this.heapArray.length - 1) {
      this.heapArray.pop();
    } else {
      this.heapArray[idx] = this.heapArray.pop() as T;
      this._sortNodeUp(idx);
      this._sortNodeDown(idx);
    }
  }

  /**
   * Limit heap size if needed, keeping the best N elements.
   * Evicts the worst leaves when few are removed, otherwise pops the best N.
   */
  _applyLimit(): void {
    const n = this._limit;
    if (n <= 0 || n >= this.heapArray.length) return;
    const len = this.heapArray.length;
    const rm = len - n;
    const evictCost = rm * (len >> 1);
    const popCost = n * Math.ceil(Math.log2(len + 1));
    if (evictCost <= popCost) {
      for (let j = 0; j < rm; j++) {
        const w = this._worstIndex();
        // Swap with last and pop (standard heap removal for non-root)
        if (w === this.heapArray.length - 1) {
          this.heapArray.pop();
        } else {
          this.heapArray[w] = this.heapArray.pop() as T;
          this._sortNodeUp(w);
        }
      }
    } else {
      const kept = new Array<T>(n);
      for (let i = 0; i < n; i++) kept[i] = this.pop() as T;
      this.heapArray = kept;
    }
  }

  /**
   * Return the bottom (lowest value) N elements of the heap, without corner cases, unsorted
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}     Array of length <= N.
   */
  _bottomN_push(n: number): Array<T> {
    // Use an inverted heap
    const bottomHeap = new Heap(this.compare);
    bottomHeap.heapArray = this.heapArray.slice(-n);
    bottomHeap.init();
    const startAt = this.heapArray.length - 1 - n;
    const parentStartAt = Heap.getParentIndexOf(startAt);
    const indices: number[] = [];
    for (let i = startAt; i > parentStartAt; --i) {
      indices.push(i);
    }
    const arr = this.heapArray;
    for (let q = 0; q < indices.length; q++) {
      const i = indices[q];
      if (this.compare(arr[i], bottomHeap.peek() as T) > 0) {
        bottomHeap.replace(arr[i]);
        if (i % 2) {
          indices.push(Heap.getParentIndexOf(i));
        }
      }
    }
    return bottomHeap.toArray();
  }

  /**
   * Returns the inverse to the comparison function.
   * @return {Function}
   */
  _invertedCompare = (a: T, b: T): number => {
    return -1 * this.compare(a, b);
  };

  /**
   * Move a node to a new index, switching places
   * @param  {Number} j First node index
   * @param  {Number} k Another node index
   */
  _moveNode(j: number, k: number): void {
    const temp = this.heapArray[j];
    this.heapArray[j] = this.heapArray[k];
    this.heapArray[k] = temp;
  }

  /**
   * Move a node down the tree (to the leaves) to find a place where the heap is sorted.
   * @param  {Number} i Index of the node
   */
  _sortNodeDown(i: number): void {
    const { length } = this.heapArray;
    const originalIndex = i;
    const value = this.heapArray[i];
    let left = 2 * i + 1;
    while (left < length) {
      const right = left + 1;
      const best =
        right >= length || this.compare(this.heapArray[left], this.heapArray[right]) < 0 ? left : right;
      if (this.compare(this.heapArray[best], value) < 0) {
        this.heapArray[i] = this.heapArray[best];
        i = best;
        left = 2 * i + 1;
      } else break;
    }
    if (i !== originalIndex) {
      this.heapArray[i] = value;
    }
  }

  /**
   * Move a node up the tree (to the root) to find a place where the heap is sorted.
   * @param  {Number} i Index of the node
   */
  _sortNodeUp(i: number): void {
    const value = this.heapArray[i];
    const originalIndex = i;
    while (i > 0) {
      const pi = Heap.getParentIndexOf(i);
      if (this.compare(value, this.heapArray[pi]) < 0) {
        this.heapArray[i] = this.heapArray[pi];
        i = pi;
      } else break;
    }
    if (i !== originalIndex) {
      this.heapArray[i] = value;
    }
  }

  /**
   * Return the top (highest value) N elements of the heap, without corner cases, unsorted
   * Implementation: push.
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}     Array of length <= N.
   */
  _topN_push(n: number): Array<T> {
    // Use an inverted heap
    const topHeap = new Heap(this._invertedCompare);
    const indices: number[] = [0];
    const arr = this.heapArray;
    for (let q = 0; q < indices.length; q++) {
      const i = indices[q];
      if (i < arr.length) {
        if (topHeap.length < n) {
          topHeap.push(arr[i]);
          indices.push(...Heap.getChildrenIndexOf(i));
        } else if (this.compare(arr[i], topHeap.peek() as T) < 0) {
          topHeap.replace(arr[i]);
          indices.push(...Heap.getChildrenIndexOf(i));
        }
      }
    }
    const result = topHeap.toArray();
    const peekVal = arr[0];
    const idx = result.indexOf(peekVal);
    if (idx > 0) {
      result[idx] = result[0];
      result[0] = peekVal;
    }
    return result;
  }

  /**
   * Return the top (highest value) N elements of the heap, without corner cases, unsorted
   * Implementation: init + push.
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}     Array of length <= N.
   */
  _topN_fill(n: number): Array<T> {
    // Use an inverted heap
    const { heapArray } = this;
    const topHeap = new Heap(this._invertedCompare);
    topHeap.heapArray = heapArray.slice(0, n);
    topHeap.init();
    const branch = Heap.getParentIndexOf(n - 1) + 1;
    const indices: number[] = [];
    for (let i = branch; i < n; ++i) {
      indices.push(...Heap.getChildrenIndexOf(i).filter((l) => l < heapArray.length));
    }
    if ((n - 1) % 2) {
      indices.push(n);
    }
    for (let q = 0; q < indices.length; q++) {
      const i = indices[q];
      if (i < heapArray.length) {
        if (this.compare(heapArray[i], topHeap.peek() as T) < 0) {
          topHeap.replace(heapArray[i]);
          indices.push(...Heap.getChildrenIndexOf(i));
        }
      }
    }
    const result = topHeap.toArray();
    const peekVal = heapArray[0];
    const idx = result.indexOf(peekVal);
    if (idx > 0) {
      result[idx] = result[0];
      result[0] = peekVal;
    }
    return result;
  }

  /**
   * Return the top (highest value) N elements of the heap, without corner cases, unsorted
   * Implementation: heap.
   *
   * @param  {Number} n  Number of elements.
   * @return {Array}     Array of length <= N.
   */
  _topN_heap(n: number): Array<T> {
    const topHeap = this.clone();
    const result: Array<T> = [];
    for (let i = 0; i < n; ++i) {
      result.push(topHeap.pop() as T);
    }
    return result;
  }

  /**
   * Return index of the top element
   * @param list
   */
  _topIdxOf(list: Array<T>): number {
    if (!list.length) {
      return -1;
    }
    let idx = 0;
    let top = list[idx];
    for (let i = 1; i < list.length; ++i) {
      const comp = this.compare(list[i], top);
      if (comp < 0) {
        idx = i;
        top = list[i];
      }
    }
    return idx;
  }

  /**
   * Return the top element
   * @param list
   */
  _topOf(...list: Array<T>): T | undefined {
    const heap = new Heap(this.compare);
    heap.init(list);
    return heap.peek();
  }

  /**
   * Find index of the worst element (for eviction when at limit).
   * Worst is always among leaves (second half of array).
   * @return {number} Index of worst element, -1 if empty
   */
  _worstIndex(): number {
    const arr = this.heapArray;
    const len = arr.length;
    if (len === 0) return -1;
    const start = len >> 1; // First leaf
    let worstIdx = start;
    if (start === len - 1) return worstIdx; // Single leaf
    let worst = arr[start];
    for (let i = start + 1; i < len; i++) {
      const el = arr[i];
      if (this.compare(el, worst) > 0) {
        worstIdx = i;
        worst = el;
      }
    }
    return worstIdx;
  }
}

export default Heap;
