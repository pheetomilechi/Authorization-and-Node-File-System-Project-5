Authorization Research

#Authorization Models
Authorization determines what an authenticated user is allowed to do. It answers the question: "Now that I
know who you are, what are you permitted to access?" Below is a detailed guide for each authorization
model you need to research and document. Use this as a foundation for your research document, expanding
each section with your own analysis and examples

Role-Based Access Control (RBAC)
What is it?
Role-Based Access Control (RBAC) is an authorization model where permissions are assigned to roles, and
users are assigned to those roles. Instead of managing permissions for each individual user, you define a set
of roles (e.g., "admin", "editor", "viewer") and grant specific permissions to each role. When a user tries to
access a resource, the system checks which role the user belongs to and then checks whether that role has the
required permission. This indirect approach means that adding or removing a user from a role automatically
grants or revokes all the permissions associated with that role, making bulk permission management
straightforward.

When should it be used?
RBAC is most effective in systems where users have clearly defined job functions that do not change
frequently. It works well for organizations with structured hierarchies, such as corporate enterprise systems,
hospital management platforms, school administration software, and content management systems (CMS). If
your application has well-defined groups of users who perform similar sets of actions, RBAC is the natural
choice. It is less suitable for highly dynamic environments where permissions need to be fine-grained and
context-dependent, such as document-sharing platforms where the owner of each resource controls access
individually.

How does it work? (Technical Flow)
The RBAC authorization flow follows these steps: (1) A user logs in and the system identifies their role(s).
(2) The user makes a request to access a resource or perform an action. (3) The system looks up the
permissions associated with the user's role. (4) If the required permission is in the role's permission set,
access is granted; otherwise, it is denied. In code, this typically looks like a mapping: roles = { admin:
["read", "write", "delete"], editor: ["read", "write"], viewer: ["read"] }. When a user with the "editor" role
attempts to delete a file, the system checks if "delete" is in editor's permissions, finds it is not, and returns a
403 Forbidden response.
Advantages vs Disadvantages
Advantages
Simple to understand and implement
Easy to audit - just check role assignments
Disadvantages
Role explosion in large systems (too many roles)
Coarse-grained - hard to express fine permissions
Adding/removing users from roles is trivial
Well-supported by frameworks and databases
Cannot easily handle context-specific rules
Role hierarchy management can become complex
Reduces administrative overhead significantly
Users may need multiple roles causing conflicts

Real-World Examples
Linux/Unix file permissions: The traditional owner/group/other model is a simple form of RBAC. The group
acts as a role, and read/write/execute permissions are assigned to each group. AWS IAM: Amazon Web
Services Identity and Access Management uses roles extensively. You attach policies (permission sets) to
roles, and then assign users or services to those roles. For example, an EC2 instance might assume a role that
grants it read access to an S3 bucket

    Attribute-Based Access Control (ABAC)
What is it?
Attribute-Based Access Control (ABAC) is an authorization model that evaluates access decisions based on
attributes (characteristics or properties) of the user, the resource, the action, and the environment. Instead of
relying on static roles, ABAC uses a policy engine that examines multiple data points to make a decision. For
example, a policy might say: "Allow access if the user's department is Finance AND the resource
classification is Internal AND the current time is between 9 AM and 5 PM AND the user's IP is in the
corporate range." This makes ABAC far more flexible and context-aware than RBAC, but also more
complex to design and maintain.
When should it be used?
ABAC is ideal for complex environments where access decisions depend on multiple contextual factors. It
excels in cloud-native applications, multi-tenant SaaS platforms, healthcare systems (where HIPAA
compliance requires context-aware access), and financial systems with regulatory requirements. Use ABAC
when you need to enforce rules like "Only managers in the HR department can view employee salary data,
and only during business hours from approved IP addresses." If your system only needs simple role checks,
RBAC is likely sufficient and ABAC would be overengineering.

How does it work? (Technical Flow)
The ABAC flow involves four categories of attributes: Subject attributes (user properties like role,
department, clearance_level), Resource attributes (file properties like file_type, file_owner, classification),
Action attributes (what the user wants to do: read, write, delete), and Environment attributes (contextual
properties like time_of_day, ip_range, location). When a request arrives, the policy engine collects all
relevant attributes, evaluates them against a set of predefined rules (policies), and returns an allow or deny
decision. In code, this might look like a function that takes all attributes as input and returns a boolean:
function evaluateAccess(userAttrs, resourceAttrs, envAttrs) { return policies.some(p => p.matches(userAttrs,
resourceAttrs, envAttrs)); }

