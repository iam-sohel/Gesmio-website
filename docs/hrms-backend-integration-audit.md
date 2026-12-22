# Gesmio HRMS Integration Audit & Implementation Blueprint

**Audit date:** 2026-12-22  
**Repositories:** `iam-sohel/Gesmio-website` and `iam-sohel/Gesmio-Backend`  
**Scope:** Read-only source audit and integration planning. No application source code, backend schema, credentials, or production environment was changed.

## 1. Executive decision

Preserve the existing public corporate website and evolve the same Next.js application into a unified Gesmio platform with a protected HRMS area.

**Backend is the source of truth.** Spring Boot owns authentication, authorization, validation, workflow transitions, calculations, persistence, and audit logging. Next.js owns presentation, navigation, form interaction, and API orchestration only. Do not duplicate HR/business rules in TypeScript and do not ship mock HRMS data.

Current state:
- Backend has a substantial Spring Boot HRMS foundation and documents 16 functional areas.
- Website is a migrated Next.js/React/TypeScript corporate marketing site.
- No HRMS routes, authentication UI, API client, dashboard, or backend integration were found in the inspected website tree.
- Backend source has controllers/services/entities/repositories across the documented modules, but runtime readiness and every endpoint's business behavior have not yet been independently tested.
- Integration is therefore **not started**; this is not a criticism of the existing corporate site.

## 2. Repository baselines

### Gesmio-Backend
- Default branch: `main`
- Latest inspected commit: `1381d0f34c4675d6aff376c8e5cc53393cb3f9eb`
- Stack: Spring Boot 4.1.2, Java 21, Maven, Spring WebMVC, Spring Data JPA, Spring Security, OAuth2 Resource Server JWT, Jakarta Validation, PostgreSQL, Actuator, Springdoc OpenAPI.
- Database connection is supplied through `DB_URL`, `DB_USERNAME`, and `DB_PASSWORD`.
- JWT secret is supplied through `JWT_SECRET`; expiry defaults to 60 minutes.
- CORS origins are configured through `CORS_ALLOWED_ORIGINS`.
- The inspected recursive source tree contained 213 files, including Java source and build/config files.
- No backend `.github/workflows` CI workflow was present in that tree.
- The only inspected test class is a `@SpringBootTest contextLoads()` smoke test; no controller/security/workflow test suite was found in the tree.

### Gesmio-website
- Default branch: `main`
- Latest inspected merge commit: `680c5178425093e14bd3f8c85b98b7df46b23bb1`
- Stack: Next.js 16.5.0, React 19.3.1, TypeScript 5.9.3.
- Existing eight public sections: Hero, About, Products, Technology, Labs, Philosophy, Vision, Contact.
- Existing public layout mounts Navbar and Footer around the page.
- The inspected recursive tree contained 52 files.
- Existing frontend CI workflow runs typecheck, lint, and production build.
- `package.json` currently has no dedicated API/authentication client dependency.
- No HRMS route group, login route, API client, middleware, route handler, server action, or dashboard was found in the inspected tree.
- Existing corporate content is hardcoded in `src/data/homepage.ts`; that is appropriate for current static marketing content and should not be repurposed as HRMS data.

## 3. Backend module inventory and frontend mapping

The backend README documents the following modules and API families. Exact DTO fields, filters, and response envelopes must be generated from the actual controller/service contracts before implementing each screen.

