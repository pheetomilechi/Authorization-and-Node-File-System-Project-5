const http = require('http');
const { loginUser, getSession } = require('./auth/session-manager');
const { checkRBAC } = require('./authorization/rbac');
const { checkABAC } = require('./authorization/abac');
const { checkPermission } = require('./authorization/permission');
const { readFile, writeFile, deleteFile } = require('./fs-operations/file-operations');
const { listDir } = require('./fs-operations/directory-operations');
const PORT = 3000;

// Start session cleanup scheduler
const { cleanupExpiredSessions } = require('./auth/session-manager');
setInterval(cleanupExpiredSessions, 5 * 60 * 1000); // Clean up every 5 minutes

const parseBody = (req) => new Promise((resolve, reject) => {
    let body = '';
    req.on('data', chunk => body += chunk.toString());
    req.on('end', () => {
        try {
            resolve(body ? JSON.parse(body) : {});
        } catch (error) {
            reject(new Error('Invalid JSON in request body'));
        }
    });
});

// Validate request body fields
function validateRequestBody(body, requiredFields = []) {
    if (!body || typeof body !== 'object') {
        throw new Error('Invalid request body');
    }
    
    for (const field of requiredFields) {
        if (!(field in body) || body[field] === undefined || body[field] === null) {
            throw new Error(`Missing required field: ${field}`);
        }
    }
    
    return true;
}

const sendJSON = (res, statusCode, data) => {
    res.writeHead(statusCode, { 'Content-Type': 'application/json' });
    res.end(JSON.stringify(data));
};

const server = http.createServer(async (req, res) => {
    const parts = req.url.split('/').filter(Boolean);
    const method = req.method;

    // --- AUTHENTICATION ---
    if (req.url === '/auth/login' && method === 'POST') { // [cite: 62]
        const body = await parseBody(req);
        validateRequestBody(body, ['username', 'password']);
        const { username, password } = body;
        const authData = loginUser(username, password);
        
        if (!authData) return sendJSON(res, 401, { error: 'Invalid credentials' });
        
        const cookieOptions = [
            `sessionToken=${authData.sessionToken}`,
            'HttpOnly',
            'SameSite=Strict',
            'Path=/',
            'Max-Age=1800' // 30 minutes
        ].join('; ');
        res.setHeader('Set-Cookie', cookieOptions);
        return sendJSON(res, 200, authData); // [cite: 64]
    }

    // --- MIDDLEWARE: REQUIRE SESSION ---
    const session = getSession(req);
    if (!session) return sendJSON(res, 401, { error: 'Unauthorized. Please login.' });

    try {
        // --- ROUTING & AUTHORIZATION ---
        
        // 1. RBAC Routes: /rbac/files/:filename/:action [cite: 45]
        if (parts[0] === 'rbac' && parts[1] === 'files') {
            const filename = parts[2];
            const action = parts[3]; // 'read', 'write', 'delete'

            if (!checkRBAC(session.role, action)) {
                return sendJSON(res, 403, { error: 'RBAC Forbidden' });
            }

            if (action === 'read' && method === 'GET') {
                const data = await readFile(filename);
                return sendJSON(res, 200, { content: data });
            }

            if (action === 'write' && method === 'POST') {
                const body = await parseBody(req);
                validateRequestBody(body, ['content']);
                const { content } = body;
                const msg = await writeFile(filename, content);
                return sendJSON(res, 200, { message: msg });
            }

            if (action === 'delete' && method === 'DELETE') {
                const msg = await deleteFile(filename);
                return sendJSON(res, 200, { message: msg });
            }
        }

        // 2. ABAC Routes: /abac/files/:filename/:action [cite: 51]
        if (parts[0] === 'abac' && parts[1] === 'files') {
            const filename = parts[2];
            const action = parts[3];

            if (!checkABAC(session, filename, action)) {
                return sendJSON(res, 403, { error: 'ABAC Forbidden due to attributes or time' });
            }

            if (action === 'read' && method === 'GET') {
                const data = await readFile(filename);
                return sendJSON(res, 200, { content: data });
            }

            if (action === 'write' && method === 'POST') {
                const body = await parseBody(req);
                validateRequestBody(body, ['content']);
                const { content } = body;
                const msg = await writeFile(filename, content);
                return sendJSON(res, 200, { message: msg });
            }
        }

        // 3. Permission-Based Routes: /files/:action [cite: 59]
        if (parts[0] === 'files' && method === 'DELETE') {
            if (!checkPermission(session, 'file:delete')) { // [cite: 59]
                return sendJSON(res, 403, { error: 'Missing file:delete permission' });
            }
            const body = await parseBody(req);
            validateRequestBody(body, ['filename']);
            const { filename } = body;
            const msg = await deleteFile(filename);
            return sendJSON(res, 200, { message: msg });
        }

        // 4. Directory Operations: /directories/list
        if (parts[0] === 'directories' && parts[1] === 'list' && method === 'GET') {
            if (!checkPermission(session, 'dir:list')) {
                return sendJSON(res, 403, { error: 'Missing dir:list permission' });
            }
            const files = await listDir();
            return sendJSON(res, 200, { files });
        }

        sendJSON(res, 404, { error: 'Route not found' });
    } catch (err) {
        sendJSON(res, 500, { error: err.message });
    }
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