Advantages vs Disadvantages
Highly flexible and context-aware
Can express very fine-grained rules
Complex to design and test
Performance overhead for policy evaluation
Scales well with dynamic environments
Reduces need for many roles
Hard to audit and debug decisions
Policy conflicts can cause unexpected denials
Supports regulatory compliance well
Requires sophisticated policy management tools

Real-World Examples
XACML (eXtensible Access Control Markup Language): This is an industry-standard language for defining
ABAC policies. It is used in enterprise systems to define complex access rules. Google Cloud IAM
Conditions: Google's cloud platform supports ABAC-style conditions in IAM policies, allowing you to
specify time-based, IP-based, or resource-based conditions alongside role assignments. For instance, you can
create a policy that grants a user the Storage Object Viewer role only if the request comes from a specific IP
range.

    Permission-Based Authorization
What is it?
Permission-Based Authorization is a model where individual permissions (sometimes called capabilities or
privileges) are granted directly to users or resources. Unlike RBAC, where permissions are grouped under
roles, this model treats each permission as a discrete, atomic unit. Common permission names follow a
"resource:action" pattern, such as "file:read", "file:write", "file:delete", "file:share", "dir:create", "dir:delete",
and "dir:list". Users can be granted any combination of these permissions independently. This is the most
granular approach to authorization and serves as the foundation upon which RBAC and ABAC are often
built.

When should it be used?
Permission-Based Authorization is useful in systems where you need very fine-grained control over what
each user can do. It is commonly found in content management systems, file sharing platforms (like Google
Drive or Dropbox), and APIs that need granular scope management (like OAuth2 scopes). It is also the
building block for RBAC: in a typical implementation, roles are simply named collections of permissions.
Use this approach when you have a relatively small number of users or when permissions need to be assigned
on a per-user basis rather than per-role.

How does it work? (Technical Flow)
In code, permissions are stored as an array or Set associated with each user. When a user attempts an action, the system checks whether the required permission string exists in the user's permission set. For example: user.permissions = new Set(["file:read", "file:write", "dir:list"]); then checking access becomes a simple set
lookup: if (user.permissions.has("file:delete")) { allow } else { deny }. This approach is fast (O(1) lookup with Sets) and straightforward. For the project, you will define the following granular permissions: file:read, file:write, file:delete, file:share, dir:create, dir:delete, and dir:list.

Real-World Examples
Google Drive Sharing: When you share a Google Doc, you choose whether the recipient can be a Viewer
(file:read), Commenter (file:read + limited file:write), or Editor (file:read + file:write + file:delete). Linux
ACLs (Access Control Lists): Beyond the basic owner/group/other model, Linux supports ACLs that allow
you to grant specific permissions (read, write, execute) to specific users on a per-file basis. OAuth2 Scopes:
When you grant an application access to your Google account, you approve specific scopes like "read your email" or "view your calendar," which are essentially permission tokens.

    Policy-Based Authorization
What is it?
Policy-Based Authorization is a model where access decisions are governed by explicitly defined policies, which are rules written in a specific format or language. Policies specify what conditions must be met for an action to be allowed. They can range from simple boolean expressions to complex logical statements involving AND, OR, and NOT operators across multiple conditions. Unlike RBAC (which is role-centric) or ABAC (which is attribute-centric), Policy-Based Authorization is rule-centric. The focus is on defining rules that can be evaluated independently, composed together, and modified without changing application code.

When should it be used?
Policy-Based Authorization is ideal for applications where access rules change frequently and need to be updated without redeploying the application. It is widely used in enterprise environments, cloud platforms, and microservices architectures. Examples include Kubernetes admission policies, AWS IAM policies (which are JSON documents specifying allowed/denied actions on specific resources under specific
conditions), and API gateway rate-limiting policies. Use this approach when you need to externalize authorization logic from your business code, enabling non-developers (like security teams) to modify rules without touching the codebase.

How does it work? (Technical Flow)
Policies are typically stored as structured objects (JSON-like in JavaScript). Each policy contains: a target (what resource/action it applies to), a condition (the logical expression to evaluate), and an effect (allow or deny). When a request arrives, the policy engine iterates through all applicable policies, evaluates each condition against the request context, and combines the results (usually "deny overrides" - if any policy denies, access is denied regardless of allows). In code, this might look like: policies = [{ resource: "file:*", role: "admin", effect: "allow" }, { resource: "file:confidential", role: "viewer", effect: "deny" }]. The engine checks each policy in order and applies the matching effect.