| Backend area | Documented API family | Planned frontend surface |
|---|---|---|
| Authentication | `/api/v1/auth/**` | Login, current session, change password |
| Identity | `/api/v1/identity/**` | Admin user management |
| Authorization | `/api/v1/authorization/**` | Admin roles, permissions and assignments |
| Administration | `/api/v1/administration/**` | Admin platform settings |
| Audit | `/api/v1/audit/**` | Admin audit log viewer |
| Organization | `/api/v1/organization/**` | Departments and designations |
| Employees | `/api/v1/employees/**` | Employee directory, details, reporting and employment records |
| Recruitment | `/api/v1/recruitment/**` | HR recruitment pipeline, candidates, interviews and offers |
| Products | `/api/v1/products/**` | Product and product-team management |
| Projects | `/api/v1/projects/**` | Project, membership and milestone management |
| Tasks | `/api/v1/tasks/**` | Task board/list and assignments |
| Leave | `/api/v1/leave/**`, `/api/v1/me/leave-requests`, `/api/v1/manager/leave-requests/**` | Employee leave self-service and manager/HR approvals |
| Attendance | `/api/v1/attendance/**`, `/api/v1/me/attendance/**`, `/api/v1/manager/**` | Employee check-in/out, history, adjustment requests and reviews |
| Support | `/api/v1/support/**`, `/api/v1/me/support-tickets/**` | Employee tickets and HR/admin support management |
| Announcements | `/api/v1/announcements/**` | Company announcements and targeting |
| Documents | `/api/v1/documents/**` | Document metadata and permission administration |
| Notifications | `/api/v1/me/notifications/**` | Notification inbox, unread count, mark read |

Self-service endpoints documented by the backend:
- Leave requests, cancellation, and leave balances.
- Attendance check-in, check-out, history, and adjustment requests.
- Assigned tasks, projects, and task status changes.
- Support tickets and ticket comments.
- Notifications and unread count.

Approval endpoints documented:
- Pending leave requests and approve/reject decisions.
- Attendance adjustment decisions.

The backend README is the initial contract index, not a substitute for endpoint-by-endpoint DTO and authorization verification.

## 4. Verified security and behavior observations

### Authentication
- `POST /api/v1/auth/login` authenticates email/password and returns an access token, token type, expiry, and profile.
- `GET /api/v1/auth/me` returns user identity, roles, permissions, and linked employee identifiers when available.
- `POST /api/v1/auth/change-password` verifies the current password and writes a BCrypt hash.
- JWT is HS256, includes subject, email, roles, permissions, and optional employee ID.
- Backend checks account status before issuing a token.
- User password hash is marked write-only for JSON serialization.

### Role enforcement
- Documented roles: ADMIN, HR, MANAGER, EMPLOYEE.
- The inspected `SecurityConfig` uses URL matcher rules and coarse role gates.
- JWT authorities are derived from the `roles` claim.
- The initializer creates module/action permission records and assigns those permissions to ADMIN. No equivalent HR/MANAGER/EMPLOYEE permission assignment was visible in the inspected initializer.
- The inspected request authorization is based mainly on static role matchers; permission codes in the JWT are not visibly used as fine-grained endpoint authorization in this configuration.
- Backend authorization remains authoritative. Frontend role checks are only navigation/UI hints, never security controls.

### Self-service ownership
- Self-service controllers resolve the current employee using the authenticated user ID.
- Leave cancellation and attendance adjustment logic checks ownership in the service layer.
- Leave approval checks the reporting manager or privileged HR/admin role and prevents self-approval except for ADMIN.
- Attendance adjustment review prevents self-review except for ADMIN.

## 5. Verified gaps and risks to resolve before production HRMS

### B-01 — Database schema artifact was deleted
The current backend tree has no `database/schema.sql`, while README still instructs operators to run `database/schema.sql`. The latest inspected backend merge commit shows the 600-line schema file deleted. This is a documentation/deployment blocker for a clean environment.

**Action:** recover the authoritative schema from a trusted history/ERD or create versioned migrations after comparing the live Supabase schema. Do not run destructive schema changes or assume a fresh database.

### B-02 — Hibernate schema auto-update
`spring.jpa.hibernate.ddl-auto=update` is configured. This is risky as the production schema migration strategy because application startup can alter schema implicitly.

**Action:** inspect current database state and agree on versioned migration tooling/strategy. Never switch to `validate` or run migrations against production until schema compatibility has been proven.

### B-03 — Session records do not currently establish logout/revocation
Login stores a SHA-256 token hash and expiry in the sessions table. The inspected security filter chain validates JWT signatures/expiry as a stateless resource server; no logout endpoint or session revocation check was found in the inspected authentication/security path.

**Action:** design explicit logout/revocation semantics before exposing persistent browser sessions. A UI-only logout is not sufficient if a copied JWT remains valid.

