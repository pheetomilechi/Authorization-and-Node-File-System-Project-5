// Pre-configured users based on project specifications [cite: 42]
const users = {
    alice: { role: 'admin', department: 'IT', clearance: 4, permissions: ['file:read', 'file:write', 'file:delete', 'dir:create', 'dir:list'] }, // top-secret = 4
    bob: { role: 'editor', department: 'marketing', clearance: 3, permissions: ['file:read', 'file:write', 'dir:list'] }, // confidential = 3
    charlie: { role: 'viewer', department: 'sales', clearance: 1, permissions: ['file:read', 'dir:list'] }, // public = 1
    diana: { role: 'auditor', department: 'compliance', clearance: 2, permissions: ['file:read'] }, // secret = 2
    eve: { role: 'contributor', department: 'engineering', clearance: 0, permissions: ['file:write'] } // internal = 0
};

// Mock resource metadata for ABAC testing [cite: 49]
const filesMeta = {
    'marketing_plan.txt': { department: 'marketing', classification: 2 },
    'server_logs.txt': { department: 'IT', classification: 4 }
};

module.exports = { users, filesMeta };