Real-World Examples
AWS IAM Policies: AWS policies are JSON documents that specify Actions, Resources, and Conditions. A
policy like { "Effect": "Allow", "Action": "s3:GetObject", "Resource": "arn:aws:s3:::my-bucket/*",
"Condition": { "IpAddress": { "aws:SourceIp": "192.168.1.0/24" } } } grants read access to objects in a bucket only from a specific IP range. Kubernetes: Uses admission controllers and OPA (Open Policy Agent) to enforce policies on pod creation, network access, and resource quotas.

    Discretionary Access Control (DAC)
What is it?
Discretionary Access Control (DAC) is an authorization model where the owner of a resource has the discretion to determine who can access it and what level of access they have. The key word is "discretionary"- the owner decides. In a DAC system, each resource has an Access Control List (ACL) that specifies which users or groups have which permissions on that resource. The owner can add or remove entries from the ACL at any time. This is the model used by most common operating systems for file permissions.

When should it be used?
DAC is appropriate in collaborative environments where resource owners need to manage their own access controls. Examples include shared document repositories, team wikis, cloud file storage (Dropbox, Google Drive), and any system where users create their own content and want to control who can see or modify it.
DAC is not suitable for environments with strict security requirements (like military or healthcare) because it relies on the owner's judgment, which may be inconsistent or overly permissive.

How does it work? (Technical Flow)
Each resource maintains an ACL - a list of entries where each entry maps a user or group to a set of permissions. When user U tries to perform action A on resource R, the system checks R's ACL: if there is an entry for U that includes A, access is granted. If no entry exists for U, access is typically denied (though some systems fall back to default permissions). The owner can modify the ACL at any time. In code: file.acl = { "alice": ["read", "write"], "bob": ["read"] }. When alice tries to delete, the system checks file.acl["alice"]and does not find "delete", so access is denied.

Real-World Examples
Unix/Linux file permissions: The basic chmod/chown system is a simplified DAC model. The file owner can
set permissions for user, group, and others. NTFS Permissions (Windows): Windows file systems support
detailed ACLs where owners can grant or deny specific permissions (Read, Write, Modify, Delete) to specific users or groups. Google Drive / SharePoint: Both allow document owners to share files with specific people and control their permission levels (Viewer, Editor, Owner).

    Mandatory Access Control (MAC)
What is it?
Mandatory Access Control (MAC) is the most restrictive authorization model. In MAC, access decisions are
enforced by the system based on security labels (classifications) assigned to both subjects (users) and objects
(resources). The system administrator defines the security policy, and users cannot override it - this is why it
is called "mandatory." The most common implementation is the Bell-LaPadula model, which has two core
principles: "No Read Up" (a user cannot read resources classified higher than their clearance) and "No Write
Down" (a user cannot write to resources classified lower than their clearance). This ensures that sensitive
information does not flow to less secure levels.

When should it be used?
MAC is used in environments with the highest security requirements: military and defense systems,
intelligence agencies, classified government networks, and certain healthcare and financial systems handling
extremely sensitive data. SELinux (Security-Enhanced Linux) implements MAC on top of standard Linux
DAC, providing an additional layer of security. MAC is generally overkill for typical web applications
because it is complex to configure and can be very restrictive, but it is invaluable for systems where data
leakage could have severe consequences.


How does it work? (Technical Flow)
Both users and resources are assigned security labels (e.g., "Top Secret", "Secret", "Confidential",
"Unclassified"). When a user tries to access a resource, the system compares their clearance level with the
resource's classification. Under the Bell-LaPadula model: for reads, the user's clearance must be >= the
resource's classification (can read same level or lower). For writes, the user's clearance must be <= the
resource's classification (can only write to same level or higher). In code: clearanceLevels = { "unclassified":
0, "confidential": 1, "secret": 2, "top_secret": 3 }. Then: if (action === "read" && user.clearance >=
resource.classification) allow. This prevents both unauthorized reading of secrets and unauthorized
downgrading of information.

Real-World Examples
SELinux (Security-Enhanced Linux): Developed by the NSA, SELinux implements MAC policies that restrict what processes can do beyond standard Unix permissions. Multi-Level Security (MLS) systems:
Used by military and government agencies, MLS systems enforce strict data classification boundaries. iOS App Sandboxing: Apple's iOS uses a form of MAC to restrict what apps can access (photos, contacts, location) - users cannot override these restrictions, they can only grant or deny permissions as prompted by the system.