### B-04 — Password reset and MFA are not complete workflows
Password-reset-token and MFA-credential entities/controllers/services exist as generic CRUD resources. The README explicitly lists password-reset email flow and MFA verification as not included.

**Action:** do not expose generic CRUD screens as a substitute for secure password reset or MFA enrollment/verification. Implement audited backend workflows first.

### B-05 — Login rate limiting is missing
The README lists login rate limiting as not included.

**Action:** add backend-side throttling/abuse protection before production authentication exposure.

### B-06 — Document upload/download is metadata-only
Document and candidate-document services use generic CRUD. README states actual file upload/download and Supabase Storage wiring are not included.

**Action:** implement signed/authorized upload and download flows, file type/size validation, ownership checks, and storage policy before showing upload controls.

### B-07 — In-app notifications only
The API exposes in-app notification list/read operations. README lists email notifications as not included.

**Action:** keep UI notification inbox limited to backend-supported in-app notifications; do not imply email delivery.

### B-08 — Authorization documentation/configuration needs reconciliation
README's per-resource access summary does not fully match the inspected URL matcher behavior in all areas. For example, some GET routes fall through to authenticated access while writes are role-restricted. Fine-grained permission enforcement is not evident in the inspected SecurityConfig.

**Action:** build a tested endpoint × HTTP method × role matrix before implementing role-specific navigation.

### B-09 — Test coverage and CI are insufficiently evidenced
The inspected backend tree has one context-load test and no backend CI workflow. The default context test requires live DB/environment configuration per README.

**Action:** add deterministic tests for authentication, authorization, CRUD validation, leave workflow, attendance workflow, self-service ownership, and audit behavior; add backend CI that does not depend on production credentials.

### B-10 — Runtime deployment configuration is not verified
Production API URL, deployed backend health, allowed CORS origins, hosting runtime, and secrets are not verified by this source audit.

**Action:** verify authorized development/staging environments before browser integration. Do not use production employee data for initial QA.

## 6. Recommended Next.js application structure

Preserve the existing public routes and public design. Add an isolated HRMS route group, for example:

```
src/
  app/
    (public)/
      page.tsx
      ...
    hrms/
      login/
        page.tsx
      employee/
        layout.tsx
        page.tsx
        leave/
        attendance/
        tasks/
        projects/
        support/
        notifications/
      manager/
        layout.tsx
        page.tsx
        approvals/
      hr/
        layout.tsx
        page.tsx
        employees/
        organization/
        recruitment/
        attendance/
        leave/
        announcements/
        documents/
      admin/
        layout.tsx
        page.tsx
        users/
        roles/
        permissions/
        settings/
        audit/
  components/
    hrms/
  lib/
    api/
    auth/
    permissions/
  types/
    api/
    hrms/
```

This is a proposed organization, not a claim that these routes already exist. Route grouping can be adapted to avoid changing current public URLs.

### Session and API boundary

Preferred direction: a server-side Next.js BFF/API proxy that stores the backend access token in a Secure, HttpOnly, SameSite cookie and forwards authenticated requests to Spring Boot using the Bearer token. Add CSRF/origin protection for state-changing cookie-authenticated requests, strict cookie lifetime, logout/revocation, and safe redirect handling.

This approach depends on the eventual hosting platform supporting Next.js server runtime/route handlers. Hosting has not yet been verified. If the current host only supports static export, hosting/runtime architecture must be resolved before selecting the session design.

Never put JWTs in localStorage/sessionStorage. Never expose backend secrets to client bundles. Never trust client-provided role/employee IDs for authorization.

## 7. Implementation sequence and gates

### Phase 0 — Backend contract and security closure
1. Produce a complete endpoint inventory from every controller, including HTTP method, path, request DTO, response DTO, pagination/filtering, status codes, and role requirements.
2. Reconcile README, SecurityConfig, service-level ownership checks, and permission model.
3. Resolve schema artifact/migration source.
4. Define logout/revocation and login rate-limit behavior.
5. Define password reset, MFA, document storage and notification scope.
6. Establish deterministic backend tests and CI.

**Gate:** signed-off endpoint/role matrix and known-good development API.

