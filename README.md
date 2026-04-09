# Authorization & Node File System Project

A comprehensive Node.js application demonstrating advanced authorization patterns (RBAC, ABAC, and Permission-Based Access Control) integrated with secure file system operations.

## Overview

This project implements a secure file management system with multiple authorization models, showcasing how different access control mechanisms can be applied to protect sensitive data and operations. The system supports role-based access control, attribute-based access control, and granular permission checking.

## Features

### Authorization Models
- **RBAC (Role-Based Access Control)** - Access based on user roles (admin, editor, viewer)
- **ABAC (Attribute-Based Access Control)** - Dynamic access based on user attributes, file metadata, and contextual factors
- **Permission-Based Access Control** - Fine-grained permissions for specific operations

### File System Operations
- **Asynchronous File Operations** - Non-blocking read, write, and delete operations
- **Directory Management** - Create and list directory contents
- **Sync vs Async Demo** - Educational demonstration of blocking vs non-blocking operations

### Security Features
- Session-based authentication with secure token management
- Cookie-based session persistence
- Multi-layered authorization checks
- Time-based access restrictions (business hours enforcement)

## Project Structure

```
authorization-fs-project/
src/
  auth/
    session-manager.js          # User authentication and session management
  authorization/
    rbac.js                     # Role-Based Access Control implementation
    abac.js                     # Attribute-Based Access Control implementation
    permission.js               # Granular permission checking
    policy-store.js             # User policies and file metadata
  fs-operations/
    file-operations.js          # Asynchronous file operations
    directory-operations.js     # Directory management operations
    sync-vs-async-demo.js       # Educational demo of sync vs async patterns
  server.js                    # Main HTTP server and routing
test-scenarios/
  test-cases.json              # Comprehensive test scenarios
```

## User Roles & Permissions

### Pre-configured Users

| Username | Role | Department | Clearance | Permissions |
|----------|------|------------|-----------|-------------|
| alice | admin | IT | 4 (top-secret) | file:read, file:write, file:delete, dir:create, dir:list |
| bob | editor | marketing | 3 (confidential) | file:read, file:write, dir:list |
| charlie | viewer | sales | 1 (public) | file:read, dir:list |
| diana | auditor | compliance | 2 (secret) | file:read |
| eve | contributor | engineering | 0 (internal) | file:write |

### Role Permissions Matrix

| Role | Read | Write | Delete |
|------|------|-------|--------|
| admin | **Yes** | **Yes** | **Yes** |
| editor | **Yes** | **Yes** | No |
| viewer | **Yes** | No | No |

## API Endpoints

### Authentication
- `POST /auth/login` - User login with username/password

### RBAC Routes
- `GET /rbac/files/:filename/read` - Read file (role-based)
- `POST /rbac/files/:filename/write` - Write file (role-based)
- `DELETE /rbac/files/:filename/delete` - Delete file (role-based)

### ABAC Routes
- `GET /abac/files/:filename/read` - Read file (attribute-based)
- `POST /abac/files/:filename/write` - Write file (attribute-based)

### Permission-Based Routes
- `DELETE /files/delete` - Delete file (permission-based, requires file:delete)

### Directory Operations
- `GET /directories/list` - List directory contents (requires dir:list permission)

## Authorization Logic

### RBAC Implementation
Access is granted based on user role:
- **Admin**: Full access (read, write, delete)
- **Editor**: Read and write access
- **Viewer**: Read-only access

### ABAC Implementation
Dynamic access control based on:
- **Clearance Level**: User clearance vs file classification
- **Department**: User department vs file department
- **Business Hours**: Non-admins can only write during 9 AM - 5 PM
- **Time Constraints**: Contextual access restrictions

### Permission-Based Access
Granular permissions for specific operations:
- `file:read` - Read file contents
- `file:write` - Write/modify files
- `file:delete` - Delete files
- `dir:create` - Create directories
- `dir:list` - List directory contents

## File Metadata

Files have associated metadata used for ABAC decisions:

```javascript
{
  'marketing_plan.txt': { department: 'marketing', classification: 2 },
  'server_logs.txt': { department: 'IT', classification: 4 }
}
```

Classification Levels:
- 0: Internal
- 1: Public
- 2: Secret
- 3: Confidential
- 4: Top-Secret

## Getting Started

