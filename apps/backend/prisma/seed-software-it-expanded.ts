import { PrismaClient } from '@prisma/client';
import { createHash } from 'crypto';

const prisma = new PrismaClient();

function contentHash(text: string): string {
  return createHash('sha256')
    .update(text.trim().toLowerCase().replace(/\s+/g, ' '))
    .digest('hex');
}

async function main() {
  console.log('Seeding expanded Software & IT interview datasets (DS01–DS05 + Flexible Rubrics)...');
  console.log('Governance invariant: all curated entries stay VALIDATED (never auto-APPROVED).');

  // =========================================================================
  // 1. DS01 — Role Competencies (Software & IT Wave 1, Wave 1.5, Wave 2)
  // =========================================================================
  const ds01Records = [
    {
      roleId: 'qa_software_tester',
      roleName: 'QA / Software Tester',
      careerStage: 'INTERNSHIP' as const,
      competencyId: 'COMP-QA-TEST-DESIGN',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Design manual test cases, apply boundary value and equivalence partitioning, execute regression checklists, and write reproducible bug reports with clear severity/priority.',
      requiredSkillsJson: ['Test Case Design', 'Boundary Value Analysis', 'Bug Reporting', 'Web DevTools', 'SQL Verification'],
      skillLevel: 'FOUNDATIONAL',
      sourceRefsJson: [{ title: 'ISTQB Certified Tester Foundation Level (CTFL) v4.0', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'qa_software_tester',
      roleName: 'QA / Software Tester',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-QA-AUTOMATION-API',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Validate REST APIs with negative and security test cases, stabilize automated E2E suites (Playwright/Cypress), and partner with developers on root-cause triage.',
      requiredSkillsJson: ['API Testing', 'Playwright/Cypress', 'CI/CD Regression', 'Defect Triage', 'HTTP Status Validation'],
      skillLevel: 'INTERMEDIATE',
      sourceRefsJson: [{ title: 'ISTQB CTFL v4.0 & OWASP Web Security Testing Guide', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'frontend_developer',
      roleName: 'Frontend Developer',
      careerStage: 'JUNIOR' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Build accessible, responsive TypeScript/React interfaces, diagnose unnecessary re-renders, optimize Core Web Vitals, and defend against client-side XSS/CSRF vulnerabilities.',
      requiredSkillsJson: ['React', 'TypeScript', 'Web Accessibility (WCAG)', 'Performance Profiling', 'Browser Security'],
      skillLevel: 'INTERMEDIATE',
      sourceRefsJson: [{ title: 'MDN Web Docs & React Official Documentation', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'backend_developer',
      roleName: 'Backend Developer',
      careerStage: 'JUNIOR' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Design idempotent REST APIs, tune PostgreSQL indexes and ACID transactions, implement Redis caching safely, and enforce PDPA-compliant logging and authentication.',
      requiredSkillsJson: ['REST API Design', 'PostgreSQL Indexing', 'Redis Caching', 'Async Queues', 'OWASP API Security'],
      skillLevel: 'INTERMEDIATE',
      sourceRefsJson: [{ title: 'PostgreSQL 16 Official Docs, RFC 9110 & OWASP API Security Top 10', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'full_stack_developer',
      roleName: 'Full Stack Developer',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-FS-E2E-DELIVERY',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Deliver end-to-end web features across React/Next.js frontend, NestJS/Node.js APIs, and relational databases while maintaining shared DTO contracts and automated tests.',
      requiredSkillsJson: ['TypeScript', 'Next.js/React', 'Node.js/NestJS', 'PostgreSQL', 'REST Contracts', 'Docker'],
      skillLevel: 'INTERMEDIATE',
      sourceRefsJson: [{ title: 'O*NET 15-1252.00 Software Developers & ESCO Web Developer', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'full_stack_developer',
      roleName: 'Full Stack Developer',
      careerStage: 'JUNIOR' as const,
      competencyId: 'COMP-FS-ARCH-TRADEOFFS',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Evaluate architectural trade-offs across state management, caching, database normalization, and deployment observability under real sprint and resource constraints.',
      requiredSkillsJson: ['System Design Basics', 'API Versioning', 'CI/CD', 'Performance Debugging', 'Security Hygiene'],
      skillLevel: 'INTERMEDIATE',
      sourceRefsJson: [{ title: 'O*NET 15-1252.00 Software Developers', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'devops_cloud_junior',
      roleName: 'Junior DevOps / Cloud Engineer',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-DEVOPS-CI-DOCKER',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Containerize services with Docker, maintain reproducible CI/CD pipelines, monitor service health and logs, and manage secrets safely without hardcoding credentials.',
      requiredSkillsJson: ['Docker & Compose', 'CI/CD Pipelines', 'Linux Basics', 'Secrets Management', 'Logging & Healthchecks'],
      skillLevel: 'FOUNDATIONAL',
      sourceRefsJson: [{ title: 'Docker Official Documentation & Twelve-Factor App', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'data_it_analyst',
      roleName: 'Junior Data / IT Analyst',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-DATA-SQL-QUALITY',
      knowledgeScope: 'ROLE_SPECIFIC' as const,
      jobDescription:
        'Write accurate analytical SQL queries, detect missing/duplicate data anomalies, validate business metrics without fabricating figures, and document data lineage.',
      requiredSkillsJson: ['SQL Window Functions', 'Data Quality Checks', 'Schema Validation', 'Python/Pandas', 'Data Privacy'],
      skillLevel: 'FOUNDATIONAL',
      sourceRefsJson: [{ title: 'O*NET 15-2051.00 Data Scientists / IT Analysts', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'frontend_developer',
      roleName: 'Frontend Developer',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeScope: 'SHARED_CORE' as const,
      jobDescription:
        'Collaborate effectively with designers, backend engineers, and QA; respond constructively in code reviews; and escalate scope or security risks transparently.',
      requiredSkillsJson: ['Code Review', 'Git Workflow', 'Technical Communication', 'Requirement Clarification'],
      skillLevel: 'FOUNDATIONAL',
      sourceRefsJson: [{ title: 'U.S. OPM Structured Interviewing Competencies', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      roleId: 'backend_developer',
      roleName: 'Backend Developer',
      careerStage: 'ENTRY_LEVEL' as const,
      competencyId: 'COMP-SHARED-ETHICS-PDPA',
      knowledgeScope: 'SHARED_CORE' as const,
      jobDescription:
        'Protect personal data under PDPA, prevent PII leakage in logs/exports, disclose production incidents honestly, and resist pressure to bypass critical security controls.',
      requiredSkillsJson: ['PDPA Compliance', 'PII Redaction', 'Incident Disclosure', 'Professional Ethics'],
      skillLevel: 'FOUNDATIONAL',
      sourceRefsJson: [{ title: 'Thailand PDPA B.E. 2562 & OWASP Logging Cheat Sheet', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
  ];

  for (const r of ds01Records) {
    await prisma.interviewRoleCompetency.upsert({
      where: {
        roleId_competencyId_careerStage_version: {
          roleId: r.roleId,
          competencyId: r.competencyId,
          careerStage: r.careerStage,
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        ...r,
        version: '1.0.0',
        lifecycleStatus: 'VALIDATED',
      },
    });
  }

  // =========================================================================
  // 2. DS02 — Technical Knowledge (Software & IT EN + TH)
  // =========================================================================
  const ds02Records = [
    {
      knowledgeId: 'KN-FE-EVENTLOOP-001',
      topicDomain: 'JavaScript Event Loop, Microtasks & Async Rendering',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['frontend_developer', 'full_stack_developer'],
      competencyId: 'COMP-FE-PERF-A11Y',
      locale: 'en',
      summary:
        'JavaScript executes on a single main thread using a call stack, Web APIs, microtask queue (Promises/queueMicrotask), and macrotask queue (setTimeout/DOM events). Long synchronous tasks block browser paint and user input.',
      keyConceptsJson: ['Call Stack', 'Microtask vs Macrotask priority', 'Non-blocking async/await', 'Main-thread blocking & INP'],
      misconceptionsJson: ['Thinking setTimeout(fn, 0) executes before resolved Promises', 'Assuming async/await runs code on a separate CPU thread'],
      sourceRefsJson: [{ title: 'MDN Web Docs — Event Loop & Concurrency Model', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-FE-A11Y-001',
      topicDomain: 'Web Accessibility (WCAG 2.1) & Semantic HTML',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['frontend_developer', 'full_stack_developer', 'qa_software_tester'],
      competencyId: 'COMP-FE-PERF-A11Y',
      locale: 'en',
      summary:
        'Semantic elements (<button>, <nav>, <main>, <label>) provide built-in keyboard navigation and screen-reader semantics. ARIA attributes supplement semantics only when native HTML cannot express the widget.',
      keyConceptsJson: ['Semantic HTML', 'Keyboard focus management', 'Color contrast ratio (4.5:1)', 'aria-label & aria-live'],
      misconceptionsJson: ['Using <div onClick> instead of <button> without keyboard handlers', 'Adding redundant ARIA roles everywhere'],
      sourceRefsJson: [{ title: 'W3C WCAG 2.1 & MDN Accessibility Guide', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-FE-RENDER-TH-001',
      topicDomain: 'การจัดการ State และการลด Re-render ที่ไม่จำเป็นใน React',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['frontend_developer', 'full_stack_developer'],
      competencyId: 'COMP-FE-PERF-A11Y',
      locale: 'th',
      summary:
        'การวาง State ใกล้จุดที่ใช้งาน (State Colocation), การแยก Context ที่เปลี่ยนแปลงบ่อยออกจากค่าคงที่, การใช้คีย์ (key) ที่เสถียรใน list และการวัดผลด้วย React DevTools Profiler ก่อนใช้ useMemo/useCallback ช่วยลด re-render ได้ตรงจุด',
      keyConceptsJson: ['State Colocation', 'React DevTools Profiler', 'Stable list keys', 'Derived state แทน useEffect ซ้ำซ้อน'],
      misconceptionsJson: ['ใส่ useMemo/useCallback ทุกฟังก์ชันโดยไม่วัดผล', 'ใช้ array index เป็น key ในรายการที่มีการเพิ่ม/ลบ/เรียงใหม่'],
      sourceRefsJson: [{ title: 'React Official Documentation — Managing State & Performance', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-BE-PG-INDEX-001',
      topicDomain: 'PostgreSQL Indexing, Composite Indexes & EXPLAIN ANALYZE',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer', 'data_it_analyst'],
      competencyId: 'COMP-BE-RELIABILITY-DB',
      locale: 'en',
      summary:
        'B-Tree indexes accelerate equality and range queries following the leftmost prefix rule. Over-indexing slows INSERT/UPDATE/DELETE and consumes RAM/disk; always verify query plans with EXPLAIN (ANALYZE, BUFFERS).',
      keyConceptsJson: ['B-Tree leftmost prefix', 'Composite index column order', 'EXPLAIN ANALYZE vs Seq Scan', 'Write amplification trade-off'],
      misconceptionsJson: ['Indexing every column makes a database universally faster', 'Index works automatically on leading-wildcard LIKE %abc'],
      sourceRefsJson: [{ title: 'PostgreSQL 16 Official Documentation — Chapter 11 Indexes', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-BE-CACHE-001',
      topicDomain: 'Redis Caching Patterns, TTL & Cache Invalidation',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer'],
      competencyId: 'COMP-BE-RELIABILITY-DB',
      locale: 'en',
      summary:
        'Cache-aside reduces database read load by checking Redis before PostgreSQL and setting bounded TTLs with jitter. Developers must handle stale reads on writes, cache stampedes (singleflight/locking), and graceful degradation if Redis is down.',
      keyConceptsJson: ['Cache-Aside pattern', 'TTL with jitter', 'Cache invalidation on write', 'Cache stampede mitigation'],
      misconceptionsJson: ['Caching mutable authorization or payment balances indefinitely without invalidation', 'Assuming Redis is a durable primary source of truth by default'],
      sourceRefsJson: [{ title: 'Redis Documentation — Caching Patterns', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-BE-IDEMPOTENCY-001',
      topicDomain: 'REST API Idempotency, Retries & Error Contracts',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer', 'qa_software_tester'],
      competencyId: 'COMP-BE-RELIABILITY-DB',
      locale: 'en',
      summary:
        'GET/PUT/DELETE are designed to be idempotent, while POST operations like payments require client-generated Idempotency-Key headers backed by database unique constraints to prevent double charges during network retries. Errors must use proper 4xx/5xx HTTP status codes.',
      keyConceptsJson: ['Idempotency-Key header', 'Unique DB constraint', '4xx client vs 5xx server status codes', 'Structured error DTO without stack traces'],
      misconceptionsJson: ['Returning HTTP 200 OK with an error string inside JSON body for all failures', 'Relying only on frontend button disabling to prevent duplicate orders'],
      sourceRefsJson: [{ title: 'RFC 9110 HTTP Semantics & Stripe Idempotency Design Guide', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-BE-OWASP-TH-001',
      topicDomain: 'ความปลอดภัย API ตามมาตรฐาน OWASP และ PDPA สำหรับนักพัฒนา Backend',
      scopeType: 'SHARED_CORE' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer', 'qa_software_tester'],
      competencyId: 'COMP-SHARED-ETHICS-PDPA',
      locale: 'th',
      summary:
        'การป้องกันช่องโหว่หลัก ได้แก่ BOLA/IDOR (ตรวจสิทธิ์เจ้าของข้อมูลฝั่ง Server ทุกครั้ง), Parameterized Queries กัน SQL Injection, การจำกัด Rate Limit, และการไม่บันทึกข้อมูลส่วนบุคคล (PII/Token/Password) ลงใน Application Logs ตามหลัก PDPA',
      keyConceptsJson: ['BOLA/IDOR Ownership Check', 'Parameterized Queries', 'Input Validation DTO', 'Zero-PII Logging ตาม PDPA'],
      misconceptionsJson: ['ซ่อนปุ่มใน Frontend แล้วถือว่า API ปลอดภัยแล้ว', 'เก็บ Password ด้วย MD5/SHA256 เปล่า ๆ โดยไม่ใช้ Salt หรือ Argon2/PBKDF2'],
      sourceRefsJson: [{ title: 'OWASP API Security Top 10 (2023) & Thailand PDPA B.E. 2562', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-QA-DESIGN-TH-001',
      topicDomain: 'เทคนิคการออกแบบ Test Case: Equivalence Partitioning และ Boundary Value Analysis',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['qa_software_tester', 'full_stack_developer'],
      competencyId: 'COMP-QA-TEST-DESIGN',
      locale: 'th',
      summary:
        'Equivalence Partitioning แบ่งช่วงอินพุตออกเป็นกลุ่มที่มีพฤติกรรมเหมือนกันเพื่อลดเคสซ้ำซ้อน ส่วน Boundary Value Analysis โฟกัสค่าขอบเขต (min-1, min, max, max+1) ซึ่งเป็นจุดที่เกิดข้อผิดพลาดจากเงื่อนไข < หรือ <= บ่อยที่สุด',
      keyConceptsJson: ['Equivalence Partitioning', 'Boundary Value Analysis (BVA)', 'Decision Table Testing', 'Positive vs Negative Test Cases'],
      misconceptionsJson: ['ทดสอบเฉพาะ Happy Path แล้วถือว่าระบบพร้อมปล่อย', 'เขียนเคสสุ่มจำนวนมากโดยไม่ครอบคลุมค่าขอบเขตและค่าว่าง/Null'],
      sourceRefsJson: [{ title: 'ISTQB CTFL v4.0 Syllabus — Chapter 4 Test Analysis and Design', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-QA-API-AUTO-001',
      topicDomain: 'API Contract Testing, E2E Stabilization & Test Pyramid',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['qa_software_tester', 'backend_developer', 'frontend_developer'],
      competencyId: 'COMP-QA-AUTOMATION-API',
      locale: 'en',
      summary:
        'A healthy Test Pyramid emphasizes fast, isolated unit tests, reliable API/integration tests verifying contracts and database side effects, and focused E2E tests for critical user journeys using deterministic locators and clean test data instead of arbitrary sleep timers.',
      keyConceptsJson: ['Test Pyramid', 'Deterministic test data isolation', 'Explicit waits vs hardcoded sleep', 'Schema & status code assertions'],
      misconceptionsJson: ['Adding sleep(5000) to fix flaky E2E tests', 'Skipping API validation when UI validation exists'],
      sourceRefsJson: [{ title: 'ISTQB CTFL v4.0 & Playwright Best Practices', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-QA-TRIAGE-TH-001',
      topicDomain: 'การแยก Severity กับ Priority และการเขียน Bug Report ที่ทำซ้ำได้จริง',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['qa_software_tester', 'frontend_developer', 'backend_developer'],
      competencyId: 'COMP-QA-TEST-DESIGN',
      locale: 'th',
      summary:
        'Severity วัดผลกระทบเชิงเทคนิค/ธุรกิจของบั๊ก (เช่น ระบบจ่ายเงินล่ม) ส่วน Priority วัดลำดับความเร่งด่วนในการแก้ไขตามกำหนดปล่อยงาน Bug Report ที่ดีต้องมี Steps to Reproduce, Expected vs Actual Result, Environment, และ Network/Console Logs',
      keyConceptsJson: ['Severity vs Priority', 'Steps to Reproduce', 'Expected vs Actual Result', 'Environment & Request Trace'],
      misconceptionsJson: ['ตั้งบั๊กทุกตัวเป็น Critical/Urgent', 'แจ้งบั๊กว่า "หน้าเว็บพัง" โดยไม่มีขั้นตอนทำซ้ำหรือหลักฐาน Log'],
      sourceRefsJson: [{ title: 'ISTQB CTFL v4.0 — Defect Management', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-SHARED-GIT-CICD-001',
      topicDomain: 'Git Branching, Pull Request Review & CI/CD Quality Gates',
      scopeType: 'SHARED_CORE' as const,
      applicableRolesJson: ['frontend_developer', 'backend_developer', 'qa_software_tester', 'full_stack_developer', 'devops_cloud_junior'],
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      locale: 'en',
      summary:
        'Small, focused pull requests with automated lint, typecheck, and unit-test CI gates reduce integration regressions. Rebase/merge strategies should keep history readable and never force-push shared main branches.',
      keyConceptsJson: ['Small atomic PRs', 'Automated CI lint/typecheck/tests', 'Safe merge conflict resolution', 'Never committing secrets (.env)'],
      misconceptionsJson: ['Committing node_modules or .env secrets into Git', 'Disabling failing tests in CI to merge faster'],
      sourceRefsJson: [{ title: 'Pro Git Documentation & CI/CD Engineering Practices', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-SHARED-DOCKER-001',
      topicDomain: 'Docker Containerization, Multi-Stage Builds & Healthchecks',
      scopeType: 'SHARED_CORE' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer', 'devops_cloud_junior'],
      competencyId: 'COMP-DEVOPS-CI-DOCKER',
      locale: 'en',
      summary:
        'Containers package runtime dependencies consistently across dev and production. Multi-stage Dockerfiles shrink image size, non-root users reduce attack surface, and container healthchecks verify service readiness before traffic routing.',
      keyConceptsJson: ['Multi-stage builds', 'Non-root container user', 'Environment variables vs baked secrets', 'Healthcheck readiness'],
      misconceptionsJson: ['Baking production API keys into Docker images via ENV/COPY', 'Storing persistent database files inside ephemeral container layers without volumes'],
      sourceRefsJson: [{ title: 'Docker Official Best Practices', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-BE-TX-ISOLATION-TH-001',
      topicDomain: 'Transaction ACID, Race Condition และ Deadlock ในฐานข้อมูลเชิงสัมพันธ์',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['backend_developer', 'full_stack_developer'],
      competencyId: 'COMP-BE-RELIABILITY-DB',
      locale: 'th',
      summary:
        'การทำงานพร้อมกันสูง (Concurrency) เช่น การตัดสต็อกหรือโอนเงิน ต้องใช้ Transaction + Row Locking (SELECT ... FOR UPDATE) หรือ Optimistic Locking (version column) และล็อกตารางตามลำดับคงที่เพื่อลดโอกาสเกิด Deadlock',
      keyConceptsJson: ['ACID Properties', 'Optimistic vs Pessimistic Locking', 'Isolation Levels (Read Committed / Serializable)', 'Consistent lock ordering'],
      misconceptionsJson: ['อ่านค่าสต็อกในโค้ดแล้วค่อย UPDATE แยกคำสั่งโดยไม่ใช้ Transaction/Lock', 'ไม่จัดการ retry เมื่อเกิด serialization failure หรือ deadlock'],
      sourceRefsJson: [{ title: 'PostgreSQL 16 Official Docs — Chapter 13 Concurrency Control', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
    {
      knowledgeId: 'KN-DATA-SQL-QUAL-001',
      topicDomain: 'Analytical SQL, Aggregation Accuracy & Data Quality Lineage',
      scopeType: 'ROLE_SPECIFIC' as const,
      applicableRolesJson: ['data_it_analyst', 'backend_developer'],
      competencyId: 'COMP-DATA-SQL-QUALITY',
      locale: 'en',
      summary:
        'Accurate reporting requires guarding against fan-out joins that inflate SUM/COUNT, handling NULL semantics explicitly in AVG/COUNT, deduplicating by canonical primary keys, and never imputing fabricated numbers when source data is missing.',
      keyConceptsJson: ['Join fan-out prevention', 'NULL handling in SQL aggregates', 'Window functions (ROW_NUMBER/RANK)', 'Reproducible lineage'],
      misconceptionsJson: ['Using COUNT(*) vs COUNT(col) interchangeably without checking NULLs', 'Joining one-to-many tables before aggregating metrics'],
      sourceRefsJson: [{ title: 'PostgreSQL 16 Official Docs — Window Functions & Aggregates', origin: 'CURATED_SOFTWARE_IT_BANK' }],
    },
  ];

  for (const k of ds02Records) {
    await prisma.interviewTechnicalKnowledge.upsert({
      where: {
        knowledgeId_version: {
          knowledgeId: k.knowledgeId,
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        ...k,
        version: '1.0.0',
        lifecycleStatus: 'VALIDATED',
      },
    });
  }

  // =========================================================================
  // 3. DS04 — Additional Specialized Rubric Anchors (QA & System Design)
  // =========================================================================
  const ds04Records = [
    {
      rubricId: 'RUBRIC-SW-QA-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Relevance_Accuracy' as const,
      dimensionDescription: 'Accuracy of testing terminology, boundary/equivalence test design, and HTTP/data verification concepts.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Only happy path or inaccurate QA concepts', '40-69': 'Covers basic functional checks with some edge cases', '70-89': 'Accurate positive, negative, boundary, and contract checks', '90-100': 'Comprehensive risk-based test strategy with security/data checks' },
      evidenceCriteriaJson: ['Mentions boundary values or equivalence classes', 'Distinguishes happy path from negative/error paths'],
    },
    {
      rubricId: 'RUBRIC-SW-QA-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Logic' as const,
      dimensionDescription: 'Systematic debugging, root-cause isolation, and risk-based test prioritization.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Ad-hoc guessing without reproduction steps', '40-69': 'Reasonable checks but misses root-cause isolation', '70-89': 'Clear reproduction, log inspection, and severity/priority rationale', '90-100': 'Rigorous risk triage, flaky-test root-cause elimination, and prevention' },
      evidenceCriteriaJson: ['Separates severity from priority', 'Isolates root cause using logs/network traces'],
    },
    {
      rubricId: 'RUBRIC-SW-QA-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Structure' as const,
      dimensionDescription: 'Clarity and reproducibility of test plans, test cases, and bug reports.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Vague statements impossible to reproduce', '40-69': 'Understandable but missing preconditions or expected results', '70-89': 'Clear preconditions, steps, input data, and expected vs actual', '90-100': 'Actionable, concise, and ready for direct engineer handoff' },
      evidenceCriteriaJson: ['Includes preconditions and expected results', 'Structured clearly for developer collaboration'],
    },
    {
      rubricId: 'RUBRIC-SW-QA-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Completeness' as const,
      dimensionDescription: 'Coverage of functional, edge-case, concurrency, security, and regression dimensions.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Misses critical failure modes', '40-69': 'Covers main flow and 1-2 edge cases', '70-89': 'Covers functional, boundary, invalid inputs, and regression impact', '90-100': 'Also covers concurrency/idempotency, privacy/PII, and observability' },
      evidenceCriteriaJson: ['Addresses edge cases and regression scope', 'Considers data integrity or privacy risks'],
    },
    {
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Relevance_Accuracy' as const,
      dimensionDescription: 'Technical correctness of API, database, caching, and architecture design choices.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Fundamental architectural errors or unsafe practices', '40-69': 'Workable baseline design with notable gaps', '70-89': 'Sound API contracts, DB modeling, and concurrency safety', '90-100': 'Production-ready design with clear scalability and security guarantees' },
      evidenceCriteriaJson: ['Correctly applies HTTP semantics or DB transactions', 'Avoids anti-patterns like over-indexing or unvalidated inputs'],
    },
    {
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Logic' as const,
      dimensionDescription: 'Quality of trade-off reasoning, bottleneck diagnosis, and failure-mode analysis.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'No justification for choices', '40-69': 'States pros/cons superficially', '70-89': 'Compares concrete alternatives with workload/latency reasoning', '90-100': 'Anticipates failure modes, retries, rollback, and observability' },
      evidenceCriteriaJson: ['Explains trade-offs explicitly', 'Uses measurement/profiling before optimizing'],
    },
    {
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Structure' as const,
      dimensionDescription: 'Organized walkthrough from requirements and constraints to design and verification.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Disorganized or jumps to buzzwords', '40-69': 'Partially structured explanation', '70-89': 'Clear flow: constraints -> design -> edge cases', '90-100': 'Crisp architectural decomposition with clear boundaries' },
      evidenceCriteriaJson: ['Clarifies constraints first', 'Separates components and responsibilities cleanly'],
    },
    {
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
      rubricVersion: '1.0.0',
      evaluationDimension: 'Completeness' as const,
      dimensionDescription: 'Coverage of functional requirements, error handling, security/PDPA, and operational monitoring.',
      scoringScale: '0-100',
      scoreAnchorsJson: { '0-39': 'Addresses only happy path', '40-69': 'Mentions basic error handling', '70-89': 'Covers validation, errors, data integrity, and testing', '90-100': 'Includes security/PDPA, idempotency, and monitoring metrics' },
      evidenceCriteriaJson: ['Includes error handling and validation', 'Considers security, privacy, or operational recovery'],
    },
  ];

  for (const r of ds04Records) {
    await prisma.interviewRubricAnchor.upsert({
      where: {
        rubricId_rubricVersion_evaluationDimension: {
          rubricId: r.rubricId,
          rubricVersion: r.rubricVersion,
          evaluationDimension: r.evaluationDimension,
        },
      },
      update: {},
      create: {
        ...r,
        lifecycleStatus: 'VALIDATED',
      },
    });
  }

  // =========================================================================
  // 4. DS03 — Expanded Question Bank (24 New Diverse Software & IT Questions)
  // =========================================================================
  const ds03Records = [
    // --- Frontend (6) ---
    {
      questionId: 'SW-FE-PERF-TH-003',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeRefsJson: ['KN-FE-RENDER-TH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'หน้าแดชบอร์ด React ที่มีตารางข้อมูล 500 แถวและช่องค้นหาเกิดอาการหน่วงทุกครั้งที่พิมพ์ทีละตัวอักษร คุณจะมีขั้นตอนวิเคราะห์สาเหตุและปรับปรุงประสิทธิภาพอย่างไรโดยไม่เพิ่มความซับซ้อนเกินจำเป็น?',
      expectedConceptsJson: ['React DevTools Profiler', 'State colocation', 'Debounce / useDeferredValue', 'List virtualization / pagination'],
      expectedSignalsJson: ['วัดผลก่อนแก้ด้วย Profiler', 'แยก state ช่องค้นหาหรือทำ debounce', 'อธิบาย trade-off ของ useMemo/React.memo'],
      followUpQuestionsJson: ['ถ้าใช้ React.memo แล้ว child ยัง re-render อยู่ คุณจะเช็ก prop ชนิดไหนเป็นอันดับแรก?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-FE-ASYNC-004',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'INTERNSHIP' as const,
      questionType: 'FUNDAMENTAL_TECHNICAL' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeRefsJson: ['KN-FE-EVENTLOOP-001'],
      difficulty: 'BASIC' as const,
      locale: 'en',
      questionText: 'Explain why a resolved Promise callback runs before a setTimeout(..., 0) callback in the browser, and how a heavy synchronous loop affects user interactions on the page.',
      expectedConceptsJson: ['Call stack', 'Microtask queue priority', 'Macrotask queue', 'Main-thread paint blocking'],
      expectedSignalsJson: ['Distinguishes microtask vs macrotask queues accurately', 'Connects long synchronous execution to frozen UI/dropped frames'],
      followUpQuestionsJson: ['How would you prevent race conditions when two overlapping search API requests resolve out of order?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-FE-A11Y-005',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeRefsJson: ['KN-FE-A11Y-001'],
      difficulty: 'BASIC' as const,
      locale: 'en',
      questionText: 'A teammate implemented a clickable modal trigger using <div onClick={...}> and styled form errors using only red border colors. What accessibility problems does this create, and how would you refactor it?',
      expectedConceptsJson: ['Semantic <button>', 'Keyboard Enter/Space & Tab focus', 'Color-independent error text & aria-describedby', 'Focus trap & Escape key in modal'],
      expectedSignalsJson: ['Identifies keyboard-only and color-blind user barriers', 'Uses native HTML semantics before adding ARIA'],
      followUpQuestionsJson: ['Where should keyboard focus move when the modal closes?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-FE-TS-TH-006',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeRefsJson: ['KN-FE-REACT-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'เมื่อ Backend เปลี่ยนฟิลด์บางตัวใน API response เป็น null หรือ optional ทำให้หน้าเว็บพังตอน runtime แม้ TypeScript จะ compile ผ่าน คุณจะป้องกันปัญหานี้ด้วย TypeScript และ Runtime Validation อย่างไร?',
      expectedConceptsJson: ['TypeScript compile-time only', 'Zod/runtime schema validation', 'Strict null checks & optional chaining', 'Fallback UI & Error Boundary'],
      expectedSignalsJson: ['เข้าใจว่า TypeScript ไม่ตรวจข้อมูลจริงตอน runtime', 'ใช้ schema validation เช่น Zod ที่ขอบ API boundary'],
      followUpQuestionsJson: ['ควรจัดการอย่างไรเมื่อ API ส่งโครงสร้างผิดพลาดบางฟิลด์โดยไม่ให้ทั้งหน้าจอขาว?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-FE-SEC-007',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'JUNIOR' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-FE-PERF-A11Y',
      knowledgeRefsJson: ['KN-FE-REACT-001', 'KN-BE-AUTH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'Compare storing authentication tokens in localStorage versus HttpOnly Secure cookies from a browser security perspective (XSS and CSRF). Which mitigation does each approach require?',
      expectedConceptsJson: ['XSS reads localStorage', 'HttpOnly hides token from JS', 'SameSite & CSRF token protection', 'CSP & output sanitization'],
      expectedSignalsJson: ['Correctly maps XSS risk to localStorage and CSRF risk to cookies', 'Explains concrete mitigations rather than claiming one is magically invincible'],
      followUpQuestionsJson: ['Why is dangerouslySetInnerHTML risky when rendering user-submitted profile content?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-FE-SIT-TH-008',
      roleId: 'frontend_developer',
      jobFamily: 'Software Development',
      careerStage: 'INTERNSHIP' as const,
      questionType: 'SITUATIONAL' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeRefsJson: ['KN-SHARED-GIT-CICD-001'],
      difficulty: 'BASIC' as const,
      locale: 'th',
      questionText: 'เหลือเวลาอีก 2 วันก่อนส่งงาน Sprint แต่ Designer ขอปรับ layout หน้าฟอร์มสมัครงานใหม่ทั้งหมดขณะที่ Backend API ยังไม่เสร็จ คุณจะสื่อสารและจัดลำดับงานอย่างไร?',
      expectedConceptsJson: ['Impact assessment', 'Scope trade-off with PM/Lead', 'Mock API contract alignment', 'Incremental delivery'],
      expectedSignalsJson: ['ประเมินผลกระทบและสื่อสารกับทีมก่อนรับปากทั้งหมด', 'แยกงาน MVP ที่ต้องส่งออกจากการปรับปรุงรอบถัดไป'],
      followUpQuestionsJson: ['ถ้าต้องทำงานคู่ขนานตอน Backend ยังไม่เสร็จ คุณจะตกลง JSON contract กันอย่างไร?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },

    // --- Backend (6) ---
    {
      questionId: 'SW-BE-PG-TH-003',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeRefsJson: ['KN-BE-PG-INDEX-001', 'KN-SHARED-SQL-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'API ดึงรายการประวัติการสัมภาษณ์ของผู้ใช้ใช้เวลาตอบกลับนานขึ้นจาก 80ms เป็น 4 วินาทีเมื่อข้อมูลใน PostgreSQL โตขึ้น คุณจะใช้เครื่องมือและแนวทางใดในการหาคอขวด และทำไมจึงไม่ควรใส่ Index ในทุกคอลัมน์?',
      expectedConceptsJson: ['EXPLAIN ANALYZE', 'Composite index order (user_id, created_at)', 'N+1 query elimination', 'Write overhead & storage cost of excessive indexes'],
      expectedSignalsJson: ['เริ่มจากการวัดด้วย EXPLAIN ANALYZE และเช็ก N+1 query', 'อธิบายข้อเสียของการใส่ Index ทุกคอลัมน์ต่อ INSERT/UPDATE ได้ชัดเจน'],
      followUpQuestionsJson: ['หากคิวรีกรองด้วย WHERE status = ... AND created_at > ... ควรเรียงคอลัมน์ใน Composite Index อย่างไร?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-BE-IDEMP-004',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeRefsJson: ['KN-BE-IDEMPOTENCY-001', 'KN-SHARED-HTTP-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'Design a POST /v1/payments endpoint that prevents duplicate charges when a mobile client retries the same request due to a network timeout. How should HTTP status codes and error responses be structured?',
      expectedConceptsJson: ['Idempotency-Key header', 'Unique DB constraint', 'Atomic transaction', 'Proper 4xx/5xx status codes vs 200 OK'],
      expectedSignalsJson: ['Enforces idempotency server-side with DB uniqueness', 'Distinguishes client validation errors (400/422) from conflicts (409) and server failures (500/503)'],
      followUpQuestionsJson: ['What happens if the same Idempotency-Key is reused with a different payment amount?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-BE-CACHE-005',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'JUNIOR' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeRefsJson: ['KN-BE-CACHE-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'You add Redis caching in front of a high-traffic job-taxonomy endpoint. How do you prevent stale data after an admin updates a role, and how do you handle a Redis outage without crashing the API?',
      expectedConceptsJson: ['Cache-aside invalidation on write', 'Bounded TTL with jitter', 'Graceful fallback to PostgreSQL', 'Stampede protection'],
      expectedSignalsJson: ['Combines explicit invalidation on write with bounded TTL', 'Ensures API falls back safely to DB with timeouts if Redis is unreachable'],
      followUpQuestionsJson: ['What is a cache stampede (thundering herd) and how would you mitigate it?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-BE-TX-TH-006',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'JUNIOR' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeRefsJson: ['KN-BE-TX-ISOLATION-TH-001'],
      difficulty: 'CHALLENGING' as const,
      locale: 'th',
      questionText: 'ระบบจองคิวสัมภาษณ์เกิดปัญหาผู้สมัคร 2 คนจองช่วงเวลาเดียวกันพร้อมกันแล้วสำเร็จทั้งคู่ (Double Booking) สาเหตุทางเทคนิคเกิดจากอะไร และคุณจะแก้ใน PostgreSQL อย่างไร?',
      expectedConceptsJson: ['Race condition (Read-then-Write)', 'Unique constraint on (interviewer_id, slot_time)', 'SELECT FOR UPDATE / Optimistic Locking', '409 Conflict handling'],
      expectedSignalsJson: ['ระบุ Race Condition ระหว่างการอ่านและเขียนได้ถูกต้อง', 'ใช้ระดับ Database constraint หรือ row locking ร่วมกับ Transaction'],
      followUpQuestionsJson: ['ระหว่าง Optimistic Locking กับ Pessimistic Locking (SELECT FOR UPDATE) เลือกใช้อย่างไรในสถานการณ์ที่มีการแย่งจองสูง?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-BE-SEC-TH-007',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'SITUATIONAL' as const,
      competencyId: 'COMP-SHARED-ETHICS-PDPA',
      knowledgeRefsJson: ['KN-BE-OWASP-TH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'ระหว่างตรวจ Log บน Production คุณพบว่า API อัปโหลดเรซูเม่กำลังบันทึกอีเมล เบอร์โทร และเลขบัตรประชาชนของผู้สมัครลงใน plain-text server logs ก่อนกำหนดปล่อยฟีเจอร์ใหม่ในวันพรุ่งนี้ คุณจะดำเนินการอย่างไร?',
      expectedConceptsJson: ['PII redaction / structured log sanitization', 'Immediate risk escalation & incident disclosure', 'Log retention purge/rotation', 'Automated Zero-PII regression test'],
      expectedSignalsJson: ['ไม่เพิกเฉยหรือปล่อยผ่านแม้ใกล้เดดไลน์', 'เสนอทั้งการแก้โค้ด redact ทันทีและการจัดการ log เดิมที่หลุดไปแล้วตาม PDPA'],
      followUpQuestionsJson: ['จะป้องกันไม่ให้นักพัฒนาคนอื่นเผลอ log object ที่มี PII ในอนาคตได้อย่างไร?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-BE-INCIDENT-008',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'JUNIOR' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-BE-RELIABILITY-DB',
      knowledgeRefsJson: ['KN-SHARED-DOCKER-001', 'KN-BE-PG-INDEX-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'After deploying a new backend release, error rates jump to 15% with HTTP 504 Gateway Timeouts. Walk through your first 15 minutes of triage and mitigation.',
      expectedConceptsJson: ['Check recent deploy/rollback readiness', 'Inspect error logs, latency p95, DB connections/CPU', 'Isolate failing endpoint or downstream timeout', 'Communicate status & write blameless postmortem'],
      expectedSignalsJson: ['Prioritizes user impact mitigation/rollback alongside root-cause diagnostics', 'Checks metrics, DB connection pool exhaustion, and external dependency timeouts'],
      followUpQuestionsJson: ['How do you decide between rolling back immediately versus pushing a hotfix forward?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },

    // --- QA / Software Tester (6) ---
    {
      questionId: 'SW-QA-BVA-TH-001',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'INTERNSHIP' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-QA-TEST-DESIGN',
      knowledgeRefsJson: ['KN-QA-DESIGN-TH-001'],
      difficulty: 'BASIC' as const,
      locale: 'th',
      questionText: 'ฟีเจอร์กรอกคะแนนสัมภาษณ์รับค่าจำนวนเต็มตั้งแต่ 0 ถึง 100 และมีช่องอัปโหลดไฟล์ PDF ขนาดไม่เกิน 5 MB จงออกแบบ Test Cases โดยใช้ Equivalence Partitioning และ Boundary Value Analysis ให้ครอบคลุมทั้ง Positive และ Negative Cases',
      expectedConceptsJson: ['Boundary values (-1, 0, 1, 99, 100, 101)', 'Decimal/string/null inputs', 'File size boundaries (0B, 5MB, 5MB+1B)', 'Wrong MIME/extension spoofing'],
      expectedSignalsJson: ['ระบุค่าขอบเขต min-1/min/max/max+1 ครบถ้วน', 'ครอบคลุมไฟล์ขนาด 0 ไบต์ ไฟล์ปลอมนามสกุล และค่าว่าง'],
      followUpQuestionsJson: ['หากเปลี่ยนไฟล์ .exe เป็น .pdf แล้วอัปโหลด ควรคาดหวังผลลัพธ์อย่างไร?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },
    {
      questionId: 'SW-QA-API-002',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-QA-AUTOMATION-API',
      knowledgeRefsJson: ['KN-QA-API-AUTO-001', 'KN-BE-OWASP-TH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'How would you test a DELETE /api/v1/resumes/:id endpoint beyond checking that a valid request returns 200 OK? List key functional, authorization, and edge-case checks.',
      expectedConceptsJson: ['Unauthenticated (401) & cross-user IDOR/BOLA (403)', 'Non-existent ID (404) & repeated delete idempotency', 'Verify DB soft-delete/MinIO artifact removal', 'Malformed UUID (400)'],
      expectedSignalsJson: ['Explicitly tests cross-user access control (403) and unauthenticated calls (401)', 'Verifies side effects in persistence/storage, not just HTTP status'],
      followUpQuestionsJson: ['How would you verify that a deleted resume no longer appears in search or export endpoints?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },
    {
      questionId: 'SW-QA-FLAKY-003',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-QA-AUTOMATION-API',
      knowledgeRefsJson: ['KN-QA-API-AUTO-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'An automated Playwright E2E checkout test passes locally 100% of the time but fails randomly ~20% of the time in CI. How do you investigate and fix it properly without adding arbitrary sleep() delays?',
      expectedConceptsJson: ['CI trace/screenshot/video inspection', 'Race condition on async network response or animation', 'Shared mutable test data across parallel workers', 'Auto-waiting assertions & isolated test fixtures'],
      expectedSignalsJson: ['Rejects blind sleep() workarounds', 'Checks network timing, test data isolation, and stable data-testid locators'],
      followUpQuestionsJson: ['When should a scenario be moved from an E2E browser test down to an API integration test?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },
    {
      questionId: 'SW-QA-TRIAGE-TH-004',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'INTERNSHIP' as const,
      questionType: 'FUNDAMENTAL_TECHNICAL' as const,
      competencyId: 'COMP-QA-TEST-DESIGN',
      knowledgeRefsJson: ['KN-QA-TRIAGE-TH-001'],
      difficulty: 'BASIC' as const,
      locale: 'th',
      questionText: 'อธิบายความแตกต่างระหว่าง Severity และ Priority ของ Bug พร้อมยกตัวอย่างกรณีที่เป็น "High Severity แต่ Low Priority" และ "Low Severity แต่ High Priority" ในเว็บแอปพลิเคชัน',
      expectedConceptsJson: ['Severity = technical/functional impact', 'Priority = business urgency to fix', 'High Sev / Low Prio example (rare legacy edge crash)', 'Low Sev / High Prio example (typo in brand name/login CTA before launch)'],
      expectedSignalsJson: ['แยกนิยาม Severity กับ Priority ไม่สับสนกัน', 'ยกตัวอย่างทั้งสองกรณีได้สมเหตุสมผลในบริบทซอฟต์แวร์จริง'],
      followUpQuestionsJson: ['ข้อมูลสำคัญอะไรบ้างที่ต้องแนบใน Bug Report เพื่อให้ Developer แก้ได้ในรอบเดียว?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },
    {
      questionId: 'SW-QA-REPRO-005',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-QA-TEST-DESIGN',
      knowledgeRefsJson: ['KN-QA-TRIAGE-TH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'A customer reports "I cannot submit my interview answers" but when you try on your laptop it works fine. What systematic steps do you take to isolate and reproduce the issue?',
      expectedConceptsJson: ['Environment matrix (browser/OS/mobile/network)', 'User role/account data state differences', 'Browser DevTools console/network HAR & backend request IDs', 'Payload size/locale/special characters'],
      expectedSignalsJson: ['Avoids closing as "Cannot Reproduce" prematurely', 'Compares account state, browser version, network latency, and server logs'],
      followUpQuestionsJson: ['What information would you ask Customer Support to collect without exposing sensitive PII?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },
    {
      questionId: 'SW-QA-SIT-TH-006',
      roleId: 'qa_software_tester',
      jobFamily: 'Quality Assurance',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'SITUATIONAL' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeRefsJson: ['KN-QA-TRIAGE-TH-001', 'KN-QA-DESIGN-TH-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'ทีมพัฒนาส่งโค้ดให้ทดสอบช้ากว่ากำหนดจนเหลือเวลา 3 ชั่วโมงก่อนปล่อย Production และผู้จัดการขอให้ข้าม Regression Test ทั้งหมดเพื่อปล่อยให้ทัน คุณจะรับมือและเสนอทางเลือกอย่างไร?',
      expectedConceptsJson: ['Risk-based testing (smoke + critical paths)', 'Transparent risk documentation & sign-off', 'No false "QA Approved" stamp on untested areas', 'Post-release monitoring / staged rollout'],
      expectedSignalsJson: ['ไม่โกหกว่าทดสอบครบแล้ว แต่เสนอ Risk-Based Testing บนฟีเจอร์วิกฤต', 'สื่อสารความเสี่ยงที่เหลืออยู่ให้ผู้ตัดสินใจรับทราบเป็นลายลักษณ์อักษร'],
      followUpQuestionsJson: ['ฟีเจอร์กลุ่มไหนที่คุณจะเลือกทดสอบก่อนในเวลา 3 ชั่วโมง?'],
      rubricId: 'RUBRIC-SW-QA-V1',
    },

    // --- Full Stack, DevOps, Data & Shared Behavioral (6) ---
    {
      questionId: 'SW-FS-ARCH-001',
      roleId: 'full_stack_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-FS-E2E-DELIVERY',
      knowledgeRefsJson: ['KN-SHARED-HTTP-001', 'KN-BE-IDEMPOTENCY-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'en',
      questionText: 'Walk through how you would design a resume upload and AI-parsing workflow end-to-end (Next.js frontend, NestJS backend, MinIO storage, Redis queue, and FastAPI parser) so users get responsive feedback without blocking HTTP requests.',
      expectedConceptsJson: ['File validation & signed upload/backend streaming to MinIO', 'Async job enqueue in Redis/BullMQ returning 202 Accepted', 'Polling/SSE status updates on UI', 'Retry & error state transparency'],
      expectedSignalsJson: ['Decouples slow parsing from synchronous HTTP request', 'Handles upload validation, failure states, and service boundaries cleanly'],
      followUpQuestionsJson: ['Why should the FastAPI AI service avoid querying the PostgreSQL Core DB directly?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-SHARED-GIT-TH-002',
      roleId: 'full_stack_developer',
      jobFamily: 'Software Development',
      careerStage: 'INTERNSHIP' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeRefsJson: ['KN-SHARED-GIT-CICD-001'],
      difficulty: 'BASIC' as const,
      locale: 'th',
      questionText: 'Pull Request ของคุณติด Merge Conflict หลายไฟล์และ CI unit tests พังหลังจากเพื่อนร่วมทีมเพิ่ง merge โค้ดเข้า branch หลัก คุณมีขั้นตอนแก้ไขและตรวจสอบให้มั่นใจก่อน merge อย่างไร?',
      expectedConceptsJson: ['Fetch & merge/rebase latest main locally', 'Understand both changes before resolving conflict', 'Re-run full lint/typecheck/tests locally', 'Never blindly accept ours/theirs or skip tests'],
      expectedSignalsJson: ['ตรวจสอบเจตนาของโค้ดเพื่อนร่วมทีมก่อนแก้ conflict', 'รัน test/typecheck ใหม่หลังแก้ทุกครั้ง'],
      followUpQuestionsJson: ['ถ้าเผลอ commit ไฟล์ .env ที่มี API Key ขึ้น branch ไปแล้ว ต้องทำอะไรบ้างนอกจากลบไฟล์ใน commit ถัดไป?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-DEVOPS-DOCKER-003',
      roleId: 'devops_cloud_junior',
      jobFamily: 'Infrastructure & DevOps',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'PROBLEM_SOLVING' as const,
      competencyId: 'COMP-DEVOPS-CI-DOCKER',
      knowledgeRefsJson: ['KN-SHARED-DOCKER-001'],
      difficulty: 'BASIC' as const,
      locale: 'en',
      questionText: 'A backend service works when started locally with bun run dev, but inside Docker Compose it fails to connect to PostgreSQL on localhost:5432. Explain why this happens and how to fix it properly.',
      expectedConceptsJson: ['Container network namespace isolation (localhost = container itself)', 'Docker service DNS name (postgres:5432)', 'depends_on condition: service_healthy', 'Environment-driven DATABASE_URL'],
      expectedSignalsJson: ['Explains container localhost isolation clearly', 'Uses Docker Compose service DNS and healthcheck readiness'],
      followUpQuestionsJson: ['Why is running a container as a non-root user important in production?'],
      rubricId: 'RUBRIC-SW-SYSTEM-V1',
    },
    {
      questionId: 'SW-DATA-SQL-TH-004',
      roleId: 'data_it_analyst',
      jobFamily: 'Data & Analytics',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'ROLE_SPECIFIC_TECHNICAL' as const,
      competencyId: 'COMP-DATA-SQL-QUALITY',
      knowledgeRefsJson: ['KN-DATA-SQL-QUAL-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'เมื่อคุณ JOIN ตาราง candidates กับตาราง interview_sessions (1 ต่อหลาย) แล้วคำนวณยอดรวมคะแนนหรือจำนวนผู้สมัคร พบว่าตัวเลขสูงเกินจริงมาก สาเหตุเกิดจากอะไรและคุณจะเขียน SQL แก้ไขอย่างไร?',
      expectedConceptsJson: ['One-to-many join fan-out duplication', 'COUNT(DISTINCT candidate_id)', 'Pre-aggregation via CTE/subquery before JOIN', 'Row-count sanity check'],
      expectedSignalsJson: ['ระบุปัญหา Join Fan-out ได้ถูกต้อง', 'เสนอใช้ CTE aggregate ก่อน JOIN หรือ COUNT(DISTINCT ...) พร้อมตรวจยอดเทียบตารางต้นทาง'],
      followUpQuestionsJson: ['ความแตกต่างระหว่าง COUNT(*) กับ COUNT(score) เมื่อมีค่า NULL คืออะไร?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-SHARED-BEH-OWN-005',
      roleId: 'backend_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'BEHAVIORAL' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeRefsJson: ['KN-SHARED-GIT-CICD-001'],
      difficulty: 'BASIC' as const,
      locale: 'en',
      questionText: 'Tell me about a time a bug or technical mistake you made in a project (academic, internship, or personal) caused an unexpected failure. How did you discover it, fix it, and prevent it from happening again?',
      expectedConceptsJson: ['STAR structure (Situation, Task, Action, Result)', 'Personal ownership without blaming others', 'Concrete debugging steps', 'Preventive safeguard (test/checklist/lint)'],
      expectedSignalsJson: ['Takes direct ownership of the mistake', 'Describes specific verification and preventive action added afterward'],
      followUpQuestionsJson: ['What automated check did you add so the same defect would be caught earlier?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
    {
      questionId: 'SW-SHARED-BEH-CONFLICT-TH-006',
      roleId: 'full_stack_developer',
      jobFamily: 'Software Development',
      careerStage: 'ENTRY_LEVEL' as const,
      questionType: 'BEHAVIORAL' as const,
      competencyId: 'COMP-SHARED-COLLAB-OWNERSHIP',
      knowledgeRefsJson: ['KN-SHARED-GIT-CICD-001'],
      difficulty: 'INTERMEDIATE' as const,
      locale: 'th',
      questionText: 'เล่าเหตุการณ์ที่คุณมีความเห็นทางเทคนิคไม่ตรงกับเพื่อนร่วมทีม (เช่น การเลือกไลบรารี โครงสร้าง API หรือวิธีแก้บั๊ก) คุณใช้วิธีใดในการรับฟัง เปรียบเทียบเหตุผล และหาข้อสรุปร่วมกัน?',
      expectedConceptsJson: ['STAR structure', 'Evidence-based trade-off comparison', 'Active listening & respect', 'Measurable outcome / team alignment'],
      expectedSignalsJson: ['อธิบายบริบทและบทบาทของตัวเองชัดเจน ไม่พูดลอย ๆ', 'ใช้ข้อมูลหรือ prototype เปรียบเทียบแทนการโต้เถียงด้วยอารมณ์'],
      followUpQuestionsJson: ['หากทีมเลือกแนวทางของเพื่อนร่วมทีมแทนแนวทางของคุณ คุณมีวิธีปรับตัวและสนับสนุนงานต่ออย่างไร?'],
      rubricId: 'RUBRIC-SW-ENTRY-V1',
    },
  ];

  for (const q of ds03Records) {
    await prisma.interviewQuestionBankItem.upsert({
      where: {
        questionId_version: {
          questionId: q.questionId,
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        ...q,
        normalizedContentHash: contentHash(q.questionText),
        sourceRefsJson: [{ title: 'InterviewX Software & IT Curated Bank v1.0', origin: 'CURATED_SOFTWARE_IT_BANK' }],
        provenanceVerified: true,
        dedupClassification: 'UNIQUE',
        version: '1.0.0',
        lifecycleStatus: 'VALIDATED',
      },
    });
  }

  // =========================================================================
  // 5. DS05 — Reference Answers (16 New Non-STAR & STAR Reference Answers)
  // =========================================================================
  const ds05Records = [
    {
      referenceId: 'REF-FE-PERF-TH-003',
      questionId: 'SW-FE-PERF-TH-003',
      locale: 'th',
      answerStructure: 'DEBUGGING_WALKTHROUGH',
      referenceAnswer:
        '1) วัดผลก่อนด้วย React DevTools Profiler เพื่อดูว่า component ไหน re-render และใช้เวลานานที่สุด 2) ย้าย state ของช่องค้นหาให้ใกล้ input หรือใช้ debounce / useDeferredValue เพื่อลดความถี่ในการคำนวณ filter 500 แถวทุก keystroke 3) หากตารางยัง render DOM จำนวนมาก ใช้ pagination หรือ list virtualization และค่อยใช้ React.memo/useMemo เฉพาะจุดที่ Profiler ยืนยันว่าคอขวดจริง',
      expectedConceptsJson: ['React DevTools Profiler', 'Debounce / useDeferredValue', 'Pagination or Virtualization', 'Targeted memoization'],
      keyPointsJson: ['Measure before optimizing', 'Isolate search input state', 'Avoid premature memoization everywhere'],
      acceptableAlternativesJson: ['Server-side search & pagination when dataset exceeds client memory'],
      commonMistakesJson: ['Adding useMemo to every variable without profiling', 'Using array index as React key'],
    },
    {
      referenceId: 'REF-FE-ASYNC-004',
      questionId: 'SW-FE-ASYNC-004',
      locale: 'en',
      answerStructure: 'CONCEPT_EXPLANATION',
      referenceAnswer:
        'After the current call stack clears, the JavaScript event loop drains the entire microtask queue (resolved Promises, queueMicrotask) before picking the next macrotask (such as setTimeout(..., 0)) or painting a browser frame. Because JS and layout/paint share the main thread, a heavy synchronous loop blocks both microtasks and UI rendering, causing input lag and dropped frames.',
      expectedConceptsJson: ['Single-threaded main loop', 'Microtask queue drains before macrotask', 'Main-thread paint blocking'],
      keyPointsJson: ['Promises are microtasks', 'setTimeout is a macrotask', 'Long sync loops freeze UI input/rendering'],
      acceptableAlternativesJson: ['Using Web Workers or chunked scheduling for CPU-heavy work'],
      commonMistakesJson: ['Claiming Promises run on a background thread', 'Believing setTimeout 0 runs immediately'],
    },
    {
      referenceId: 'REF-FE-A11Y-005',
      questionId: 'SW-FE-A11Y-005',
      locale: 'en',
      answerStructure: 'CONCEPT_EXPLANATION',
      referenceAnswer:
        'A plain <div> is not keyboard-focusable and is not announced as a button by screen readers; replacing it with a native <button type="button"> restores Tab focus, Enter/Space activation, and semantic role automatically. For form errors, relying solely on red borders fails color-blind and screen-reader users—add explicit text error messages linked via aria-describedby and aria-invalid="true", and trap focus inside the open modal while supporting Escape to close.',
      expectedConceptsJson: ['Native <button>', 'Keyboard accessibility', 'Non-color error messaging + aria-describedby', 'Modal focus management'],
      keyPointsJson: ['Prefer semantic HTML over div+ARIA', 'Never convey state by color alone'],
      acceptableAlternativesJson: ['Using accessible UI primitives (Radix UI / shadcn/ui Dialog) built on WAI-ARIA patterns'],
      commonMistakesJson: ['Only adding cursor-pointer to a div', 'Forgetting to return focus to the trigger when closing a modal'],
    },
    {
      referenceId: 'REF-FE-TS-TH-006',
      questionId: 'SW-FE-TS-TH-006',
      locale: 'th',
      answerStructure: 'CONCEPT_EXPLANATION',
      referenceAnswer:
        'TypeScript ตรวจสอบชนิดข้อมูลเฉพาะตอน compile ไม่ได้ตรวจ JSON จริงที่ส่งมาจาก Backend ตอน runtime ดังนั้นควรใช้ไลบรารี runtime schema validation เช่น Zod ที่ขอบ API client (parse/safeParse) เพื่อจับฟิลด์ที่หายหรือเป็น null ตั้งแต่ออกจากเครือข่าย ควบคู่กับการเปิด strictNullChecks ใช้ค่า fallback ที่ปลอดภัย และครอบด้วย React Error Boundary เพื่อไม่ให้ทั้งแอปพัง',
      expectedConceptsJson: ['Compile-time vs runtime boundary', 'Zod safeParse', 'strictNullChecks', 'Graceful fallback UI'],
      keyPointsJson: ['Validate external API payloads at runtime', 'Degrade gracefully instead of crashing full page'],
      acceptableAlternativesJson: ['Using OpenAPI-generated contracts + Valibot/Yup runtime validation'],
      commonMistakesJson: ['Using `as MyType` type assertions assuming runtime safety'],
    },
    {
      referenceId: 'REF-FE-SEC-007',
      questionId: 'SW-FE-SEC-007',
      locale: 'en',
      answerStructure: 'TRADEOFF_ANALYSIS',
      referenceAnswer:
        'Tokens in localStorage are accessible to any JavaScript running on the origin, so a single XSS flaw allows token exfiltration—mitigation requires strict CSP, avoiding dangerouslySetInnerHTML, and sanitizing inputs. HttpOnly Secure cookies cannot be read by JavaScript (mitigating token theft via XSS), but browsers send cookies automatically on cross-site requests, introducing CSRF risk—mitigation requires SameSite=Lax/Strict, CSRF tokens on state-changing routes, and strict CORS origins.',
      expectedConceptsJson: ['XSS vs localStorage', 'HttpOnly + Secure + SameSite cookies', 'CSRF protection'],
      keyPointsJson: ['Accurately contrasts XSS vs CSRF exposure', 'Provides concrete defenses for both options'],
      acceptableAlternativesJson: ['Backend-for-Frontend (BFF) session cookie pattern'],
      commonMistakesJson: ['Claiming HttpOnly cookies completely eliminate XSS impact', 'Claiming localStorage is safe from XSS'],
    },
    {
      referenceId: 'REF-BE-PG-TH-003',
      questionId: 'SW-BE-PG-TH-003',
      locale: 'th',
      answerStructure: 'DEBUGGING_WALKTHROUGH',
      referenceAnswer:
        '1) ใช้ EXPLAIN (ANALYZE, BUFFERS) บนคิวรีที่ช้าเพื่อดูว่าเกิด Seq Scan, Sort บนดิสก์ หรือ N+1 queries หรือไม่ 2) ออกแบบ Composite Index ให้ตรงกับเงื่อนไข WHERE และ ORDER BY เช่น (user_id, created_at DESC) พร้อมทำ pagination แบบ keyset/limit 3) ไม่ควรใส่ Index ทุกคอลัมน์เพราะทุกคำสั่ง INSERT/UPDATE/DELETE ต้องอัปเดตโครงสร้าง Index ตามไปด้วย ทำให้การเขียนช้าลงและเปลือง RAM/Storage',
      expectedConceptsJson: ['EXPLAIN (ANALYZE, BUFFERS)', 'Composite index leftmost prefix', 'Pagination', 'Write amplification trade-off'],
      keyPointsJson: ['Inspect real query plan first', 'Explain read vs write trade-off of indexing'],
      acceptableAlternativesJson: ['Enabling pg_stat_statements to identify top total-time queries'],
      commonMistakesJson: ['Blindly adding single-column indexes to every column'],
    },
    {
      referenceId: 'REF-BE-IDEMP-004',
      questionId: 'SW-BE-IDEMP-004',
      locale: 'en',
      answerStructure: 'TRADEOFF_ANALYSIS',
      referenceAnswer:
        'Require an Idempotency-Key header from the client and persist it in a payments/idempotency table with a UNIQUE constraint inside the same database transaction as the charge record. If a retry arrives with the same key and identical request hash, return the stored original response without charging again; if reused with a different payload, return 409 Conflict/422. Use proper HTTP codes: 201 Created on success, 400/422 for invalid inputs, 401/403 for auth, and 500/503 with clean error codes (never raw stack traces).',
      expectedConceptsJson: ['Idempotency-Key + DB unique constraint', 'Payload hash verification', 'Semantic HTTP 4xx/5xx status codes'],
      keyPointsJson: ['Server-side transactional idempotency', 'Clean structured error contract'],
      acceptableAlternativesJson: ['Redis lock backed by persistent PostgreSQL unique constraint'],
      commonMistakesJson: ['Returning HTTP 200 OK for errors', 'Checking duplicates in memory only'],
    },
    {
      referenceId: 'REF-BE-CACHE-005',
      questionId: 'SW-BE-CACHE-005',
      locale: 'en',
      answerStructure: 'TRADEOFF_ANALYSIS',
      referenceAnswer:
        'Use cache-aside with a bounded TTL plus small random jitter to avoid synchronized expirations. When an admin updates taxonomy records, commit the PostgreSQL transaction first and then invalidate (delete) the affected Redis keys so subsequent reads refresh cleanly. Wrap Redis calls with short timeouts and a circuit breaker so if Redis is unavailable, the service logs a warning and degrades gracefully to querying PostgreSQL directly.',
      expectedConceptsJson: ['Cache-aside + delete-on-write', 'TTL with jitter', 'Fail-open/graceful fallback to DB on Redis outage'],
      keyPointsJson: ['Commit DB before invalidating cache', 'Ensure Redis outage does not take down the API'],
      acceptableAlternativesJson: ['Versioned cache keys for zero-stale atomic switches'],
      commonMistakesJson: ['Caching forever without invalidation', 'Letting unhandled Redis connection errors throw 500'],
    },
    {
      referenceId: 'REF-BE-TX-TH-006',
      questionId: 'SW-BE-TX-TH-006',
      locale: 'th',
      answerStructure: 'DEBUGGING_WALKTHROUGH',
      referenceAnswer:
        'เกิดจาก Race Condition แบบ Read-then-Write ที่ 2 request อ่านเห็นว่าช่วงเวลายังว่างพร้อมกันแล้วค่อยบันทึกทั้งคู่ วิธีแก้ที่ปลอดภัยใน PostgreSQL คือ 1) สร้าง UNIQUE constraint บน (interviewer_id, slot_time) ที่ระดับฐานข้อมูลเพื่อการันตีว่าไม่มีทางซ้ำ 2) ใช้ Transaction ร่วมกับ SELECT ... FOR UPDATE (Pessimistic Lock) หรือ version column (Optimistic Lock) และจับ unique violation ส่ง HTTP 409 Conflict กลับให้ผู้ใช้คนที่สอง',
      expectedConceptsJson: ['Race condition', 'DB Unique constraint', 'SELECT FOR UPDATE / Optimistic Locking', '409 Conflict'],
      keyPointsJson: ['Enforce uniqueness at DB level, not only in app memory', 'Handle conflict gracefully'],
      acceptableAlternativesJson: ['PostgreSQL EXCLUDE USING gist constraint for overlapping time ranges'],
      commonMistakesJson: ['Relying solely on an `if (!existing)` check in JavaScript'],
    },
    {
      referenceId: 'REF-BE-SEC-TH-007',
      questionId: 'SW-BE-SEC-TH-007',
      locale: 'th',
      answerStructure: 'ETHICAL_REASONING',
      referenceAnswer:
        '1) แจ้ง Tech Lead / Security Owner ทันทีอย่างโปร่งใสโดยไม่รอหลังปล่อยงาน เพราะการรั่วไหลของ PII ขัดต่อ PDPA 2) แก้ไข logger ให้ใช้ allowlist หรือ redaction mask ลบอีเมล เบอร์โทร และเลขบัตรประชาชนออกจาก log ทันที 3) ประสานงานลบ/หมุนเวียน log เดิมที่มี PII หลุดออกไปและบันทึกเหตุการณ์ตามขั้นตอน Incident Response 4) เพิ่ม automated test ตรวจ Zero-PII ใน CI เพื่อป้องกันการเกิดซ้ำ',
      expectedConceptsJson: ['Immediate escalation', 'Log redaction / allowlist fields', 'Remediation of existing leaked logs', 'Automated Zero-PII guard'],
      keyPointsJson: ['Do not ship known PII leaks for a deadline', 'Address both code fix and already-written logs'],
      acceptableAlternativesJson: ['Temporarily disabling verbose request-body logging via feature flag/env var while deploying the redaction patch'],
      commonMistakesJson: ['Ignoring the issue until next sprint', 'Fixing code without purging existing leaked logs'],
    },
    {
      referenceId: 'REF-QA-BVA-TH-001',
      questionId: 'SW-QA-BVA-TH-001',
      locale: 'th',
      answerStructure: 'TEST_DESIGN',
      referenceAnswer:
        'ช่องคะแนน (0–100): แบ่ง Equivalence Classes เป็น Valid (0..100) และ Invalid (<0, >100, ทศนิยม, ตัวอักษร, ว่าง) และทดสอบค่าขอบเขต BVA ที่ -1, 0, 1, 99, 100, 101 ส่วนไฟล์ PDF (≤5MB): ทดสอบไฟล์ PDF ปกติ (1KB), พอดีขอบ 5MB, เกินขอบ 5MB+1B, ไฟล์ว่าง 0B, ไฟล์นามสกุลอื่น (.jpg/.exe), และไฟล์ที่ไม่ใช่ PDF แต่เปลี่ยนนามสกุลเป็น .pdf (ตรวจ magic bytes/MIME)',
      expectedConceptsJson: ['BVA (-1,0,1,99,100,101)', 'Invalid types & null', 'File size edges (0B, 5MB, 5MB+1B)', 'MIME/magic-byte spoofing'],
      keyPointsJson: ['Applies both EP and BVA explicitly', 'Covers file spoofing and empty files'],
      acceptableAlternativesJson: ['Including encrypted/corrupted PDF negative test case'],
      commonMistakesJson: ['Testing only score=50 and a 1MB PDF'],
    },
    {
      referenceId: 'REF-QA-API-002',
      questionId: 'SW-QA-API-002',
      locale: 'en',
      answerStructure: 'TEST_DESIGN',
      referenceAnswer:
        'Beyond 200/204 for an authorized owner, test: (1) 401 when Authorization header is missing/expired; (2) 403 BOLA/IDOR when User B tries deleting User A’s resume; (3) 404 for non-existent ID and 400 for malformed ID; (4) idempotency when calling DELETE twice; and (5) persistence verification confirming the DB record is soft-deleted/removed, the MinIO object is cleaned up, and subsequent GET/export endpoints no longer expose the deleted data.',
      expectedConceptsJson: ['401 Auth & 403 IDOR/BOLA', '400/404 invalid IDs', 'Repeated DELETE behavior', 'DB + MinIO side-effect verification'],
      keyPointsJson: ['Tests authorization boundaries', 'Verifies actual storage/DB state after API call'],
      acceptableAlternativesJson: ['Checking AuditLog entry creation for PDPA deletion compliance'],
      commonMistakesJson: ['Checking only HTTP 200 status without verifying authorization or persistence'],
    },
    {
      referenceId: 'REF-QA-FLAKY-003',
      questionId: 'SW-QA-FLAKY-003',
      locale: 'en',
      answerStructure: 'DEBUGGING_WALKTHROUGH',
      referenceAnswer:
        'Inspect CI Playwright traces, console logs, and network timings from failed runs to identify the root cause—usually racing against an async API call, animating DOM elements, unstable CSS selectors, or parallel tests mutating shared records. Fix by waiting on explicit network/UI states (web-first assertions like expect(locator).toBeVisible()), using stable data-testid locators, isolating per-test seed data, and verifying with repeated runs (--repeat-each=20) in CI.',
      expectedConceptsJson: ['Trace/video diagnostics', 'Web-first auto-waiting assertions', 'Isolated test data', 'Stress-run verification'],
      keyPointsJson: ['Never mask race conditions with sleep()', 'Isolates data and async timing'],
      acceptableAlternativesJson: ['Mocking unstable third-party payment gateways in E2E while keeping contract tests separate'],
      commonMistakesJson: ['Adding waitForTimeout(5000) or ignoring flaky retries permanently'],
    },
    {
      referenceId: 'REF-QA-TRIAGE-TH-004',
      questionId: 'SW-QA-TRIAGE-TH-004',
      locale: 'th',
      answerStructure: 'CONCEPT_EXPLANATION',
      referenceAnswer:
        'Severity คือระดับความรุนแรงของผลกระทบต่อระบบหรือการทำงาน ส่วน Priority คือความเร่งด่วนทางธุรกิจที่ต้องรีบแก้ไข ตัวอย่าง High Severity / Low Priority: ฟีเจอร์ส่งออกรายงานเก่าที่ใช้งานปีละครั้งเกิด crash บนเบราว์เซอร์รุ่นเก่ามาก (พังหนักแต่คนใช้น้อยและไม่เร่งด่วน) ตัวอย่าง Low Severity / High Priority: ชื่อบริษัทหรือราคาบนหน้า Landing Page สะกดผิดก่อนเปิดตัวแคมเปญวันพรุ่งนี้ (ระบบไม่พังแต่กระทบภาพลักษณ์และต้องแก้ด่วน)',
      expectedConceptsJson: ['Severity = impact', 'Priority = urgency', 'Accurate High Sev/Low Prio example', 'Accurate Low Sev/High Prio example'],
      keyPointsJson: ['Clearly differentiates impact vs urgency', 'Realistic software examples'],
      acceptableAlternativesJson: ['Any realistic domain-specific pair demonstrating impact vs business urgency'],
      commonMistakesJson: ['Treating Severity and Priority as identical concepts'],
    },
    {
      referenceId: 'REF-FS-ARCH-001',
      questionId: 'SW-FS-ARCH-001',
      locale: 'en',
      answerStructure: 'TRADEOFF_ANALYSIS',
      referenceAnswer:
        'Next.js validates file type/size client-side and uploads to NestJS; NestJS re-validates MIME/size server-side, streams the raw file to MinIO, creates a PENDING Document record in PostgreSQL, enqueues a BullMQ job in Redis, and returns 202 Accepted immediately. A worker invokes the stateless FastAPI parser via internal API key, NestJS persists parsed results and separates PII into PiiVault, and the frontend polls job status with clear loading/error/retry states.',
      expectedConceptsJson: ['Server-side validation + MinIO upload', 'Async Redis/BullMQ 202 Accepted', 'NestJS Core DB ownership', 'Transparent UI status & retries'],
      keyPointsJson: ['Non-blocking async pipeline', 'Preserves NestJS/FastAPI boundary and PII isolation'],
      acceptableAlternativesJson: ['Using Server-Sent Events (SSE) or WebSockets instead of polling for job progress'],
      commonMistakesJson: ['Running slow OCR/LLM parsing synchronously inside the upload HTTP request', 'Letting AI Service write directly to Core DB'],
    },
    {
      referenceId: 'REF-SHARED-BEH-OWN-005',
      questionId: 'SW-SHARED-BEH-OWN-005',
      locale: 'en',
      answerStructure: 'STAR',
      referenceAnswer:
        'A strong response uses STAR without fabricating metrics: describes the real Situation (what broke and impact), own Task (responsibility to diagnose and resolve), concrete Actions (reproducing locally, inspecting logs/diff, applying a clean fix, communicating transparently with the team, and adding a regression unit test or CI check), and measurable Result (service restored and defect class prevented going forward).',
      expectedConceptsJson: ['Situation', 'Task', 'Action (fix + communication + prevention)', 'Result'],
      keyPointsJson: ['Honest accountability', 'Concrete root-cause fix and preventive test'],
      starComponentsJson: {
        situation: 'Unexpected defect caused by candidate change in a real project',
        task: 'Diagnose root cause, restore stability, and prevent recurrence',
        action: 'Reproduced defect, communicated transparently, deployed tested fix, added automated regression test',
        result: 'Resolved cleanly and prevented similar regressions in CI',
      },
      acceptableAlternativesJson: ['Academic capstone, open-source contribution, or personal project example for entry-level candidates'],
      commonMistakesJson: ['Blaming teammates/QA without explaining own learning', 'Giving a vague story with no concrete preventive step'],
    },
  ];

  for (const ref of ds05Records) {
    await prisma.interviewReferenceAnswer.upsert({
      where: {
        referenceId_version: {
          referenceId: ref.referenceId,
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        ...ref,
        sourceRefsJson: [{ title: 'InterviewX Software & IT Curated Bank v1.0', origin: 'CURATED_SOFTWARE_IT_BANK' }],
        version: '1.0.0',
        lifecycleStatus: 'VALIDATED',
      },
    });
  }

  // =========================================================================
  // 6. Flexible Rubrics (+2 Specialized Software & IT Rubrics)
  // =========================================================================
  const techFw = await prisma.interviewEvaluationFramework.findFirst({
    where: { frameworkType: 'TECHNICAL' },
  });
  const sjtFw = await prisma.interviewEvaluationFramework.findFirst({
    where: { frameworkType: 'SITUATIONAL_JUDGMENT' },
  });

  if (techFw) {
    await prisma.interviewFlexibleRubric.upsert({
      where: {
        rubricCode_version: {
          rubricCode: 'RUB-QA-TEST-01',
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        rubricCode: 'RUB-QA-TEST-01',
        frameworkId: techFw.id,
        name: 'QA & Software Testing Rubric (0–100 Scale)',
        description: 'Evaluates test case design (EP/BVA), API & security verification, bug reproducibility, and risk-based triage.',
        scoringScaleJson: { min: 0, max: 100, type: 'numeric' },
        criteriaJson: [
          { name: 'Test Design Rigor (EP/BVA & Edge Cases)', weight: 0.35, description: 'Covers valid, invalid, boundary, and null/empty inputs systematically' },
          { name: 'Root-Cause & Debugging Logic', weight: 0.25, description: 'Uses logs/traces/isolation instead of guesswork or sleep() workarounds' },
          { name: 'Security, Auth & Data Integrity Checks', weight: 0.2, description: 'Checks 401/403 IDOR, storage side effects, and PII safety' },
          { name: 'Bug Report Clarity & Risk Prioritization', weight: 0.2, description: 'Distinguishes severity vs priority with reproducible steps' },
        ],
        performanceLevelsJson: [
          { level: 'Excellent', min: 85, max: 100 },
          { level: 'Good', min: 70, max: 84 },
          { level: 'Average', min: 50, max: 69 },
          { level: 'Needs Improvement', min: 0, max: 49 },
        ],
        weightsJson: { test_design: 0.35, debugging: 0.25, security: 0.2, clarity: 0.2 },
        passingThreshold: 70,
        applicabilityJson: { roles: ['qa_software_tester', 'full_stack_developer'], stages: ['INTERNSHIP', 'ENTRY_LEVEL'] },
        version: '1.0.0',
        status: 'VALIDATED',
      },
    });
  }

  if (sjtFw) {
    await prisma.interviewFlexibleRubric.upsert({
      where: {
        rubricCode_version: {
          rubricCode: 'RUB-ETHICS-PDPA-01',
          version: '1.0.0',
        },
      },
      update: {},
      create: {
        rubricCode: 'RUB-ETHICS-PDPA-01',
        frameworkId: sjtFw.id,
        name: 'Software Engineering Ethics & PDPA Situational Rubric (0–100 Scale)',
        description: 'Evaluates ethical reasoning, PDPA/PII protection, transparent escalation, and recognition of multiple defensible trade-offs.',
        scoringScaleJson: { min: 0, max: 100, type: 'numeric' },
        criteriaJson: [
          { name: 'Privacy & Security Risk Recognition', weight: 0.35, description: 'Identifies PDPA/PII or production safety risks without downplaying them' },
          { name: 'Stakeholder & Trade-off Reasoning', weight: 0.3, description: 'Weighs delivery constraints against compliance and user trust' },
          { name: 'Actionable Mitigation & Remediation', weight: 0.2, description: 'Proposes both immediate containment and long-term technical prevention' },
          { name: 'Transparency & Professional Ownership', weight: 0.15, description: 'Communicates risks honestly rather than silently bypassing controls' },
        ],
        performanceLevelsJson: [
          { level: 'Excellent', min: 85, max: 100 },
          { level: 'Good', min: 70, max: 84 },
          { level: 'Average', min: 50, max: 69 },
          { level: 'Needs Improvement', min: 0, max: 49 },
        ],
        weightsJson: { risk_recognition: 0.35, reasoning: 0.3, mitigation: 0.2, transparency: 0.15 },
        passingThreshold: 70,
        applicabilityJson: { roles: ['frontend_developer', 'backend_developer', 'qa_software_tester', 'full_stack_developer'] },
        version: '1.0.0',
        status: 'VALIDATED',
      },
    });
  }

  const [c1, c2, c3, c4, c5, cRub] = await Promise.all([
    prisma.interviewRoleCompetency.count(),
    prisma.interviewTechnicalKnowledge.count(),
    prisma.interviewQuestionBankItem.count(),
    prisma.interviewRubricAnchor.count(),
    prisma.interviewReferenceAnswer.count(),
    prisma.interviewFlexibleRubric.count(),
  ]);

  console.log(
    `Software & IT expansion complete! Counts => DS01:${c1}, DS02:${c2}, DS03:${c3}, DS04:${c4}, DS05:${c5}, FlexibleRubrics:${cRub}`,
  );
}

main()
  .catch((err) => {
    console.error('Seed failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
