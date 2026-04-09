Node.js FS Module (Research Guide)
The Node.js File System (fs) module provides methods for interacting with the file system. It supports both
synchronous and asynchronous approaches. Synchronous methods block the Node.js event loop while they
execute and are named with "Sync" suffix (e.g., readFileSync). Asynchronous methods use callbacks or
Promises and do not block the event loop (e.g., readFile with callback, or fs.promises.readFile for
Promise-based). Below is a detailed guide for each of the seven required operations

Read File
Method Signatures
    // Async (Callback)
    fs.readFile(path[, options], callback)
    // Async (Promise)
    fs.promises.readFile(path[, options])
    // Sync
    fs.readFileSync(path[, options])
    Code Example
    const fs = require("fs");
    // Async (Promise-based - recommended)
    async function readFileAsync(filePath) {
    try {
    const data = await fs.promises.readFile(filePath, "utf8");
    console.log("File content:", data);
    return data;
    } catch (err) {
    console.error("Error reading file:", err.message);
    throw err;
    }
    }
    // Sync (blocks event loop)
    try {
    const data = fs.readFileSync(filePath, "utf8");
    console.log("File content:", data);
    } catch (err) {
    console.error("Error:", err.message);
    }

When to Use Sync vs Async
Use async (fs.promises.readFile) in server applications, HTTP request handlers, and any I/O-bound code that
should not block the event loop. This is the recommended approach for nearly all production scenarios. Use
sync (fs.readFileSync) only in startup scripts, CLI tools, configuration loading, or one-time initialization
code where blocking is acceptable because no requests are being served yet.

Error Handling & Common Pitfalls
For async methods, always wrap the call in try/catch when using Promises, or provide an error-first callback.
Common errors include: ENOENT (file not found), EACCES (permission denied), EISDIR (path is a
directory, not a file). A critical pitfall is forgetting the encoding parameter ("utf8") - without it, the method
returns a Buffer object instead of a string. Another pitfall is using sync methods in request handlers, which
blocks all other requests

Write File
Method Signatures
    fs.writeFile(file, data[, options], callback)
    fs.promises.writeFile(file, data[, options])
    fs.writeFileSync(file, data[, options])
    Code Example
    const fs = require("fs");
    async function writeFileAsync(filePath, content) {
    try {
    await fs.promises.writeFile(filePath, content, "utf8");
    console.log("File written successfully");
    } catch (err) {
    console.error("Write error:", err.message);
    throw err;
    }
    }

Error Handling & Common Pitfalls
writeFile completely replaces the file content. If the file does not exist, it creates it. If the directory does not
exist, it throws ENOENT. Common pitfalls: forgetting to create parent directories first, writing without
proper encoding (results in Buffer being written as raw bytes), and not handling race conditions when
multiple writes happen to the same file concurrently. Always validate the directory exists before writing.

Append File
Method Signatures
    fs.appendFile(file, data[, options], callback)
    fs.promises.appendFile(file, data[, options])
    fs.appendFileSync(file, data[, options])
    Code Example
    async function appendFileAsync(filePath, content) {
    try {
    await fs.promises.appendFile(filePath, content + "\n", "utf8");
    console.log("Content appended");
    } catch (err) {
    console.error("Append error:", err.message);
    throw err;
    }
    }
Error Handling & Common Pitfalls
appendFile adds data to the end of a file. If the file does not exist, it creates it (same as writeFile in that
regard). Pitfalls include: not adding newline characters between entries (resulting in merged text), excessive
appending causing very large files without rotation, and concurrent appends from multiple processes
potentially interleaving data. For logging use cases, consider a write-ahead log pattern or a dedicated logging
library

Delete File
Method Signatures
    fs.unlink(path, callback)
    fs.promises.unlink(path)
    fs.unlinkSync(path)
    // Note: "unlink" is the traditional Unix name.
    // fs.rm() is also available in newer Node.js versions.
    Code Example
    async function deleteFileAsync(filePath) {
    try {
    await fs.promises.unlink(filePath);
    console.log("File deleted");
    } catch (err) {
    if (err.code === "ENOENT") {
    console.log("File already does not exist");
    } else {
    console.error("Delete error:", err.message);
    throw err;
    }
    }
    }
Error Handling & Common Pitfalls
The most common error is ENOENT when trying to delete a file that does not exist - handle this gracefully.
Another pitfall is deleting a file that is still open or being written to by another process. On Windows, this
throws EBUSY or EPERM. Always verify the file exists before attempting deletion, or handle the ENOENT
error explicitly. Also be careful with directory paths - unlink does not work on directories; use fs.rmdir for
directories.

 Check File Stats
Method Signatures
    fs.stat(path, callback)
    fs.promises.stat(path)
    fs.statSync(path)
    Code Example
    async function getFileStats(filePath) {
    try {
    const stats = await fs.promises.stat(filePath);
    console.log("Is file:", stats.isFile());
    console.log("Is directory:", stats.isDirectory());
    console.log("Size (bytes):", stats.size);
    console.log("Created:", stats.birthtime);
    console.log("Modified:", stats.mtime);
    console.log("Permissions:", stats.mode.toString(8));
    return stats;
    } catch (err) {
    console.error("Stat error:", err.message);
    throw err;
    }
    }

Error Handling & Common Pitfalls
The fs.Stats object provides a wealth of information. Key methods: isFile(), isDirectory(), isSymbolicLink().
Key properties: size (bytes), birthtime, mtime (last modified), atime (last accessed), mode (permissions).
Common pitfalls: confusing mtime (content modified) with ctime (metadata changed), not handling
symlinked paths (use fs.lstat instead if you need info about the link itself rather than the target), and calling
stat before every operation (TOCTOU race condition - the file state can change between stat and the actual
operation).

Create & Read Directory
Create Directory
    // Create single directory
    fs.mkdir(path[, options], callback)
    fs.promises.mkdir(path[, options])
    fs.mkdirSync(path[, options])
    // Create nested directories (recursive)
    await fs.promises.mkdir("/a/b/c", { recursive: true });
    Read Directory
    // Read directory contents (file/directory names)
    fs.readdir(path[, options], callback)
    fs.promises.readdir(path[, options])
    fs.readdirSync(path[, options])
    async function readDirAsync(dirPath) {
    try {
    const entries = await fs.promises.readdir(dirPath);
    console.log("Directory contents:", entries);
    return entries;
    } catch (err) {
    console.error("Readdir error:", err.message);
    throw err;
    }
    }
Error Handling & Common Pitfalls
For mkdir: if the directory already exists, EEXIST is thrown. Use { recursive: true } to create nested
directories (like mkdir -p in bash). For readdir: it returns only names, not full paths - you need to join them
with the directory path using path.join(). Use { withFileTypes: true } option to get Dirent objects with
isFile()/isDirectory() methods, avoiding extra stat() calls. Common pitfall: readdir does not guarantee
ordering; sort results if needed