### Prerequisites
- Node.js (v14 or higher)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd authorization-fs-project
```

2. Create the data directory:
```bash
mkdir -p data
```

### Running the Server

```bash
node src/server.js
```

The server will start on port 3000:
```
Server running on port 3000
```

### Running the Demo

To see the difference between synchronous and asynchronous file operations:

```bash
node src/fs-operations/sync-vs-async-demo.js
```
## Result;
--- Starting Synchronous Demo ---
1. [Sync] File written successfully.
2. [Sync] File content: Hello from Sync World!
3. [Sync] This line executes ONLY AFTER the file is read.

--- Starting Asynchronous Demo ---
1. [Async] Write operation initiated...

[Main Thread] This message might appear BEFORE the Async demo finishes!
2. [Async] File written successfully.
3. [Async] File content: Hello from Async World!
5. [Async] Demo finished.


## Usage Examples

### Authentication
```bash
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username": "alice", "password": "password123"}'
```

### RBAC File Operations
```bash
# Read file as admin
curl -X GET http://localhost:3000/rbac/files/config.json/read \
  -H "Cookie: sessionToken=<your-session-token>"

# Attempt delete as editor (should fail)
curl -X DELETE http://localhost:3000/rbac/files/test.txt/delete \
  -H "Cookie: sessionToken=<editor-session-token>"
```

### ABAC File Operations
```bash
# Read file with matching department
curl -X GET http://localhost:3000/abac/files/marketing_plan.txt/read \
  -H "Cookie: sessionToken=<bob-session-token>"

# Attempt access with insufficient clearance
curl -X GET http://localhost:3000/abac/files/server_logs.txt/read \
  -H "Cookie: sessionToken=<charlie-session-token>"
