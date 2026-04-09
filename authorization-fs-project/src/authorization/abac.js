const { filesMeta } = require('./policy-store');

// Evaluates user attributes against file attributes [cite: 46, 48, 49]
function checkABAC(user, filename, action) {
    const file = filesMeta[filename] || { department: 'public', classification: 0 };
    
    // Simulate time environment attribute [cite: 50]
    const currentHour = new Date().getHours();
    const isBusinessHours = currentHour >= 9 && currentHour <= 17;

    if (action === 'read') {
        // user.clearance >= file.classification AND user.department == file.department [cite: 51]
        return user.clearance >= file.classification && user.department === file.department;
    }

    if (action === 'write') {
        // user.role == "admin" OR (user.department == file.department AND time is business hours) [cite: 51]
        return user.role === 'admin' || (user.department === file.department && isBusinessHours);
    }

    return false;
}

module.exports = { checkABAC };