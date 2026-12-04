import type { JavaTopicGroup, ProblemItem, StageInfo } from '../types/tracker';

function lcJava(
  id: string,
  title: string,
  slug: string,
  difficulty: 'Easy' | 'Medium' | 'Hard',
  topicId: string
): ProblemItem {
  return {
    id,
    title,
    difficulty,
    xp: 30,
    leetcodeUrl: `https://leetcode.com/problems/${slug}/`,
    topicId,
    kind: 'leetcode-java',
  };
}

export const STAGES: StageInfo[] = [
  {
    stage: 1,
    title: 'Stage 1: Foundations',
    subtitle: 'Java Basics + Arrays & Hashing + Two Pointers + Sliding Window',
  },
  {
    stage: 2,
    title: 'Stage 2: OOP & Linear DS',
    subtitle: 'OOP + Stack + Binary Search + Linked List',
  },
  {
    stage: 3,
    title: 'Stage 3: Collections & Trees',
    subtitle: 'Collections & Streams + HashMap + Structures + Trees + Heap + Tries',
  },
  {
    stage: 4,
    title: 'Stage 4: Recursion & Graphs',
    subtitle: 'Recursion + Complexity + Sorting + Searching + Backtracking + Graphs',
  },
  {
    stage: 5,
    title: 'Stage 5: DP, Greedy & Interviews',
    subtitle: '1-D/2-D DP + Greedy + Intervals + Math & Bits + Exceptions & Threads',
  },
];

