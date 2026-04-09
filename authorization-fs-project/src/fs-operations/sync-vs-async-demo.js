const fs = require('fs');
const fsPromises = require('fs/promises');
const path = require('path');

const demoFile = path.join(__dirname, '../../data/demo.txt');

/**
 * 1. Synchronous Method (Blocking)
 * Method signature: fs.readFileSync(path, options) [cite: 29]
 * Use Case: Small CLI scripts or during app startup [cite: 31]
 */
function runSyncDemo() {
    console.log("\n--- Starting Synchronous Demo ---");
    
    // Write Sync
    fs.writeFileSync(demoFile, "Hello from Sync World!");
    console.log("1. [Sync] File written successfully.");

    // Read Sync
    const data = fs.readFileSync(demoFile, 'utf8');
    console.log("2. [Sync] File content:", data);

    console.log("3. [Sync] This line executes ONLY AFTER the file is read.");
}

/**
 * 2. Asynchronous Method (Non-Blocking)
 * Method signature: fsPromises.readFile(path, options) [cite: 29]
 * Use Case: High-performance servers to avoid blocking the event loop [cite: 31]
 */
async function runAsyncDemo() {
    console.log("\n--- Starting Asynchronous Demo ---");

    try {
        // Write Async - This returns a promise
        const writePromise = fsPromises.writeFile(demoFile, "Hello from Async World!");
        console.log("1. [Async] Write operation initiated...");

        await writePromise;
        console.log("2. [Async] File written successfully.");

        // Read Async
        const data = await fsPromises.readFile(demoFile, 'utf8');
        console.log("3. [Async] File content:", data);
        
    } catch (err) {
        // Error handling approach for async [cite: 32]
        console.error("4. [Async] Error detected:", err.message);
    }

    console.log("5. [Async] Demo finished.");
}

// Execution flow to see the difference
runSyncDemo();
runAsyncDemo();

console.log("\n[Main Thread] This message might appear BEFORE the Async demo finishes!");