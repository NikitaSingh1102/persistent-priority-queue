const assert = require("assert");
const fs = require("fs");
const os = require("os");
const path = require("path");
const PriorityQueue = require("./module");

const testDir = fs.mkdtempSync(path.join(os.tmpdir(), "persistent-pq-"));
const dataFile = path.join(testDir, "data.json");

try {
    // 1. Insert
    const pq = new PriorityQueue(dataFile);

    const idA = pq.insert("Task A", 5);
    const idB = pq.insert("Task B", 2);
    const idC = pq.insert("Task C", 8);

    assert.strictEqual(pq.is_empty(), false);

    // 2. Peek should return the minimum-priority item
    assert.strictEqual(pq.peek().value, "Task B");
    assert.strictEqual(pq.peek().priority, 2);

    // 3. extract_min
    const min = pq.extract_min();
    assert.strictEqual(min.value, "Task B");
    assert.strictEqual(min.priority, 2);

    // 4. extract_max
    const max = pq.extract_max();
    assert.strictEqual(max.value, "Task C");
    assert.strictEqual(max.priority, 8);

    // 5. update
    const updated = pq.update(idA, 1);
    assert.strictEqual(updated.value, "Task A");
    assert.strictEqual(updated.priority, 1);
    assert.strictEqual(pq.peek().value, "Task A");

    // 6. delete
    assert.strictEqual(pq.delete(idA), true);
    assert.strictEqual(pq.delete(idA), false);

    // 7. is_empty
    assert.strictEqual(pq.is_empty(), true);

    // 8. Persistence test
    const pq2 = new PriorityQueue(dataFile);
    const idD = pq2.insert("Persistent Task", 10);

    const pq3 = new PriorityQueue(dataFile);
    assert.strictEqual(pq3.is_empty(), false);
    assert.strictEqual(pq3.peek().value, "Persistent Task");
    assert.strictEqual(pq3.peek().priority, 10);
    assert.strictEqual(pq3.delete(idD), true);

    console.log("All tests passed.");
} finally {
    fs.rmSync(testDir, { recursive: true, force: true });
}