```

## Test Scenarios


The project includes comprehensive test scenarios in `test-scenarios/test-cases.json` covering:

### Basic Authentication Tests
1. **Valid Login** - Alice with correct credentials
   ```bash
   curl -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "alice", "password": "password123"}'
   ```
   Expected: `{"userId": "alice", "role": "admin", "sessionToken": "..."}`

2. **Invalid Login** - Wrong password
   ```bash
   curl -X POST http://localhost:3000/auth/login \
     -H "Content-Type: application/json" \
     -d '{"username": "alice", "password": "wrong"}'
   ```
   Expected: `{"error": "Invalid credentials"}`

### RBAC Authorization Tests
3. **Admin Full Access** - Alice can read, write, delete any file
   ```bash
   curl -X GET http://localhost:3000/rbac/files/anyfile/read \
     -H "Cookie: sessionToken=<alice-token>"
   curl -X POST http://localhost:3000/rbac/files/anyfile/write \
     -H "Cookie: sessionToken=<alice-token>" \
     -d '{"content": "test"}'
   curl -X DELETE http://localhost:3000/rbac/files/anyfile/delete \
     -H "Cookie: sessionToken=<alice-token>"
   ```
   Expected: All succeed (200)

4. **Editor Limited Access** - Bob can read and write, but not delete
   ```bash
   curl -X GET http://localhost:3000/rbac/files/test.txt/read \
     -H "Cookie: sessionToken=<bob-token>"
   curl -X POST http://localhost:3000/rbac/files/test.txt/write \
     -H "Cookie: sessionToken=<bob-token>" \
     -d '{"content": "test"}'
   curl -X DELETE http://localhost:3000/rbac/files/test.txt/delete \
     -H "Cookie: sessionToken=<bob-token>"
   ```
   Expected: Read/Write succeed (200), Delete fails (403)

5. **Viewer Read-Only** - Charlie can only read files
   ```bash
   curl -X GET http://localhost:3000/rbac/files/test.txt/read \
     -H "Cookie: sessionToken=<charlie-token>"
   curl -X POST http://localhost:3000/rbac/files/test.txt/write \
     -H "Cookie: sessionToken=<charlie-token>" \
     -d '{"content": "test"}'
   curl -X DELETE http://localhost:3000/rbac/files/test.txt/delete \
     -H "Cookie: sessionToken=<charlie-token>"
   ```
   Expected: Only read succeeds (200), Write/Delete fail (403)

### ABAC Authorization Tests
6. **Department Match** - Bob (marketing) can access marketing files
   ```bash
   curl -X GET http://localhost:3000/abac/files/marketing_plan.txt/read \
     -H "Cookie: sessionToken=<bob-token>"
   ```
   Expected: Success (200)

7. **Clearance Level Test** - Charlie (clearance 1) cannot access top-secret files
   ```bash
   curl -X GET http://localhost:3000/abac/files/server_logs.txt/read \
     -H "Cookie: sessionToken=<charlie-token>"
   ```
   Expected: `{"error": "ABAC Forbidden due to attributes or time"}`

8. **Business Hours Test** - Non-admins cannot write outside business hours
   ```bash
   # Test at 8 PM (outside business hours)
   curl -X POST http://localhost:3000/abac/files/marketing_plan.txt/write \
     -H "Cookie: sessionToken=<bob-token>" \
     -d '{"content": "evening update"}'
   ```
   Expected: `{"error": "ABAC Forbidden due to attributes or time"}`

### Permission-Based Authorization Tests
9. **Granular Permission Check** - Eve has file:write but not file:delete
   ```bash
   curl -X DELETE http://localhost:3000/files/delete \
     -H "Cookie: sessionToken=<eve-token>" \
     -d '{"filename": "test.txt"}'
   ```
   Expected: `{"error": "Missing file:delete permission"}`

10. **Auditor Access** - Diana can only read files
   ```bash
   curl -X GET http://localhost:3000/rbac/files/audit_log.txt/read \
     -H "Cookie: sessionToken=<diana-token>"
   ```
   Expected: Success (200)

### Directory Operations Tests
11. **Directory Listing** - Users with dir:list permission can list contents
   ```bash
   curl -X GET http://localhost:3000/directories/list \
     -H "Cookie: sessionToken=<alice-token>"
   ```
   Expected: `{"files": ["marketing_plan.txt", "server_logs.txt"]}`

12. **Directory Access Denied** - Eve lacks dir:list permission
   ```bash
   curl -X GET http://localhost:3000/directories/list \
     -H "Cookie: sessionToken=<eve-token>"
   ```
   Expected: `{"error": "Missing dir:list permission"}`

### Security Tests
13. **Path Traversal Protection** - Attempt to access files outside data directory
   ```bash
   curl -X GET http://localhost:3000/rbac/files/../../../etc/passwd/read \
     -H "Cookie: sessionToken=<alice-token>"
   ```
   Expected: `{"error": "Path traversal detected"}`

14. **Session Expiration** - Expired session should be rejected
   ```bash
   # Wait 30 minutes for session to expire
   curl -X GET http://localhost:3000/rbac/files/test.txt/read \
     -H "Cookie: sessionToken=<expired-token>"
   ```
   Expected: `{"error": "Unauthorized. Please login."}`

15. **Invalid Request Body** - Missing required fields
   ```bash
   curl -X POST http://localhost:3000/rbac/files/test.txt/write \
     -H "Cookie: sessionToken=<alice-token>" \
     -d '{}'
   ```
   Expected: `{"error": "Missing required field: content"}`

16. **Invalid JSON** - Malformed request body
   ```bash
   curl -X POST http://localhost:3000/rbac/files/test.txt/write \
     -H "Cookie: sessionToken=<alice-token>" \
     -d 'invalid json'
   ```
   Expected: `{"error": "Invalid JSON in request body"}`

## Security Considerations

### Session Management
- Secure random session tokens using crypto.randomBytes()
- HttpOnly cookies to prevent XSS attacks
- In-memory session storage (for demo purposes)

### Authorization Layers
- **Authentication First**: All routes require valid session
- **Role Verification**: RBAC checks for role-based access
- **Attribute Validation**: ABAC checks for contextual access
- **Permission Granularity**: Fine-grained permission checks

### File System Security
- Operations restricted to data directory
- Path traversal protection
- Async operations to prevent blocking

## Development Notes

### Design Patterns
- **Middleware Pattern**: Session validation middleware
- **Strategy Pattern**: Multiple authorization strategies
- **Promise-based APIs**: Consistent async/await usage
- **Error Handling**: Comprehensive try-catch blocks

### Performance Considerations
- Non-blocking I/O operations
- Efficient session lookup
- Minimal memory footprint
- Scalable architecture

## Future Enhancements

- Database integration for user management
- JWT token implementation
- File encryption support
- Audit logging
- Rate limiting
- Multi-tenant support
- OAuth2 integration

## Contributing

1. Fork the repository
2. Create a feature branch
3. Implement your changes
4. Add tests for new functionality
5. Submit a pull request

## License

This project is for educational purposes to demonstrate authorization patterns and secure file system operations in Node.js.

## Educational Value

This project serves as a comprehensive learning resource for:
- Understanding different authorization models
- Implementing secure file operations
- Learning Node.js async patterns
- Building secure REST APIs
- Understanding session management
- Implementing middleware patterns

The codebase includes detailed comments and references to specific authorization concepts, making it an excellent reference for developers learning about access control systems.