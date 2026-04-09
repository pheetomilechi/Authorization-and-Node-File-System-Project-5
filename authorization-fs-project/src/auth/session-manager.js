const crypto = require('crypto');
const { users } = require('../authorization/policy-store');

const sessions = {};
const SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

// Simple password hashing using Node.js crypto (for demo purposes)
function hashPassword(password, salt) {
    return crypto.createHash('sha256').update(password + salt).digest('hex');
}

// User passwords with simple hashing (salted SHA-256)
const userPasswords = {
    alice: hashPassword('password123', 'alice_salt'),
    bob: hashPassword('password123', 'bob_salt'),
    charlie: hashPassword('password123', 'charlie_salt'),
    diana: hashPassword('password123', 'diana_salt'),
    eve: hashPassword('password123', 'eve_salt')
};

// Clean up expired sessions
function cleanupExpiredSessions() {
    const now = Date.now();
    Object.keys(sessions).forEach(token => {
        if (sessions[token].expiresAt < now) {
            delete sessions[token];
        }
    });
}

function loginUser(username, password) {
    const user = users[username];
    if (!user) return null;
    
    // Hash the provided password with the user's salt
    const salt = `${username}_salt`;
    const hashedPassword = hashPassword(password, salt);
    const storedHash = userPasswords[username];
    
    if (!storedHash || hashedPassword !== storedHash) return null;

    const token = crypto.randomBytes(32).toString('hex');
    const sessionData = { 
        username, 
        ...user, 
        createdAt: Date.now(),
        expiresAt: Date.now() + SESSION_TIMEOUT
    };
    sessions[token] = sessionData;
    
    return { userId: username, role: user.role, sessionToken: token };
}

function getSession(req) {
    const cookieHeader = req.headers.cookie;
    if (!cookieHeader) return null;
    
    const cookies = cookieHeader.split(';').reduce((acc, cookie) => {
        const [key, value] = cookie.trim().split('=');
        acc[key] = value;
        return acc;
    }, {});

    const token = cookies['sessionToken'];
    const session = sessions[token];
    
    // Check if session exists and is not expired
    if (!session || session.expiresAt < Date.now()) {
        if (session) delete sessions[token]; // Clean up expired session
        return null;
    }
    
    return session;
}

module.exports = { loginUser, getSession, cleanupExpiredSessions };