### Phase 1 — Frontend integration foundation
1. Create an isolated feature branch from current website main.
2. Add typed API contracts and a single server-side API client.
3. Add safe session/cookie handling and protected server-side route guards.
4. Add API error normalization, loading/empty/error states, pagination/filter helpers.
5. Keep existing public website behavior unchanged.

**Gate:** login/session integration tests and public-site regression pass.

### Phase 2 — Authentication and application shell
1. Login UI wired to real backend.
2. Current-user profile and role resolution from backend.
3. Employee/Manager/HR/Admin navigation shells.
4. Logout, expired-session handling, unauthorized/forbidden handling.

**Gate:** each role can only access backend-authorized routes and actions.

### Phase 3 — Employee self-service
Implement in this order using existing APIs:
1. Attendance check-in/out and history.
2. Leave balance, apply, list, cancel.
3. Tasks and task status.
4. Projects.
5. Support tickets/comments.
6. Notifications.

**Gate:** all data and workflow transitions verified against development backend.

### Phase 4 — Manager workflows
1. Pending leave approvals and decisions.
2. Attendance adjustment reviews.
3. Team/project/task surfaces only where API access supports them.

**Gate:** reporting-manager and self-approval rules verified.

### Phase 5 — HR operations
1. Employee directory/details and employment records.
2. Departments and designations.
3. Recruitment pipeline.
4. Leave policies and attendance administration.
5. Announcements and targeting.
6. Document metadata, only after storage upload/download is ready.

**Gate:** CRUD, validation, permissions, pagination and audit trails verified.

### Phase 6 — Admin operations
1. Users and password reset administration.
2. Roles, permissions and assignments.
3. Platform settings.
4. Audit log viewer.

**Gate:** admin-only access verified with negative tests for every other role.

### Phase 7 — Full QA and release readiness
- Desktop/tablet/mobile responsive QA.
- Keyboard accessibility and reduced motion.
- API contract tests and browser E2E for all four roles.
- Session expiry/logout/revocation tests.
- Cross-user data isolation and IDOR tests.
- Error handling, pagination, empty states and retry behavior.
- Public website regression and SEO checks.
- CI green; staging signoff; explicit production deployment approval.

## 8. Definition of done

A module is not complete merely because its page renders. It is complete only when:
- UI is bound to the real backend endpoint.
- Request/response DTOs match backend source.
- Backend validates and authorizes every action.
- No mock or hardcoded business data is used.
- Loading, empty, validation, forbidden, not-found and server-error states are handled.
- Pagination/filtering/sorting match backend conventions.
- Ownership and cross-user access are tested.
- Audit side effects are verified where applicable.
- Responsive and accessibility QA passes.

## 9. Verified findings vs open questions

### Verified findings
- Both repositories are accessible and their default branches are `main`.
- Backend is a substantial Spring Boot HRMS codebase, not an empty API skeleton.
- Backend README documents 16 functional areas and concrete endpoint families.
- Frontend is a public corporate Next.js site with eight sections.
- No frontend HRMS integration was found in the inspected source tree.
- Backend schema SQL was deleted in the latest inspected merge and is absent from the current tree.
- Backend config uses `ddl-auto=update`, JWT HS256, configurable CORS, and PostgreSQL environment variables.
- Login persists a token hash in a session table, but inspected security path did not reveal logout/revocation enforcement.
- Backend README explicitly lists rate limiting, MFA verification, password-reset email and file upload/download as incomplete.
- Backend automated test/CI coverage is not sufficient for production signoff.

### Open questions requiring environment/source verification
- Current Supabase schema state and authoritative migration history.
- Actual deployed backend URL, health, CORS configuration and staging availability.
- Production hosting platform and whether Next.js server runtime is supported.
- Full endpoint DTO/role matrix across all controllers and services.
- Whether any external mail/storage services have already been provisioned outside this repository.
- Actual role/user seed data in the development database.

## 10. Safety boundaries

- Do not modify either repository's `main` branch directly.
- Do not change live Supabase schema or data during audit.
- Do not expose credentials, JWT secrets, employee personal data, or production tokens.
- Do not delete legacy website files as part of HRMS integration.
- Do not merge or deploy without passing checks and explicit approval.
