const fs = require("fs");
const path = require("path");

/**
 * Persistent Priority Queue
 *
 * API:
 *   insert(value, priority) -> id
 *   extract_min() -> item | null
 *   extract_max() -> item | null
 *   peek() -> item | null
 *   update(id, newPriority) -> item | null
 *   delete(id) -> boolean
 *   is_empty() -> boolean
 *
 * Data is persisted to a JSON file after every mutating operation.
 */

class Heap {
    constructor(isMinHeap, indexMap) {
        this.items = [];
        this.isMinHeap = isMinHeap;
        this.indexMap = indexMap;
    }

    better(a, b) {
        if (this.isMinHeap) {
            return a.priority < b.priority ||
                (a.priority === b.priority && a.id < b.id);
        }

        return a.priority > b.priority ||
            (a.priority === b.priority && a.id < b.id);
    }

    swap(i, j) {
        [this.items[i], this.items[j]] = [this.items[j], this.items[i]];
        this.indexMap.set(this.items[i].id, i);
        this.indexMap.set(this.items[j].id, j);
    }

    bubbleUp(index) {
        while (index > 0) {
            const parent = Math.floor((index - 1) / 2);

            if (!this.better(this.items[index], this.items[parent])) {
                break;
            }

            this.swap(index, parent);
            index = parent;
        }
    }

    bubbleDown(index) {
        while (true) {
            const left = 2 * index + 1;
            const right = 2 * index + 2;
            let best = index;

            if (
                left < this.items.length &&
                this.better(this.items[left], this.items[best])
            ) {
                best = left;
            }

            if (
                right < this.items.length &&
                this.better(this.items[right], this.items[best])
            ) {
                best = right;
            }

            if (best === index) {
                break;
            }

            this.swap(index, best);
            index = best;
        }
    }

    insert(item) {
        const index = this.items.length;
        this.items.push(item);
        this.indexMap.set(item.id, index);
        this.bubbleUp(index);
    }

    removeById(id) {
        if (!this.indexMap.has(id)) {
            return null;
        }

        const index = this.indexMap.get(id);
        const lastIndex = this.items.length - 1;
        const removed = this.items[index];

        this.indexMap.delete(id);

        if (index !== lastIndex) {
            this.items[index] = this.items[lastIndex];
            this.items.pop();
            this.indexMap.set(this.items[index].id, index);

            const parent = Math.floor((index - 1) / 2);

            if (index > 0 && this.better(this.items[index], this.items[parent])) {
                this.bubbleUp(index);
            } else {
                this.bubbleDown(index);
            }
        } else {
            this.items.pop();
        }

        return removed;
    }

    peek() {
        return this.items.length > 0 ? this.items[0] : null;
    }

    clear() {
        this.items = [];
        this.indexMap.clear();
    }
}

class PriorityQueue {
    constructor(filePath = path.join(__dirname, "data.json")) {
        this.filePath = filePath;

        // The same item exists in both heaps.
        // Separate maps track each item's position in each heap.
        this.minIndex = new Map();
        this.maxIndex = new Map();

        this.minHeap = new Heap(true, this.minIndex);
        this.maxHeap = new Heap(false, this.maxIndex);

        this.nextId = 1;

        this.load();
    }

    load() {
        if (!fs.existsSync(this.filePath)) {
            return;
        }

        try {
            const raw = fs.readFileSync(this.filePath, "utf8").trim();

            if (!raw) {
                return;
            }

            const data = JSON.parse(raw);

            if (!Array.isArray(data.items)) {
                throw new Error("Invalid data.json format.");
            }

            this.nextId = Number.isInteger(data.nextId) ? data.nextId : 1;

            for (const item of data.items) {
                this.minHeap.insert(item);
                this.maxHeap.insert(item);
                this.nextId = Math.max(this.nextId, item.id + 1);
            }
        } catch (error) {
            throw new Error(`Unable to load priority queue: ${error.message}`);
        }
    }

    save() {
        const data = {
            nextId: this.nextId,
            items: this.minHeap.items
        };

        const directory = path.dirname(this.filePath);
        fs.mkdirSync(directory, { recursive: true });

        fs.writeFileSync(
            this.filePath,
            JSON.stringify(data, null, 2),
            "utf8"
        );
    }

    insert(value, priority) {
        if (!Number.isFinite(priority)) {
            throw new TypeError("Priority must be a finite number.");
        }

        const item = {
            id: this.nextId++,
            value,
            priority
        };

        this.minHeap.insert(item);
        this.maxHeap.insert(item);
        this.save();

        return item.id;
    }

    extract_min() {
        const item = this.minHeap.peek();

        if (!item) {
            return null;
        }

        this.minHeap.removeById(item.id);
        this.maxHeap.removeById(item.id);
        this.save();

        return { ...item };
    }

    extract_max() {
        const item = this.maxHeap.peek();

        if (!item) {
            return null;
        }

        this.maxHeap.removeById(item.id);
        this.minHeap.removeById(item.id);
        this.save();

        return { ...item };
    }

    peek() {
        const item = this.minHeap.peek();
        return item ? { ...item } : null;
    }

    update(id, newPriority) {
        if (!Number.isFinite(newPriority)) {
            throw new TypeError("Priority must be a finite number.");
        }

        if (!this.minIndex.has(id)) {
            return null;
        }

        const oldItem = this.minHeap.removeById(id);
        this.maxHeap.removeById(id);

        const updatedItem = {
            id: oldItem.id,
            value: oldItem.value,
            priority: newPriority
        };

        this.minHeap.insert(updatedItem);
        this.maxHeap.insert(updatedItem);
        this.save();

        return { ...updatedItem };
    }

    delete(id) {
        if (!this.minIndex.has(id)) {
            return false;
        }

        this.minHeap.removeById(id);
        this.maxHeap.removeById(id);
        this.save();

        return true;
    }

    is_empty() {
        return this.minHeap.items.length === 0;
    }
}

module.exports = PriorityQueue;
