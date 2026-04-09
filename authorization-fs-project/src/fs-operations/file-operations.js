const fs = require('fs/promises');
const path = require('path');

const dataDir = path.join(__dirname, 'data/virtual file structure');

// Ensure data directory exists on load
fs.mkdir(dataDir, { recursive: true }).catch(console.error);

// Validate filename to prevent path traversal attacks
function validateFilename(filename) {
    if (!filename || typeof filename !== 'string') {
        throw new Error('Invalid filename');
    }
    
    // Prevent path traversal
    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
        throw new Error('Path traversal detected');
    }
    
    // Prevent empty filenames
    if (filename.trim() === '') {
        throw new Error('Filename cannot be empty');
    }
    
    return true;
}

async function readFile(filename) { // [cite: 59]
    validateFilename(filename);
    const filePath = path.join(dataDir, filename);
    
    // Ensure the resolved path is still within data directory
    if (!filePath.startsWith(dataDir)) {
        throw new Error('Path traversal detected');
    }
    
    try {
        const content = await fs.readFile(filePath, 'utf8');
        return content.trim(); // Trim whitespace including newlines
    } catch (error) {
        if (error.code === 'ENOENT') {
            throw new Error('File not found');
        }
        throw error;
    }
}

async function writeFile(filename, content) { // [cite: 59]
    validateFilename(filename);
    const filePath = path.join(dataDir, filename);
    
    // Ensure the resolved path is still within data directory
    if (!filePath.startsWith(dataDir)) {
        throw new Error('Path traversal detected');
    }
    
    await fs.writeFile(filePath, content);
    return 'File written successfully';
}

async function deleteFile(filename) { // [cite: 59]
    validateFilename(filename);
    const filePath = path.join(dataDir, filename);
    
    // Ensure the resolved path is still within data directory
    if (!filePath.startsWith(dataDir)) {
        throw new Error('Path traversal detected');
    }
    
    try {
        await fs.unlink(filePath);
        return 'File deleted successfully';
    } catch (error) {
        if (error.code === 'ENOENT') {
            throw new Error('File not found');
        }
        throw error;
    }
}

module.exports = { readFile, writeFile, deleteFile };