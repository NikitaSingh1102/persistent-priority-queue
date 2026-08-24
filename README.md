# Persistent Priority Queue

A persistent priority queue implemented in **JavaScript (Node.js)** using **min-heap and max-heap data structures** with JSON file persistence.

## Features

The module supports all operations required by the assignment:

- `insert`
- `extract_min`
- `extract_max`
- `peek`
- `update`
- `delete`
- `is_empty`

## Why a Heap?

A heap is a common and efficient data structure for implementing priority queues.

This implementation maintains two synchronized heaps:

- **Min-heap** for `peek()` and `extract_min()`
- **Max-heap** for `extract_max()`

Both heaps refer to the same logical queue items. Index maps allow an item to be located quickly in each heap for `update()` and `delete()`.

## Persistence

The queue state is stored in `data.json`.

Every mutating operation writes the current queue state to disk. When a new `PriorityQueue` instance is created, it loads the existing data from the JSON file.

Therefore, data survives program termination and restart.

## Project Structure

```text
persistent-priority-queue/
├── module.js
├── test_module.js
├── data.json
└── README.md
```

`data.json` is created automatically when the first item is inserted.

## Requirements

- Node.js 14+ recommended
- No external npm packages are required.

## Run the tests

From the project directory:

```bash
node test_module.js
```

Expected output:

```text
All tests passed.
```

## Usage

```javascript
const PriorityQueue = require("./module");

const pq = new PriorityQueue();

const id1 = pq.insert("Task A", 5);
const id2 = pq.insert("Task B", 2);
const id3 = pq.insert("Task C", 8);

console.log(pq.peek());
// { id: 2, value: 'Task B', priority: 2 }

console.log(pq.extract_min());
// Task B

console.log(pq.extract_max());
// Task C

pq.update(id1, 1);

console.log(pq.peek());
// Task A

pq.delete(id1);

console.log(pq.is_empty());
// true
```

### Method behavior

#### `insert(value, priority)`

Adds an item and returns its generated numeric ID.

#### `extract_min()`

Removes and returns the item with the smallest priority. Returns `null` if empty.

#### `extract_max()`

Removes and returns the item with the largest priority. Returns `null` if empty.

#### `peek()`

Returns the minimum-priority item without removing it. Returns `null` if empty.

#### `update(id, newPriority)`

Changes the priority of an existing item. Returns the updated item, or `null` if the ID does not exist.

#### `delete(id)`

Removes an item by ID. Returns `true` if deleted and `false` if the ID does not exist.

#### `is_empty()`

Returns `true` when the queue contains no items; otherwise returns `false`.

## Complexity

For `n` items:

| Operation | Complexity |
|---|---|
| `insert` | O(log n) |
| `extract_min` | O(log n) |
| `extract_max` | O(log n) |
| `peek` | O(1) |
| `update` | O(log n) |
| `delete` | O(log n) |
| `is_empty` | O(1) |

File persistence adds disk I/O to mutating operations.

## Real-world use cases

### 1. Job scheduling

Servers can process higher-priority jobs before lower-priority jobs.

### 2. Operating systems

Processes can be scheduled according to their priority.

### 3. Hospital emergency systems

Urgent cases can be handled before less critical cases.

### 4. Network traffic

Important packets can receive higher priority.

### 5. Customer support

Critical support tickets can be processed before normal tickets.

## Implementation Note

JavaScript was selected because it provides a simple Node.js runtime and the assignment explicitly allows JavaScript. JSON file storage was selected because the assignment permits file-based persistence and it keeps the project dependency-free.

The queue uses two heaps so that both minimum and maximum extraction are efficient. A pair of index maps tracks each item's position in the two heaps, allowing updates and deletions without scanning the entire queue.