export const JAVA_TOPICS: JavaTopicGroup[] = [
  {
    id: 'java-setup',
    name: 'Setup',
    subtitle: 'JDK, First Code, How Java Works, JDK/JRE/JVM, User Input',
    stage: 1,
    videoNumbers: [1, 2, 3, 4, 10, 25, 85],
    extraQuestions: [
      lcJava('lc-java-2235', 'Add Two Integers', 'add-two-integers', 'Easy', 'java-setup'),
    ],
  },
  {
    id: 'java-variables',
    name: 'Variables',
    subtitle: 'Variables, Data Types, Literals, Type Conversion',
    stage: 1,
    videoNumbers: [5, 6, 7, 8],
    extraQuestions: [
      lcJava('lc-java-2469', 'Convert the Temperature', 'convert-the-temperature', 'Easy', 'java-variables'),
    ],
  },
  {
    id: 'java-operators',
    name: 'Operators',
    subtitle: 'Arithmetic, Relational, Logical Operators',
    stage: 1,
    videoNumbers: [9, 11, 12],
    extraQuestions: [
      lcJava('lc-java-1281', 'Subtract the Product and Sum of Digits', 'subtract-the-product-and-sum-of-digits-of-an-integer', 'Easy', 'java-operators'),
    ],
  },
  {
    id: 'java-conditionals',
    name: 'Conditionals',
    subtitle: 'If-Else, If-Else-If, Ternary, Switch & Switch Expression',
    stage: 1,
    videoNumbers: [13, 14, 15, 16, 17],
    extraQuestions: [
      lcJava('lc-java-412', 'Fizz Buzz', 'fizz-buzz', 'Easy', 'java-conditionals'),
    ],
  },
  {
    id: 'java-loops',
    name: 'Loops',
    subtitle: 'While, Do-While, For, Which Loop to Use, Enhanced For',
    stage: 1,
    videoNumbers: [18, 19, 20, 21, 22, 35],
    extraQuestions: [
      lcJava('lc-java-258', 'Add Digits', 'add-digits', 'Easy', 'java-loops'),
      lcJava('lc-java-9', 'Palindrome Number', 'palindrome-number', 'Easy', 'java-loops'),
    ],
  },
  {
    id: 'java-methods',
    name: 'Methods',
    subtitle: 'Methods & Method Overloading',
    stage: 1,
    videoNumbers: [26, 27],
    extraQuestions: [
      lcJava('lc-java-231', 'Power of Two (Iterative/Method)', 'power-of-two', 'Easy', 'java-methods'),
    ],
  },
  {
    id: 'java-arrays',
    name: 'Arrays',
    subtitle: 'Creation, Multi-Dimensional, Jagged/3D, Drawbacks, Array of Objects',
    stage: 1,
    videoNumbers: [29, 30, 31, 32, 33, 34],
    extraQuestions: [
      lcJava('lc-java-1929', 'Concatenation of Array', 'concatenation-of-array', 'Easy', 'java-arrays'),
      lcJava('lc-java-1480', 'Running Sum of 1d Array', 'running-sum-of-1d-array', 'Easy', 'java-arrays'),
    ],
  },
  {
    id: 'java-strings',
    name: 'Strings',
    subtitle: 'String Pool, Mutable vs Immutable, StringBuffer & StringBuilder',
    stage: 1,
    videoNumbers: [36, 37, 38],
    extraQuestions: [
      lcJava('lc-java-8', 'String to Integer (atoi)', 'string-to-integer-atoi', 'Medium', 'java-strings'),
      lcJava('lc-java-165', 'Compare Version Numbers', 'compare-version-numbers', 'Medium', 'java-strings'),
    ],
  },
  {
    id: 'java-memory',
    name: 'Memory',
    subtitle: 'Stack and Heap, Static Variable, Static Method, Static Block',
    stage: 1,
    videoNumbers: [28, 39, 40, 41],
    extraQuestions: [],
  },
  {
    id: 'java-oop-class',
    name: 'Classes',
    subtitle: 'Class & Object, Encapsulation, Getters/Setters, this, Constructors',
    stage: 2,
    videoNumbers: [23, 24, 42, 43, 44, 45, 46, 47, 48],
    extraQuestions: [
      lcJava('lc-java-1603', 'Design Parking System', 'design-parking-system', 'Easy', 'java-oop-class'),
      lcJava('lc-java-1472', 'Design Browser History', 'design-browser-history', 'Medium', 'java-oop-class'),
    ],
  },
  {
    id: 'java-oop-inheritance',
    name: 'Inheritance',
    subtitle: 'Single, Multilevel, Multiple, this & super, Method Overriding',
    stage: 2,
    videoNumbers: [49, 50, 51, 52, 53, 54],
    extraQuestions: [
      lcJava('lc-java-1396', 'Design Underground System', 'design-underground-system', 'Medium', 'java-oop-inheritance'),
    ],
  },
  {
    id: 'java-oop-polymorphism',
    name: 'Polymorphism',
    subtitle: 'Packages, Access Modifiers, Dynamic Dispatch, final, Object Class, Casting, Wrapper',
    stage: 2,
    videoNumbers: [55, 56, 57, 58, 59, 60, 61, 62],
    extraQuestions: [
      lcJava('lc-java-341', 'Flatten Nested List Iterator', 'flatten-nested-list-iterator', 'Medium', 'java-oop-polymorphism'),
    ],
  },
  {
    id: 'java-oop-abstraction',
    name: 'Abstraction',
    subtitle: 'Abstract, Inner Class, Interface, Enum, Annotations, Functional Interface, Lambda',
    stage: 2,
    videoNumbers: [63, 64, 65, 66, 67, 68, 69, 70, 71, 72, 73, 74, 75, 76, 77],
    extraQuestions: [
      lcJava('lc-java-284', 'Peeking Iterator', 'peeking-iterator', 'Medium', 'java-oop-abstraction'),
    ],
  },
  {
    id: 'java-collections',
    name: 'Collections',
    subtitle: 'Collection API, ArrayList, Set, Map, Comparator/Comparable, Stream API',
    stage: 3,
    videoNumbers: [93, 94, 95, 96, 97, 98, 99, 100, 101],
    extraQuestions: [
      lcJava('lc-java-205', 'Isomorphic Strings', 'isomorphic-strings', 'Easy', 'java-collections'),
      lcJava('lc-java-290', 'Word Pattern', 'word-pattern', 'Easy', 'java-collections'),
      lcJava('lc-java-560', 'Subarray Sum Equals K', 'subarray-sum-equals-k', 'Medium', 'java-collections'),
    ],
  },
  {
    id: 'java-hashmap-internals',
    name: 'HashMap',
    subtitle: 'HashMap Internal Working: Buckets, Hashing, Collisions, Treeify, Load Factor',
    stage: 3,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Understand hashCode() + equals() contract and why immutable keys (String/Integer) matter',
      'Java 8+ bucket structure: LinkedList -> Red-Black Tree when bin >= 8 & capacity >= 64',
      'Default capacity 16, load factor 0.75, resizing (2x) cost',
    ],
    extraQuestions: [
      lcJava('lc-java-146-prep', 'Design Authentication Manager', 'design-authentication-manager', 'Medium', 'java-hashmap-internals'),
    ],
  },
  {
    id: 'java-structures-impl',
    name: 'Structures',
    subtitle: 'Build from Scratch: LinkedList, Stack, Queue, Tree, Graph, Heap, Trie',
    stage: 3,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Code custom Node<T>, singly & doubly LinkedList in Java',
      'Code Stack & Queue using arrays and linked nodes',
      'Code Binary Tree, Adjacency List Graph, Min/Max Heap, and TrieNode',
    ],
    extraQuestions: [
      lcJava('lc-java-232', 'Implement Queue using Stacks', 'implement-queue-using-stacks', 'Easy', 'java-structures-impl'),
      lcJava('lc-java-225', 'Implement Stack using Queues', 'implement-stack-using-queues', 'Easy', 'java-structures-impl'),
    ],
  },
  {
    id: 'java-recursion',
    name: 'Recursion',
    subtitle: 'Call Stack, Base Case, Recurrence Relations, Tail vs Head Recursion',
    stage: 4,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Draw recursion trees before writing code',
      'Master pick / not-pick and divide-and-conquer patterns',
    ],
    extraQuestions: [
      lcJava('lc-java-509', 'Fibonacci Number', 'fibonacci-number', 'Easy', 'java-recursion'),
      lcJava('lc-java-326', 'Power of Three', 'power-of-three', 'Easy', 'java-recursion'),
      lcJava('lc-java-779', 'K-th Symbol in Grammar', 'k-th-symbol-in-grammar', 'Medium', 'java-recursion'),
    ],
  },
  {
    id: 'java-complexity',
    name: 'Complexity',
    subtitle: 'Big O, Time & Space Complexity, Amortized Analysis',
    stage: 4,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Analyze loops, nested loops, logarithmic halving, and recursion stack space',
      'Master O(1), O(log N), O(N), O(N log N), O(N^2), O(2^N)',
    ],
    extraQuestions: [],
  },
  {
    id: 'java-sorting',
    name: 'Sorting',
    subtitle: 'Bubble, Selection, Insertion, Merge Sort, Quick Sort, Counting Sort',
    stage: 4,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Know Arrays.sort() (Dual-Pivot Quicksort for primitives, TimSort for objects)',
      'Implement Merge Sort & Quick Sort from scratch',
    ],
    extraQuestions: [
      lcJava('lc-java-88', 'Merge Sorted Array', 'merge-sorted-array', 'Easy', 'java-sorting'),
      lcJava('lc-java-148', 'Sort List', 'sort-list', 'Medium', 'java-sorting'),
    ],
  },
  {
    id: 'java-searching',
    name: 'Searching',
    subtitle: 'Linear Search, Binary Search Patterns, Lower/Upper Bound',
    stage: 4,
    videoNumbers: [],
    isExtraDepth: true,
    extraNotes: [
      'Avoid integer overflow: mid = left + (right - left) / 2',
      'Practice Binary Search on Answer',
    ],
    extraQuestions: [
      lcJava('lc-java-69', 'Sqrt(x)', 'sqrtx', 'Easy', 'java-searching'),
      lcJava('lc-java-278', 'First Bad Version', 'first-bad-version', 'Easy', 'java-searching'),
    ],
  },
  {
    id: 'java-exception',
    name: 'Exception',
    subtitle: 'Try-Catch, Multiple Catch, Hierarchy, throw, Custom Exception, throws, Try-with-Resources',
    stage: 5,
    videoNumbers: [78, 79, 80, 81, 82, 83, 84, 86],
    extraQuestions: [
      lcJava('lc-java-65', 'Valid Number', 'valid-number', 'Hard', 'java-exception'),
    ],
  },
  {
    id: 'java-threads',
    name: 'Threads',
    subtitle: 'Threads, Multiple Threads, Priority/Sleep, Runnable, Race Condition, Thread States',
    stage: 5,
    videoNumbers: [87, 88, 89, 90, 91, 92],
    extraQuestions: [
      lcJava('lc-java-1114', 'Print in Order', 'print-in-order', 'Easy', 'java-threads'),
      lcJava('lc-java-1115', 'Print FooBar Alternately', 'print-foobar-alternately', 'Medium', 'java-threads'),
      lcJava('lc-java-1195', 'Fizz Buzz Multithreaded', 'fizz-buzz-multithreaded', 'Medium', 'java-threads'),
    ],
  },
  {
    id: 'java-modern',
    name: 'Modern',
    subtitle: 'JDK 21 Update, var, Sealed Classes, Record Classes, JUnit 5',
    stage: 5,
    videoNumbers: [102, 103, 104, 105, 106],
    extraQuestions: [],
  },
];
