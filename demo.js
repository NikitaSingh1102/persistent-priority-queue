const PriorityQueue = require("./module");

const pq = new PriorityQueue();

const id1 = pq.insert("Task A", 5);
const id2 = pq.insert("Task B", 2);
const id3 = pq.insert("Task C", 8);

console.log("\n--- Initial Queue ---");
console.log(pq.peek());

console.log("\n--- Extract Min ---");
console.log(pq.extract_min());

console.log("\n--- Extract Max ---");
console.log(pq.extract_max());

console.log("\n--- Update Task A ---");
console.log(pq.update(id1, 1));

console.log("\n--- Peek After Update ---");
console.log(pq.peek());

console.log("\n--- Delete Task A ---");
console.log(pq.delete(id1));

console.log("\n--- Is Queue Empty? ---");
console.log(pq.is_empty());