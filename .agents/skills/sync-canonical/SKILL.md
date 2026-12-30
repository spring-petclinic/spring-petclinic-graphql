---
name: sync-canonical
description: >-
  Synchronize and modernize the spring-petclinic-graphql repository with the official
  canonical spring-projects/spring-petclinic repository. Use this skill whenever the user
  asks to sync domain entities, validations, Spring Boot / PostgreSQL / Maven Wrapper
  versions, or build hygiene from canonical PetClinic, or modernize the GraphQL backend,
  React frontend, custom GraphiQL, and Playwright E2E stack.
---

# Synchronize with Canonical Spring Petclinic (`sync-canonical`)

This skill guides you through synchronizing `spring-petclinic-graphql` with the official [spring-projects/spring-petclinic](https://github.com/spring-projects/spring-petclinic) repository (`canonical`) while preserving all Spring for GraphQL, JWT Security, PostgreSQL/Flyway, React/Apollo frontend, custom GraphiQL, and Playwright E2E invariants established by the maintainers.

## Context & Goal

Unlike Thymeleaf-based forks, `spring-petclinic-graphql` is a **4-module full-stack showcase** (`backend`, `petclinic-graphiql`, `frontend`, `e2e-tests`) whose JPA domain entities (`backend/.../model/`) and Maven/Docker/Postgres baseline originate from canonical `spring-petclinic`. Because the repository layout and git history diverge from `canonical/main` (multi-module root POM, single `model/` package, no Thymeleaf/Bootstrap/i18n layer), **do not run a raw `git merge canonical/main`**. Instead, selectively inspect and port version/build/domain improvements from `canonical/main`.

---

## Step-by-Step Workflow

### 1. Prepare Remotes and Branch

1. Verify git remotes (`upstream` → `spring-petclinic/spring-petclinic-graphql`, `canonical` → `spring-projects/spring-petclinic`):
   ```bash
   git remote -v
   ```
   If `canonical` is missing, add it:
   ```bash
   git remote add canonical https://github.com/spring-projects/spring-petclinic.git
   ```
2. Fetch the latest commits:
   ```bash
   git fetch --multiple canonical upstream origin
   ```
3. Inspect what changed in `canonical/main`:
   ```bash
   git log canonical/main -n 20 --oneline
   git show canonical/main:pom.xml
   git show canonical/main:docker-compose.yml
   git show canonical/main:.mvn/wrapper/maven-wrapper.properties
   ```
4. Create a dedicated feature branch from `upstream/main`:
   ```bash
   git checkout -b feature/sync-spring-boot-<version> upstream/main
   ```

---

### 2. Canonical-to-GraphQL File Mapping

Compare and selectively port improvements using this mapping:

| Canonical (`spring-projects/spring-petclinic`) | This Repo (`spring-petclinic-graphql`) |
| --- | --- |
| `pom.xml` (Spring Boot parent, plugins, Java/Maven enforcer, JaCoCo, `build-info`) | `backend/pom.xml` (keep root `pom.xml` multi-module) |
| `mvnw`, `mvnw.cmd`, `.mvn/wrapper/maven-wrapper.properties` | Same paths at repo root (`only-script`, no binary `maven-wrapper.jar`) |
| `docker-compose.yml` (`postgres:<version>`) | `docker-compose.yml`, `docker-compose-petclinic.yml`, `PetClinicTestDbConfiguration.java` (`postgres:<version>-alpine`) |
| `src/main/java/.../model/{BaseEntity,NamedEntity,Person}.java` | `backend/src/main/java/.../model/{BaseEntity,NamedEntity,Person}.java` |
| `src/main/java/.../owner/{Owner,Pet,PetType,PetValidator,Visit}.java` | `backend/src/main/java/.../model/{Owner,Pet,PetType,PetValidator,Visit}.java` |
| `src/main/java/.../vet/{Specialty,Vet}.java` | `backend/src/main/java/.../model/{Specialty,Vet}.java` |
| `src/test/java/.../model/ValidatorTests.java` | `backend/src/test/java/.../model/ValidatorTests.java` |
| `src/test/java/.../owner/PetValidatorTests.java` | `backend/src/test/java/.../model/PetValidatorTests.java` |

---

### 3. Preserve `spring-petclinic-graphql` Invariants & Known Pitfalls

When porting upstream upgrades, strictly preserve these invariants and watch for these battle-tested pitfalls:

#### A. Code Style & Build Hygiene
- **4-space indentation**: Respect `backend/.editorconfig` (`indent_style = space`, `indent_size = 4`). Do **not** apply canonical's tab-based `spring-javaformat` plugin across the repo.
- **Maven-only**: Do not copy Gradle files (`build.gradle`, `gradlew`, etc.) from `canonical/main`.
- **Spring Boot Maven Plugin `workingDirectory`**: Keep `<workingDirectory>${session.executionRootDirectory}</workingDirectory>` in `backend/pom.xml` so `./mvnw spring-boot:run -pl backend` automatically discovers the root `docker-compose.yml`.
- **Spring Boot 4+ modular starters**: Keep `spring-boot-starter-webmvc`, `spring-boot-starter-flyway` + `flyway-database-postgresql`, `spring-boot-starter-security-oauth2-resource-server`, `spring-boot-starter-graphql`, `spring-boot-starter-websocket`, and `*-test` starters (`spring-boot-starter-webflux` in `test` scope for `ReactorNettyWebSocketClient` in `VisitSubscriptionTest`).

#### B. JPA Domain & Schema Pitfalls
- **Single `model` package**: Keep all entities in `org.springframework.samples.petclinic.model` (do not move them to `owner/` or `vet/`).
- **Bidirectional JPA relations**: Preserve `Owner.pets` (`mappedBy = "owner"`, `addPet` calling `pet.setOwner(this)`), `Pet.owner`, `Pet.visits` (`mappedBy = "pet"`), `Visit.pet`, and `Visit.vetId` — GraphQL resolvers depend on them.
- **International phone numbers (`Owner.telephone`)**: **NEVER** copy canonical's `@Pattern(regexp = "\\d{10}")` onto `Owner.telephone`! `V100_2__fill_db.sql` seeds 90+ international owners (e.g. `+33 6 12 34 56 78`, `+1 (555) 123-4567`). Keep `@NotBlank` + `@Size(max = 128)` matching `V100_1__create_schema.sql` (`telephone VARCHAR(128)`, `city VARCHAR(255)`).
- **No deprecated Spring comparators**: Keep standard Java `Comparator.comparing(...)` sorting in `Owner`, `Pet`, and `Vet` instead of Spring's deprecated `PropertyComparator` / `MutableSortDefinition`.

#### C. GraphQL, Spring Security, and Spring Data Pitfalls
- **Custom `Date` scalar (`DateCoercing`)**: Implement the `GraphQLContext` + `Locale` `Coercing` methods (`yyyy/MM/dd`) required by `graphql-java` 26+.
- **Strict `Int` coercion in `graphql-java` 26+**: HTML `<select>` / `<select multiple>` controls return string values; frontend forms must explicitly coerce numeric IDs with `Number(...)` / `parseInt(...)` before sending `Int` / `[Int!]!` GraphQL variables (e.g. `AddVetForm.tsx`, `EditPetForm.tsx`, `NewVisitForm.tsx`).
- **Relay `OffsetScrollPosition` semantics**: Since Spring Data 3.3+/4.0, `ScrollPosition.offset(k)` resumes *after* index `k` (`O_0` = `"T18w"`, `O_1` = `"T18x"`, `O_2` = `"T18y"`, `O_3` = `"T18z"`).
- **Spring Security 7 JWT**: Keep `new DaoAuthenticationProvider(userDetailsService)` with `PasswordEncoderFactories.createDelegatingPasswordEncoder()` (supporting `{noop}joe` / `{noop}susi` from Flyway seed data), `BearerTokenResolver.setAllowUriQueryParameter(true)` for WebSocket `?access_token=`, and `spring.graphql.http.path=/graphql` + `spring.graphql.websocket.path=/graphqlws`.

#### D. PostgreSQL, Nginx WebSockets, GraphiQL & Playwright CI Pitfalls
- **PostgreSQL ICU locale on Alpine**: Always keep `POSTGRES_INITDB_ARGS=--locale-provider=icu --icu-locale=en` in `docker-compose.yml`, `docker-compose-petclinic.yml`, and `PetClinicTestDbConfiguration.java` when bumping `postgres:*-alpine`, so case-insensitive sorting (`da Silva` vs `Davis`) stays deterministic on Alpine/musl.
- **Nginx WebSocket `Host` header**: Always keep `proxy_set_header Host $http_host;` (never `$host`, which strips the port!) in `frontend/docker/nginx.conf`, otherwise Spring rejects `/graphqlws` WebSocket handshakes on non-default ports (`3090`) and breaks live `onNewVisit` subscriptions in Docker Compose E2E tests.
- **Embedded GraphiQL bundle**: After any `petclinic-graphiql` upgrade, run `pnpm build && pnpm copy-to-backend` to refresh `backend/src/main/resources/ui/graphiql/`. Note that GraphiQL 3.9+ may either execute the operation under the cursor directly or open the operation picker menu, so `e2e-tests/tests/graphiql.spec.ts` handles both deterministically.
- **Playwright & Ubuntu CI runners**: Keep `@playwright/test` up to date so `playwright install --with-deps` supports the current `ubuntu-latest` GitHub Actions runner (e.g. Ubuntu 26.04) and modern macOS.

---

### 4. Verification Checklist

Run all checks before pushing or opening a PR:

1. **Backend (Maven + Testcontainers PostgreSQL)**:
   ```bash
   ./mvnw -B verify -pl backend
   ```
2. **Custom GraphiQL**:
   ```bash
   cd petclinic-graphiql && pnpm install && pnpm lint && pnpm build && pnpm copy-to-backend
   ```
3. **React Frontend**:
   ```bash
   cd frontend && pnpm install && pnpm codegen && pnpm run check && pnpm build
   ```
4. **End-to-End Playwright Suite** (with backend on `9977` and frontend on `3080`, or Docker Compose on `3091`/`3090`):
   ```bash
   cd e2e-tests && pnpm install && pnpm exec playwright test --project chromium
   ```
