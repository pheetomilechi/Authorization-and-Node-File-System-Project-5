// Rules based on specific roles [cite: 44, 45]
function checkRBAC(userRole, action) {
    const roles = {
        admin: ['read', 'write', 'delete'],
        editor: ['read', 'write'],
        viewer: ['read']
    };
    
    const allowedActions = roles[userRole] || [];
    return allowedActions.includes(action);
}

module.exports = { checkRBAC };