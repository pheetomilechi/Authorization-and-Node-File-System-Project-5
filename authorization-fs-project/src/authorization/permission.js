// Granular permission checking [cite: 52, 53]
function checkPermission(user, requiredPermission) {
    if (!user || !user.permissions) return false;
    return user.permissions.includes(requiredPermission); // [cite: 56]
}

module.exports = { checkPermission };