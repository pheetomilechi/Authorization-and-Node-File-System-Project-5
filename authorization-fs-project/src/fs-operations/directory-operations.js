const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, 'data/virtual file structure');

async function createDir(dirName) { // [cite: 59]
    await fs.mkdir(path.join(dataDir, dirName), { recursive: true });
    return 'Directory created';
}

async function listDir(dirName = '') { // [cite: 59]
    return await fs.readdir(path.join(dataDir, dirName));
}

module.exports = { createDir, listDir };