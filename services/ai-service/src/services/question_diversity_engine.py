"""Context-Aware Skill Decomposition, Question & Answer Blueprinting, 5-Level Semantic
Duplicate Detection & Targeted Regeneration Engine for InterviewX.

Permanently fixes duplicate question AND answer generation by:
1. Context-aware decomposition (broad skills -> distinct subskills; narrow/atomic skills ->
   preserve exact skill while varying assessment dimensions, scenarios & cognitive demands).
2. Generating unique QuestionBlueprints with explicit assessment_dimension, framework
   (STAR is optional, never mandatory), rubric_reference, expected_evidence & constraints.
3. 5-level duplicate detection (EXACT, NEAR, SEMANTIC, SAME_ASSESSMENT_INTENT,
   SAME_SCENARIO, REQUIRES_HUMAN_REVIEW, UNIQUE) across Thai and English.
4. Targeted single-slot regeneration preserving valid items and surfacing quality warnings.
5. Blueprint-grounded diverse Interview Answers with non-STAR framework adherence and
   structured evidence classification (candidate_provided / missing / inferred / review).
"""

from __future__ import annotations

import hashlib
import math
import re
import unicodedata
from dataclasses import dataclass
from typing import Any, Callable, Dict, List, Literal, Optional, Sequence, Tuple

from pydantic import BaseModel, Field

from src.services.language_config import (
    localize_interview_category_th,
    localize_profession_th,
    localize_seniority_th,
)

DuplicateClassification = Literal[
    "UNIQUE",
    "EXACT_DUPLICATE",
    "NEAR_DUPLICATE",
    "SEMANTIC_DUPLICATE",
    "SAME_ASSESSMENT_INTENT",
    "SAME_SCENARIO",
    "REQUIRES_HUMAN_REVIEW",
]

EvaluationFrameworkName = Literal[
    "TECHNICAL",
    "PROBLEM_SOLVING",
    "COMPETENCY_BASED",
    "CASE_BASED",
    "SITUATIONAL_JUDGMENT",
    "KNOWLEDGE_BASED",
    "COMMUNICATION",
    "STAR_BEHAVIORAL",
]


@dataclass(frozen=True)
class DuplicateThresholds:
    near_duplicate_text: float = 0.72
    semantic_duplicate: float = 0.62
    same_intent: float = 0.60
    same_scenario: float = 0.72
    requires_review: float = 0.45
    subskill_overlap_boost: float = 0.15


class SubskillSpec(BaseModel):
    subskill_key: str
    subskill_name: str
    subskill_name_th: str
    assessment_dimension: str
    assessment_dimension_th: str
    assessment_focus: str
    assessment_focus_th: str
    question_intent: str
    question_intent_th: str
    question_type: str
    evaluation_framework: EvaluationFrameworkName
    scenario_en: str
    scenario_th: str
    question_en: str
    question_th: str
    answer_excellent_en: str
    answer_excellent_th: str
    answer_good_en: str
    answer_good_th: str
    answer_weak_en: str
    answer_weak_th: str
    competencies_en: List[str]
    competencies_th: List[str]
    expected_evidence_en: List[str]
    expected_evidence_th: List[str]
    red_flags_en: List[str]
    red_flags_th: List[str]
    follow_ups_en: List[str]
    follow_ups_th: List[str]
    rubric_scale: str = "0-100"
    rubric_criteria: List[str] = Field(default_factory=list)


class QuestionBlueprint(BaseModel):
    question_id: str
    job_role: str
    primary_skill: str
    subskill_key: str
    subskill: str
    competency: str
    assessment_dimension: str
    assessment_focus: str
    question_intent: str
    question_type: str
    scenario_context: str
    expected_evidence: List[str]
    expected_signals: List[Dict[str, str]]
    evaluation_criteria: List[str]
    rubric_reference: str
    generation_constraints: List[str]
    difficulty_level: str
    applicable_evaluation_framework: EvaluationFrameworkName
    applicable_rubric: Dict[str, Any]
    language: str = "en"


class DuplicateCheckResult(BaseModel):
    classification: DuplicateClassification
    matched_question_id: Optional[str] = None
    exact_match: bool = False
    text_similarity: float = 0.0
    semantic_similarity: float = 0.0
    intent_similarity: float = 0.0
    subskill_overlap: float = 0.0
    scenario_similarity: float = 0.0
    rationale: str = ""


class GenerationQualityMetrics(BaseModel):
    requested_count: int
    generated_count: int
    unique_count: int
    exact_duplicate_rate: float
    near_duplicate_rate: float
    semantic_duplicate_rate: float
    assessment_intent_diversity: float
    scenario_diversity: float
    subskill_coverage: float
    competency_coverage: float
    assessment_dimension_coverage: float
    question_relevance: float
    role_relevance: float
    skill_relevance: float
    blueprint_compliance: float
    regeneration_attempts: int
    successful_regenerations: int
    successful_regeneration_rate: float
    warnings: List[str] = Field(default_factory=list)


class DiverseBatchResult(BaseModel):
    requested_count: int
    generated_count: int
    items: List[Dict[str, Any]]
    blueprints: List[QuestionBlueprint]
    metrics: GenerationQualityMetrics
    warnings: List[str] = Field(default_factory=list)


# ==============================================================================
# 1. Subskill Catalogs (Distinct Questions + Distinct Non-STAR / STAR Answers)
# ==============================================================================

_SUBSKILL_LIBRARY: Dict[str, SubskillSpec] = {
    "frontend_architecture": SubskillSpec(
        subskill_key="frontend_architecture",
        subskill_name="Frontend Architecture & Component Design",
        subskill_name_th="สถาปัตยกรรมหน้าเว็บและการออกแบบคอมโพเนนต์",
        assessment_dimension="System Design",
        assessment_dimension_th="การออกแบบระบบ",
        assessment_focus="Frontend Architecture",
        assessment_focus_th="สถาปัตยกรรมหน้าเว็บและการจัดการ State",
        question_intent="Evaluate component decomposition, state ownership, and predictable UI rendering.",
        question_intent_th="ประเมินการแยกโครงสร้างคอมโพเนนต์ การจัดการสถานะ และการควบคุมการเรนเดอร์หน้าเว็บ",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="A multi-step dashboard with shared filters, optimistic updates, and role-based UI sections.",
        scenario_th="แดชบอร์ดหลายขั้นตอนที่มีตัวกรองร่วมกัน การอัปเดตแบบทันที และส่วนแสดงผลตามสิทธิ์ผู้ใช้",
        question_en=(
            "When building a complex {role} feature for {skill} with shared filters and real-time updates, "
            "how do you structure component boundaries, decide local vs. global state management, and avoid unnecessary re-renders?"
        ),
        question_th=(
            "เมื่อพัฒนาฟีเจอร์ในบทบาท{role}ด้าน{skill}ที่มีตัวกรองข้อมูลร่วมกันและอัปเดตแบบเรียลไทม์ "
            "คุณออกแบบขอบเขตคอมโพเนนต์ แยกสถานะระดับท้องถิ่นกับระดับส่วนกลาง และป้องกันการเรนเดอร์ซ้ำโดยไม่จำเป็นอย่างไร?"
        ),
        answer_excellent_en=(
            "I split the dashboard into presentational components and a focused container layer. "
            "Server-fetched filter results stay in a query cache keyed by filter parameters, while transient form drafts stay in local component state. "
            "Only cross-cutting session/filter context is lifted to shared state, with selective subscriptions and memoized list rows so updating one filter does not re-render unrelated panels. "
            "For optimistic updates, I snapshot the previous cache entry and roll back cleanly with an inline error notice if the API returns 4xx/5xx."
        ),
        answer_excellent_th=(
            "ผมแยกโครงสร้างเป็นคอมโพเนนต์ส่วนแสดงผลกับส่วนจัดการข้อมูลอย่างชัดเจน "
            "ข้อมูลที่ดึงจากเซิร์ฟเวอร์เก็บในแคชคำขอตามพารามิเตอร์ตัวกรอง ส่วนค่าที่กำลังกรอกในฟอร์มเก็บเป็นสถานะระดับท้องถิ่น "
            "จะยกขึ้นสถานะส่วนกลางเฉพาะตัวกรองที่ใช้ร่วมกันหลายหน้า และแยกการรับข้อมูลเฉพาะจุดเพื่อลดการเรนเดอร์ซ้ำ "
            "ส่วนการอัปเดตหน้าจอล่วงหน้าจะสำรองข้อมูลเดิมไว้ก่อนเพื่อย้อนกลับพร้อมแจ้งเตือนทันทีหาก API ตอบกลับผิดพลาด"
        ),
        answer_good_en=(
            "I keep local UI state inside each component, lift shared filters to a parent or store, and cache API data separately so components stay modular and predictable."
        ),
        answer_good_th=(
            "ผมเก็บสถานะ UI เฉพาะจุดไว้ในคอมโพเนนต์ ยกเฉพาะตัวกรองที่ใช้ร่วมกันขึ้นสถานะส่วนกลาง และแยกแคชข้อมูล API เพื่อให้ดูแลโค้ดง่าย"
        ),
        answer_weak_en=(
            "I usually put all component state into one global object so every screen can access everything easily."
        ),
        answer_weak_th=(
            "ปกติผมเก็บสถานะทุกอย่างไว้ในตัวแปรส่วนกลางก้อนเดียวเพื่อให้ทุกหน้าจอเรียกใช้ได้สะดวกครับ"
        ),
        competencies_en=["Component Architecture", "State Management", "Rendering Optimization"],
        competencies_th=["สถาปัตยกรรมคอมโพเนนต์", "การจัดการสถานะหน้าเว็บ", "การปรับแต่งประสิทธิภาพการแสดงผล"],
        expected_evidence_en=[
            "Separates server cache state from UI ephemeral state",
            "Explains single source of truth and prop-drilling mitigation",
            "Identifies memoization or selective subscription trade-offs",
        ],
        expected_evidence_th=[
            "แยกสถานะข้อมูลจากเซิร์ฟเวอร์ออกจากสถานะ UI ชั่วคราวได้ชัดเจน",
            "อธิบายหลักการกำหนดเจ้าของข้อมูลและลดการส่งข้อมูลซ้อนหลายชั้น",
            "ระบุแนวทางป้องกันการเรนเดอร์ซ้ำพร้อมข้อแลกเปลี่ยน",
        ],
        red_flags_en=["Puts every input field into global store without justification", "Ignores stale UI state on async errors"],
        red_flags_th=["เก็บทุกฟิลด์ของฟอร์มลงสถานะส่วนกลางโดยไม่มีเหตุผล", "ไม่คำนึงถึงสถานะค้างเมื่อเกิดข้อผิดพลาดจาก API"],
        follow_ups_en=["How would you handle optimistic UI rollback if the API mutation fails?"],
        follow_ups_th=["หากการบันทึกข้อมูลฝั่งเซิร์ฟเวอร์ล้มเหลว คุณจะย้อนสถานะหน้าจอที่อัปเดตล่วงหน้าอย่างไร?"],
        rubric_scale="0-100",
        rubric_criteria=["Component Cohesion", "State Ownership Clarity", "Rendering Performance", "Edge-Case Handling"],
    ),
    "backend_api_design": SubskillSpec(
        subskill_key="backend_api_design",
        subskill_name="Backend API Design & Validation",
        subskill_name_th="การออกแบบ Backend API และการตรวจสอบข้อมูล",
        assessment_dimension="Technical Knowledge",
        assessment_dimension_th="ความรู้ทางเทคนิค",
        assessment_focus="Backend API Design",
        assessment_focus_th="การออกแบบ REST API และจัดการข้อผิดพลาด",
        question_intent="Evaluate REST contract design, input DTO validation, idempotency, and structured HTTP error handling.",
        question_intent_th="ประเมินการออกแบบสัญญา REST API การตรวจสอบข้อมูล DTO ความสามารถทำซ้ำ และรหัสสถานะ HTTP",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="Designing a public-facing submission endpoint that must survive client retries and malformed payloads.",
        scenario_th="ออกแบบปลายทาง API สำหรับรับคำขอจากผู้ใช้ที่ต้องรองรับการส่งซ้ำและข้อมูลผิดรูปแบบ",
        question_en=(
            "In a {role} project focused on {skill}, how would you design a REST API endpoint for creating and updating resources "
            "with strict schema validation, idempotency protection, and consistent HTTP status error contracts?"
        ),
        question_th=(
            "ในโครงการ{role}ด้าน{skill} คุณจะออกแบบ REST API สำหรับสร้างและแก้ไขข้อมูลอย่างไร "
            "ให้มีการตรวจสอบโครงสร้างข้อมูลอย่างเข้มงวด ป้องกันคำขอซ้ำซ้อน และคืนรหัสสถานะข้อผิดพลาดอย่างเป็นมาตรฐาน?"
        ),
        answer_excellent_en=(
            "I define resource-oriented endpoints using POST for creation (returning 201 Created) and PUT/PATCH for idempotent updates. "
            "Every request body passes through strict DTO schema validation at the API edge, returning 400 Bad Request with field-level error codes for invalid payloads. "
            "For retry safety on POST, clients supply an Idempotency-Key header stored with a unique constraint and response hash so network retries return the original result instead of creating duplicates. "
            "Authentication failures return 401, RBAC denials return 403, conflicts return 409, and unexpected 500 errors log correlation IDs without exposing stack traces."
        ),
        answer_excellent_th=(
            "ผมออกแบบปลายทางตามทรัพยากรโดยใช้ POST สำหรับสร้างใหม่พร้อมคืนรหัส 201 และ PUT หรือ PATCH สำหรับการแก้ไข "
            "ตรวจสอบข้อมูลนำเข้าด้วย DTO ตั้งแต่ด่านแรก หากไม่ถูกต้องคืน 400 พร้อมระบุฟิลด์ที่ผิดชัดเจน "
            "ป้องกันคำขอซ้ำจากการส่งใหม่ด้วยคีย์อ้างอิงคำขอที่ผูกเงื่อนไขไม่ซ้ำในฐานข้อมูล และแยกใช้ 401, 403, 409 กับ 500 อย่างเป็นระบบโดยไม่เปิดเผยรายละเอียดข้อผิดพลาดภายใน"
        ),
        answer_good_en=(
            "I validate request DTOs on the server before writing to the database, use proper HTTP status codes like 201, 400, 401, 403, and 409, and check for duplicate submission keys."
        ),
        answer_good_th=(
            "ผมตรวจสอบโครงสร้าง DTO ฝั่งเซิร์ฟเวอร์ก่อนบันทึกลงฐานข้อมูล ใช้รหัส HTTP 201, 400, 401, 403 และ 409 ให้ถูกต้อง พร้อมตรวจคีย์ป้องกันคำขอซ้ำ"
        ),
        answer_weak_en=(
            "I make one POST route that returns HTTP 200 with a message string saying whether the request worked or failed."
        ),
        answer_weak_th=(
            "ผมสร้างเส้นทาง POST เดียวแล้วคืนรหัส HTTP 200 พร้อมข้อความบอกว่าสำเร็จหรือไม่สำเร็จครับ"
        ),
        competencies_en=["REST API Semantics", "Schema Validation", "Idempotency & Error Contracts"],
        competencies_th=["หลักการออกแบบ REST API", "การตรวจสอบโครงสร้างข้อมูลนำเข้า", "การป้องกันคำขอซ้ำและการจัดการข้อผิดพลาด"],
        expected_evidence_en=[
            "Contrasts safe/idempotent HTTP methods (GET/PUT/POST/PATCH)",
            "Validates input payload at API boundary before business logic",
            "Returns explicit 4xx vs 5xx error codes with safe diagnostic payloads",
        ],
        expected_evidence_th=[
            "แยกความหมายของ HTTP GET, POST, PUT, PATCH และหลักการทำซ้ำได้อย่างถูกต้อง",
            "ตรวจสอบโครงสร้างข้อมูลด้วย DTO ก่อนส่งต่อให้ตรรกะหลัก",
            "ใช้รหัสสถานะ 400, 401, 403, 404, 409 และ 500 อย่างเหมาะสมโดยไม่เปิดเผยรายละเอียดข้อผิดพลาดภายใน",
        ],
        red_flags_en=["Returns HTTP 200 with error string in body", "Skips server-side validation trusting frontend"],
        red_flags_th=["คืนค่า HTTP 200 แม้เกิดข้อผิดพลาด", "เชื่อใจการตรวจสอบฝั่งหน้าเว็บโดยไม่ตรวจซ้ำฝั่งเซิร์ฟเวอร์"],
        follow_ups_en=["How do you design an idempotency key to prevent duplicate orders on network timeouts?"],
        follow_ups_th=["คุณออกแบบรหัสอ้างอิงคำขออย่างไรเพื่อป้องกันการสร้างรายการซ้ำเมื่อเครือข่ายหลุด?"],
        rubric_scale="0-100",
        rubric_criteria=["HTTP Semantics Accuracy", "Input Validation Rigor", "Idempotency Design", "Error Contract Clarity"],
    ),
    "database_transactions": SubskillSpec(
        subskill_key="database_transactions",
        subskill_name="Database Design & Transaction Management",
        subskill_name_th="การออกแบบฐานข้อมูลและการจัดการทรานแซกชัน",
        assessment_dimension="Decision-making",
        assessment_dimension_th="การตัดสินใจเชิงเทคนิค",
        assessment_focus="Database Design & Transactions",
        assessment_focus_th="การออกแบบฐานข้อมูลเชิงสัมพันธ์และ ACID Transactions",
        question_intent="Evaluate relational schema modeling, B-Tree indexing strategy, and ACID transaction integrity under concurrency.",
        question_intent_th="ประเมินการออกแบบตารางเชิงสัมพันธ์ การสร้างดัชนี และการรักษาความสมบูรณ์ของข้อมูลด้วย ACID Transaction",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="Concurrent updates across inventory, order, and audit tables during peak traffic.",
        scenario_th="การบันทึกข้อมูลหลายตารางพร้อมกันระหว่างตารางคำสั่งซื้อ สต็อก และประวัติการใช้งานในช่วงที่มีผู้ใช้หนาแน่น",
        question_en=(
            "For a {role} system applying {skill}, how do you model relational tables with foreign-key constraints, choose indexes "
            "for high-read queries, and guarantee ACID transaction consistency when multiple writes happen concurrently?"
        ),
        question_th=(
            "สำหรับระบบในงาน{role}ด้าน{skill} คุณออกแบบโครงสร้างตารางเชิงสัมพันธ์พร้อมคีย์อ้างอิง เลือกสร้างดัชนีให้คิวรีเร็ว "
            "และรับประกันความถูกต้องแบบ ACID เมื่อมีคำสั่งเขียนข้อมูลพร้อมกันหลายรายการอย่างไร?"
        ),
        answer_excellent_en=(
            "I normalize core entities with foreign-key and check constraints so invalid states cannot be persisted. "
            "I create composite B-Tree indexes aligned with the most selective WHERE and ORDER BY predicates while avoiding redundant indexes that slow down writes. "
            "Multi-table updates (inventory deduction, order insert, audit log) run inside a single ACID database transaction using row-level locking or optimistic version checks so any partial failure rolls back atomically without overselling."
        ),
        answer_excellent_th=(
            "ผมออกแบบตารางเชิงสัมพันธ์พร้อมคีย์อ้างอิงและเงื่อนไขตรวจสอบเพื่อป้องกันข้อมูลผิดรูป "
            "เลือกสร้างดัชนีแบบผสมให้ตรงกับเงื่อนไขการค้นหาและเรียงลำดับที่ใช้บ่อยโดยไม่สร้างเกินจำเป็นจนกระทบความเร็วการเขียน "
            "การแก้ไขหลายตารางพร้อมกันจะห่อไว้ใน ACID ทรานแซกชันเดียวพร้อมการล็อกระดับแถวหรือตรวจสอบเวอร์ชันข้อมูลเพื่อให้ย้อนกลับอัตโนมัติหากขั้นตอนใดล้มเหลว"
        ),
        answer_good_en=(
            "I wrap multi-table updates in a database transaction with rollback on error, enforce foreign keys, and add indexes on frequently filtered foreign-key and status columns."
        ),
        answer_good_th=(
            "ผมห่อการแก้ไขหลายตารางไว้ในทรานแซกชันที่ย้อนกลับได้เมื่อผิดพลาด กำหนดคีย์อ้างอิง และสร้างดัชนีในคอลัมน์ที่ถูกค้นหาบ่อย"
        ),
        answer_weak_en=(
            "I update each table with separate queries and index every column so reads are always fast."
        ),
        answer_weak_th=(
            "ผมอัปเดตทีละตารางแยกกันแล้วสร้างดัชนีทุกคอลัมน์เพื่อให้การอ่านข้อมูลเร็วเสมอครับ"
        ),
        competencies_en=["Relational Data Modeling", "Query Indexing", "Transaction Isolation & Concurrency"],
        competencies_th=["การออกแบบฐานข้อมูลเชิงสัมพันธ์", "การปรับแต่งดัชนีคิวรี", "การจัดการทรานแซกชันและการทำงานพร้อมกัน"],
        expected_evidence_en=[
            "Uses atomic transactions with rollback on partial failure",
            "Explains index selectivity and read-vs-write overhead",
            "Addresses race conditions via row locking or optimistic concurrency",
        ],
        expected_evidence_th=[
            "ใช้ทรานแซกชันแบบสมบูรณ์และย้อนกลับอัตโนมัติเมื่อขั้นตอนกลางทางล้มเหลว",
            "อธิบายการเลือกคอลัมน์ทำดัชนีและผลกระทบต่อการเขียนข้อมูล",
            "ระบุแนวทางป้องกันการชนกันของข้อมูลพร้อมกันด้วยการล็อกแถวหรือตรวจสอบเวอร์ชันข้อมูล",
        ],
        red_flags_en=["Executes multi-table writes sequentially without transactions", "Adds indexes to every column blindly"],
        red_flags_th=["เขียนหลายตารางต่อเนื่องโดยไม่ห่อด้วยทรานแซกชัน", "สร้างดัชนีทุกคอลัมน์โดยไม่วิเคราะห์รูปแบบคิวรี"],
        follow_ups_en=["How would you diagnose a slow PostgreSQL query using EXPLAIN ANALYZE?"],
        follow_ups_th=["คุณจะตรวจสอบแผนการทำงานของคิวรีฐานข้อมูลที่ทำงานช้าอย่างไร?"],
        rubric_scale="0-100",
        rubric_criteria=["Schema Normalization", "Index Strategy", "Transaction Atomicity", "Concurrency Safety"],
    ),
    "system_integration": SubskillSpec(
        subskill_key="system_integration",
        subskill_name="System Integration & Async Workflows",
        subskill_name_th="การเชื่อมต่อระบบและงานประมวลผลเบื้องหลัง",
        assessment_dimension="System Design",
        assessment_dimension_th="การออกแบบสถาปัตยกรรมระบบ",
        assessment_focus="System Integration",
        assessment_focus_th="การเชื่อมต่อบริการภายนอกและคิวงานเบื้องหลัง",
        question_intent="Evaluate resilient service-to-service integration, timeouts, retries, queues, and decoupling.",
        question_intent_th="ประเมินการออกแบบการเชื่อมต่อข้ามบริการ การตั้งเวลารอ การลองซ้ำ คิวงาน และลดการพึ่งพากันโดยตรง",
        question_type="CASE_BASED",
        evaluation_framework="CASE_BASED",
        scenario_en="Integrating a third-party webhook and background worker that occasionally slows down or times out.",
        scenario_th="เชื่อมต่อระบบกับบริการภายนอกและคิวงานเบื้องหลังที่บางครั้งตอบสนองช้าหรือขัดข้องชั่วคราว",
        question_en=(
            "Suppose your {role} application ({skill}) depends on an external service that intermittently times out. "
            "How would you decouple the integration using background queues, timeouts, bounded retries, and dead-letter handling?"
        ),
        question_th=(
            "สมมติระบบงาน{role}ด้าน{skill}ของคุณต้องเชื่อมต่อบริการภายนอกที่บางครั้งตอบสนองช้าหรือล่มชั่วคราว "
            "คุณจะแยกการทำงานด้วยคิวงานเบื้องหลัง ตั้งค่าเวลารอ การลองซ้ำแบบจำกัดครั้ง และจัดการงานที่ล้มเหลวอย่างไร?"
        ),
        answer_excellent_en=(
            "I accept the user request quickly, persist a job record, and enqueue an asynchronous worker task so slow external calls never tie up HTTP request workers. "
            "The worker invokes the external API with strict connect/read timeouts, bounded exponential backoff retries for transient 5xx/network errors, and a circuit breaker when failure rates spike. "
            "Jobs exceeding max retries move to a dead-letter queue with structured error context for safe replay, and consumers use idempotency keys to avoid duplicate side effects."
        ),
        answer_excellent_th=(
            "ผมตอบกลับคำขอผู้ใช้ทันทีหลังบันทึกสถานะงานลงฐานข้อมูล แล้วส่งต่อให้คิวงานเบื้องหลังเรียกบริการภายนอก "
            "กำหนดเวลารอสูงสุดที่ชัดเจน ตั้งการลองซ้ำแบบเว้นระยะเพิ่มขึ้นพร้อมจำกัดจำนวนครั้ง และตัดวงจรชั่วคราวเมื่อบริการปลายทางขัดข้องต่อเนื่อง "
            "งานที่ลองครบแล้วยังไม่สำเร็จจะถูกส่งเข้าคิวพักงานเพื่อตรวจสอบและสั่งรันซ้ำอย่างปลอดภัยโดยป้องกันผลกระทบซ้ำซ้อน"
        ),
        answer_good_en=(
            "I push external calls into a Redis/BullMQ background queue with a timeout and 3 retries, and log failed jobs for manual inspection."
        ),
        answer_good_th=(
            "ผมย้ายการเรียกบริการภายนอกไปทำงานบนคิวเบื้องหลังพร้อมตั้งเวลารอสูงสุดและลองซ้ำแบบจำกัดครั้ง พร้อมบันทึกประวัติงานที่ล้มเหลว"
        ),
        answer_weak_en=(
            "I call the external API directly inside the HTTP handler and keep retrying in a while loop until it succeeds."
        ),
        answer_weak_th=(
            "ผมเรียก API ภายนอกตรงในคำขอหน้าเว็บและวนลูปลองซ้ำจนกว่าจะตอบกลับสำเร็จครับ"
        ),
        competencies_en=["Service Integration", "Resilience Patterns", "Asynchronous Processing"],
        competencies_th=["การเชื่อมต่อระหว่างระบบ", "การออกแบบระบบให้ทนทานต่อความล้มเหลว", "การประมวลผลแบบอะซิงโครนัส"],
        expected_evidence_en=[
            "Separates synchronous user response from slow background job",
            "Defines exponential backoff, retry cap, and circuit breaker/timeout",
            "Includes dead-letter queue and idempotent consumer handling",
        ],
        expected_evidence_th=[
            "แยกการตอบกลับผู้ใช้ทันทีออกจากงานเบื้องหลังที่ใช้เวลานาน",
            "กำหนดเวลารอสูงสุด การเว้นระยะลองซ้ำ และการจำกัดจำนวนครั้งลองซ้ำ",
            "มีแนวทางจัดการงานที่ล้มเหลวซ้ำผ่านคิวพักงานและป้องกันการประมวลผลซ้ำ",
        ],
        red_flags_en=["Blocks HTTP request thread indefinitely waiting for third-party API", "Uses infinite retry loops"],
        red_flags_th=["ให้คำขอ HTTP รอค้างไปเรื่อยๆ โดยไม่ตั้งเวลารอสูงสุด", "สั่งลองซ้ำไม่จำกัดจนระบบล่ม"],
        follow_ups_en=["How do you notify the user cleanly once the asynchronous background job finishes or fails?"],
        follow_ups_th=["คุณจะแจ้งสถานะให้ผู้ใช้ทราบอย่างชัดเจนอย่างไรเมื่องานเบื้องหลังเสร็จสิ้นหรือล้มเหลว?"],
        rubric_scale="0-100",
        rubric_criteria=["Decoupling Design", "Timeout & Retry Policy", "Failure Isolation", "Operational Observability"],
    ),
    "performance_optimization": SubskillSpec(
        subskill_key="performance_optimization",
        subskill_name="Performance Profiling & Optimization",
        subskill_name_th="การวัดผลและปรับปรุงประสิทธิภาพระบบ",
        assessment_dimension="Problem-solving",
        assessment_dimension_th="การแก้ปัญหา",
        assessment_focus="Performance Optimization",
        assessment_focus_th="การวิเคราะห์คอขวดและปรับแต่งประสิทธิภาพ",
        question_intent="Evaluate measurement-driven profiling, caching trade-offs, pagination, and bottleneck elimination.",
        question_intent_th="ประเมินการวิเคราะห์คอขวดจากข้อมูลจริง การใช้แคชอย่างเหมาะสม การแบ่งหน้า และการลดความหน่วง",
        question_type="PROBLEM_SOLVING",
        evaluation_framework="PROBLEM_SOLVING",
        scenario_en="P95 latency degraded from 300ms to 4.5s after traffic and dataset volume grew 10x.",
        scenario_th="ความหน่วง P95 ของระบบเพิ่มขึ้นจาก 300ms เป็น 4.5 วินาทีหลังจากปริมาณข้อมูลและผู้ใช้เพิ่มขึ้น 10 เท่า",
        question_en=(
            "A key workflow in your {role} service ({skill}) slowed from 300ms to 4.5s at P95 as data grew 10x. "
            "Walk through how you profile the bottleneck end-to-end and prioritize fixes such as pagination, caching, and query tuning."
        ),
        question_th=(
            "ฟีเจอร์หลักในระบบ{role}ด้าน{skill}ช้าลงจาก 300ms เป็น 4.5 วินาทีที่ P95 เมื่อข้อมูลโตขึ้น 10 เท่า "
            "คุณจะวัดผลหาคอขวดตั้งแต่ต้นทางถึงปลายทาง และจัดลำดับการแก้ไขเช่นการแบ่งหน้า แคช และการปรับคิวรีอย่างไร?"
        ),
        answer_excellent_en=(
            "First, I break down the 4.5s P95 latency across browser network waterfall, API compute time, and database execution plans instead of guessing. "
            "Typically 10x data growth exposes missing indexes, N+1 ORM queries, or unpaginated list endpoints. "
            "I prioritize highest-impact, lowest-risk fixes: add cursor/offset pagination, eliminate N+1 queries with explicit joins/selects, add targeted indexes verified with query plans, and introduce scoped Redis caching with explicit TTL and write-invalidation only for read-heavy hot keys."
        ),
        answer_excellent_th=(
            "ขั้นแรกผมวัดแยกเวลาของ P95 ระหว่างเครือข่ายหน้าเว็บ เวลาประมวลผล API และแผนการทำงานของฐานข้อมูลก่อนลงมือแก้ "
            "เมื่อข้อมูลโต 10 เท่ามักพบปัญหาคิวรีซ้ำแบบ N+1 การดึงข้อมูลทั้งหมดโดยไม่แบ่งหน้า หรือขาดดัชนี "
            "ผมจึงจัดลำดับแก้จากจุดที่เห็นผลชัดและเสี่ยงต่ำที่สุด ได้แก่ เพิ่มการแบ่งหน้า ยุบรวมคิวรีที่ซ้ำ เพิ่มดัชนีที่วัดผลได้จริง และใช้แคชพร้อมกำหนดอายุแคชและเงื่อนไขล้างแคชเฉพาะข้อมูลที่อ่านบ่อย"
        ),
        answer_good_en=(
            "I check slow query logs and API timings first, add pagination to large list endpoints, fix N+1 queries, and add caching with TTL for hot read paths."
        ),
        answer_good_th=(
            "ผมตรวจดูคิวรีที่ทำงานช้าและเวลาตอบสนองของ API ก่อน จากนั้นเพิ่มการแบ่งหน้า แก้คิวรีซ้ำ และเพิ่มแคชพร้อมกำหนดอายุแคช"
        ),
        answer_weak_en=(
            "I would immediately upgrade the server RAM and cache the entire database response permanently."
        ),
        answer_weak_th=(
            "ผมจะเพิ่มหน่วยความจำเซิร์ฟเวอร์ทันทีแล้วแคชคำตอบทั้งหมดไว้ตลอดไปครับ"
        ),
        competencies_en=["Performance Profiling", "Caching Strategy", "Latency & Throughput Optimization"],
        competencies_th=["การวิเคราะห์คอขวดประสิทธิภาพ", "กลยุทธ์การใช้แคช", "การลดความหน่วงและเพิ่มปริมาณงาน"],
        expected_evidence_en=[
            "Measures before optimizing (DB query timing, network waterfall, CPU/memory)",
            "Identifies N+1 queries or unbounded list fetches",
            "Explains cache invalidation and TTL trade-offs",
        ],
        expected_evidence_th=[
            "วัดผลจริงก่อนลงมือแก้ เช่น ตรวจเวลาคิวรี ฐานข้อมูล และเครือข่าย",
            "ตรวจหาปัญหา N+1 query หรือการดึงข้อมูลทั้งหมดโดยไม่แบ่งหน้า",
            "อธิบายอายุของแคช (TTL) และวิธีล้างแคชเมื่อข้อมูลเปลี่ยนแปลง",
        ],
        red_flags_en=["Guesses root cause without metrics or profiling", "Caches user-private data in shared keys"],
        red_flags_th=["เดาสาเหตุแล้วแก้โค้ดทันทีโดยไม่วัดผล", "แคชข้อมูลส่วนบุคคลรวมกันโดยไม่แยกสิทธิ์ผู้ใช้"],
        follow_ups_en=["What risks arise if cached data becomes stale after a critical write?"],
        follow_ups_th=["จะเกิดความเสี่ยงอะไรบ้างหากข้อมูลในแคชล้าสมัยหลังจากมีการอัปเดตข้อมูลสำคัญ?"],
        rubric_scale="0-100",
        rubric_criteria=["Diagnostic Method", "Bottleneck Identification", "Optimization Trade-offs", "Verification Metrics"],
    ),
    "security_auth": SubskillSpec(
        subskill_key="security_auth",
        subskill_name="Application Security & Access Control",
        subskill_name_th="ความปลอดภัยแอปพลิเคชันและการควบคุมสิทธิ์",
        assessment_dimension="Risk Management",
        assessment_dimension_th="การบริหารความเสี่ยงและความปลอดภัย",
        assessment_focus="Security & Access Control",
        assessment_focus_th="ความปลอดภัย การยืนยันตัวตน และการป้องกันช่องโหว่",
        question_intent="Evaluate authentication vs authorization, RBAC, OWASP vulnerability prevention, and sensitive data protection.",
        question_intent_th="ประเมินความเข้าใจการยืนยันตัวตน การกำหนดสิทธิ์ RBAC การป้องกันช่องโหว่ความปลอดภัย และการปกป้องข้อมูลอ่อนไหว",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="Protecting multi-role endpoints and sensitive candidate PII from unauthorized access or injection.",
        scenario_th="การปกป้อง API ที่มีหลายบทบาทและข้อมูลส่วนบุคคลของผู้ใช้จากการเข้าถึงโดยไม่ได้รับอนุญาต",
        question_en=(
            "In a {role} application involving {skill}, how do you enforce least-privilege authentication and authorization, "
            "prevent injection/XSS vulnerabilities, and ensure sensitive personal data never leaks into logs or responses?"
        ),
        question_th=(
            "ในระบบ{role}ด้าน{skill} คุณจะวางระบบยืนยันตัวตนและควบคุมสิทธิ์ตามหลักสิทธิ์น้อยที่สุด "
            "ป้องกันช่องโหว่ SQL หรือ XSS และป้องกันไม่ให้ข้อมูลส่วนบุคคลรั่วไหลในประวัติระบบหรือผลลัพธ์อย่างไร?"
        ),
        answer_excellent_en=(
            "I enforce authentication globally via signed short-lived tokens (returning 401 on missing/invalid credentials) and enforce server-side RBAC plus resource ownership checks (returning 403 on unauthorized access). "
            "All database queries use parameterized ORM bindings to eliminate SQL injection, user-rendered strings are escaped to prevent XSS, and secrets stay in environment vaults. "
            "Structured logging middleware strips authorization headers, passwords, and PII fields before writing logs or returning API error bodies."
        ),
        answer_excellent_th=(
            "ผมบังคับยืนยันตัวตนทุกเส้นทางผ่านโทเคนที่มีอายุจำกัด (คืน 401 หากไม่ผ่าน) และตรวจสิทธิ์ RBAC รวมถึงความเป็นเจ้าของข้อมูลฝั่งเซิร์ฟเวอร์เสมอ (คืน 403 หากไม่มีสิทธิ์) "
            "ใช้คำสั่งฐานข้อมูลแบบกำหนดพารามิเตอร์เพื่อป้องกันการแทรกคำสั่ง SQL หลีกเลี่ยงการแสดงโค้ดดิบเพื่อกัน XSS และคัดกรองรหัสผ่าน โทเคน และข้อมูลส่วนบุคคลออกก่อนบันทึกประวัติระบบหรือส่งผลลัพธ์"
        ),
        answer_good_en=(
            "I verify JWT tokens and roles on every backend route, use parameterized queries, and avoid logging sensitive user fields or secrets."
        ),
        answer_good_th=(
            "ผมตรวจโทเคน JWT และบทบาทผู้ใช้ทุกเส้นทางฝั่งเซิร์ฟเวอร์ ใช้คำสั่งฐานข้อมูลแบบกำหนดพารามิเตอร์ และไม่บันทึกข้อมูลอ่อนไหวลงประวัติระบบ"
        ),
        answer_weak_en=(
            "I hide admin buttons in the frontend UI so normal users cannot click them."
        ),
        answer_weak_th=(
            "ผมซ่อนปุ่มผู้ดูแลระบบบนหน้าเว็บเพื่อไม่ให้ผู้ใช้ทั่วไปกดได้ครับ"
        ),
        competencies_en=["Authentication & RBAC", "Vulnerability Mitigation", "Data Privacy & PII Protection"],
        competencies_th=["การยืนยันตัวตนและ RBAC", "การป้องกันช่องโหว่ความปลอดภัย", "การคุ้มครองข้อมูลส่วนบุคคลและ PII"],
        expected_evidence_en=[
            "Distinguishes Authentication (401) from Authorization (403)",
            "Uses parameterized queries, output encoding, and secret env management",
            "Redacts PII/tokens before logging or returning error payloads",
        ],
        expected_evidence_th=[
            "แยกความต่างระหว่างการยืนยันตัวตน (401) และการตรวจสิทธิ์ (403) ได้ชัดเจน",
            "ใช้คำสั่งฐานข้อมูลแบบกำหนดพารามิเตอร์ป้องกันการแทรกคำสั่งและไม่ฝังรหัสลับในโค้ด",
            "ปกปิดข้อมูลส่วนบุคคลและโทเคนก่อนบันทึกลงประวัติระบบหรือส่งออกข้อมูล",
        ],
        red_flags_en=["Relies solely on hiding UI buttons for access control", "Logs passwords or bearer tokens"],
        red_flags_th=["ซ่อนปุ่มบนหน้าเว็บอย่างเดียวโดยไม่ตรวจสิทธิ์ฝั่งเซิร์ฟเวอร์", "บันทึกรหัสผ่านหรือ JWT ลงในประวัติระบบ"],
        follow_ups_en=["Why must object-level ownership still be verified even when a user has a valid JWT?"],
        follow_ups_th=["เหตุใดจึงต้องตรวจความเป็นเจ้าของข้อมูลแม้ผู้ใช้จะมี JWT ที่ยังไม่หมดอายุก็ตาม?"],
        rubric_scale="0-100",
        rubric_criteria=["AuthN vs AuthZ Precision", "Threat Mitigation", "PII & Secret Hygiene", "Defense in Depth"],
    ),
    "testing_debugging": SubskillSpec(
        subskill_key="testing_debugging",
        subskill_name="Testing Strategy & Root-Cause Debugging",
        subskill_name_th="กลยุทธ์การทดสอบและการดีบักหาสาเหตุรากฐาน",
        assessment_dimension="Analytical Thinking",
        assessment_dimension_th="การคิดวิเคราะห์",
        assessment_focus="Testing & Debugging",
        assessment_focus_th="การออกแบบชุดทดสอบและการไล่หาสาเหตุบั๊ก",
        question_intent="Evaluate test pyramid coverage, deterministic reproduction, boundary testing, and regression prevention.",
        question_intent_th="ประเมินการวางแผนทดสอบหลายระดับ การจำลองบั๊กซ้ำอย่างเป็นระบบ การทดสอบค่าขอบเขต และป้องกันบั๊กกลับมาซ้ำ",
        question_type="PROBLEM_SOLVING",
        evaluation_framework="PROBLEM_SOLVING",
        scenario_en="An intermittent defect occurs only in staging under specific user input and timezone settings.",
        scenario_th="พบบั๊กที่เกิดขึ้นเฉพาะบางครั้งบนสภาพแวดล้อมทดสอบเมื่อผู้ใช้กรอกข้อมูลบางรูปแบบหรืออยู่คนละเขตเวลา",
        question_en=(
            "When an intermittent bug appears in a {role} codebase ({skill}) that passes locally but fails in staging, "
            "how do you isolate the root cause deterministically and design unit/integration regression tests so it never recurs?"
        ),
        question_th=(
            "เมื่อพบบั๊กในงาน{role}ด้าน{skill}ที่รันผ่านบนเครื่องตัวเองแต่ล้มเหลวบนสภาพแวดล้อมทดสอบ "
            "คุณจะแยกหาสาเหตุรากฐานอย่างเป็นระบบ และออกแบบชุดทดสอบระดับหน่วยกับระดับเชื่อมต่อเพื่อป้องกันไม่ให้กลับมาเกิดซ้ำอย่างไร?"
        ),
        answer_excellent_en=(
            "I compare environment variables, timezone/locale settings, dependency versions, and request payloads between local and staging to turn the flaky failure into a deterministic local reproduction. "
            "Before editing production logic, I write a failing automated regression test capturing the exact boundary input and UTC/timezone assumption. "
            "After fixing the root cause, I run unit tests for pure logic and integration tests against the real database schema in CI so the defect cannot regress."
        ),
        answer_excellent_th=(
            "ผมเปรียบเทียบค่าตั้งค่าระบบ เขตเวลา เวอร์ชันไลบรารี และข้อมูลคำขอระหว่างเครื่องตัวเองกับสภาพแวดล้อมทดสอบเพื่อจำลองบั๊กให้เกิดขึ้นซ้ำได้แน่นอนก่อน "
            "จากนั้นเขียนชุดทดสอบอัตโนมัติที่จับข้อผิดพลาดดังกล่าวให้ล้มเหลวก่อนลงมือแก้โค้ด "
            "เมื่อแก้ที่สาเหตุรากฐานแล้วจึงยืนยันว่าชุดทดสอบทั้งระดับหน่วยและระดับเชื่อมต่อผ่านทั้งหมดในระบบอัตโนมัติ"
        ),
        answer_good_en=(
            "I inspect staging logs and environment diffs to reproduce the defect reliably, fix the root cause, and add an automated test covering the failing edge case."
        ),
        answer_good_th=(
            "ผมตรวจสอบประวัติการทำงานและความต่างของสภาพแวดล้อมเพื่อจำลองบั๊กให้เกิดซ้ำได้ แล้วแก้ไขพร้อมเพิ่มชุดทดสอบอัตโนมัติป้องกันการเกิดซ้ำ"
        ),
        answer_weak_en=(
            "I restart the staging server and add a try/catch block around the function so it stops throwing errors."
        ),
        answer_weak_th=(
            "ผมรีสตาร์ตเซิร์ฟเวอร์แล้วใส่ตัวดักข้อผิดพลาดครอบฟังก์ชันไว้เพื่อไม่ให้ระบบแจ้ง error ครับ"
        ),
        competencies_en=["Systematic Debugging", "Test Case Design", "Regression Prevention"],
        competencies_th=["การดีบักอย่างเป็นระบบ", "การออกแบบกรณีทดสอบ", "การป้องกันข้อผิดพลาดซ้ำ"],
        expected_evidence_en=[
            "Reproduces defect with minimal inputs, logs, and environment diff",
            "Covers happy path, negative inputs, and boundary conditions",
            "Adds an automated regression test failing before fix and passing after",
        ],
        expected_evidence_th=[
            "เปรียบเทียบสภาพแวดล้อมและจำลองปัญหาด้วยข้อมูลน้อยที่สุดก่อนลงมือแก้",
            "ครอบคลุมกรณีปกติ กรณีผิดพลาด และค่าขอบเขต",
            "เขียนการทดสอบอัตโนมัติที่จับบั๊กได้ก่อนแก้และผ่านหลังแก้ไข",
        ],
        red_flags_en=["Applies trial-and-error hotfixes without reproducing root cause", "Tests only happy path"],
        red_flags_th=["สุ่มแก้โค้ดไปเรื่อยๆ โดยยังไม่ทราบสาเหตุที่แท้จริง", "ทดสอบเฉพาะกรณีที่กรอกข้อมูลถูกต้อง"],
        follow_ups_en=["When do you prefer an integration test over a mocked unit test?"],
        follow_ups_th=["ในกรณีใดที่คุณเลือกเขียนการทดสอบระดับเชื่อมต่อมากกว่าการทดสอบระดับหน่วยที่ใช้ตัวจำลอง?"],
        rubric_scale="0-100",
        rubric_criteria=["Reproduction Discipline", "Root-Cause Isolation", "Boundary Coverage", "Regression Design"],
    ),
    "qa_test_design": SubskillSpec(
        subskill_key="qa_test_design",
        subskill_name="Test Case Design & Equivalence Partitioning",
        subskill_name_th="การออกแบบกรณีทดสอบและค่าขอบเขต",
        assessment_dimension="Role-specific Knowledge",
        assessment_dimension_th="ความรู้เฉพาะตำแหน่งงาน",
        assessment_focus="Test Case Design",
        assessment_focus_th="การออกแบบกรณีทดสอบแบบครอบคลุมทุกขอบเขต",
        question_intent="Evaluate structured test design techniques (equivalence classes, boundary values, negative flows) and traceability.",
        question_intent_th="ประเมินเทคนิคการออกแบบกรณีทดสอบ การแบ่งช่วงข้อมูล ค่าขอบเขต และการเชื่อมโยงกับข้อกำหนด",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="Designing a complete test suite for a multi-field candidate registration and file upload workflow.",
        scenario_th="ออกแบบชุดกรณีทดสอบสำหรับระบบลงทะเบียนและอัปโหลดไฟล์เอกสารหลายประเภท",
        question_en=(
            "As a {role} working on {skill}, how would you design a compact yet thorough test suite using equivalence partitioning, "
            "boundary value analysis, and negative test cases for a file upload and validation workflow?"
        ),
        question_th=(
            "ในบทบาท{role}ด้าน{skill} คุณจะใช้เทคนิคการแบ่งกลุ่มข้อมูล การวิเคราะห์ค่าขอบเขต และกรณีทดสอบเชิงลบ "
            "เพื่อออกแบบชุดทดสอบสำหรับระบบอัปโหลดและตรวจสอบไฟล์ให้รัดกุมและครอบคลุมได้อย่างไร?"
        ),
        answer_excellent_en=(
            "I partition inputs into valid file formats, unsupported extensions, and spoofed MIME types, then test exact boundaries: 0 bytes, 1 byte, maximum allowed size, and max+1 byte. "
            "Negative tests cover corrupted headers, missing required fields, expired auth tokens, and concurrent uploads. "
            "Every test case maps to an acceptance criterion and verifies both the UI error message and that rejected files are never persisted to storage."
        ),
        answer_excellent_th=(
            "ผมแบ่งกลุ่มข้อมูลทดสอบเป็นไฟล์ที่รองรับ นามสกุลต้องห้าม และไฟล์ที่ปลอมประเภทข้อมูล จากนั้นทดสอบค่าขอบเขตตั้งแต่ 0 ไบต์ 1 ไบต์ ขนาดสูงสุดที่อนุญาต และเกินขนาดสูงสุด 1 ไบต์ "
            "เพิ่มกรณีเชิงลบเช่นไฟล์เสียหาย ข้อมูลบังคับไม่ครบ และโทเคนหมดอายุ โดยตรวจยืนยันทั้งข้อความแจ้งเตือนหน้าจอและยืนยันว่าไฟล์ที่ไม่ผ่านไม่ถูกบันทึกในพื้นที่จัดเก็บ"
        ),
        answer_good_en=(
            "I write test cases for valid files, oversized files, invalid extensions, and empty files, checking both frontend messages and API status codes."
        ),
        answer_good_th=(
            "ผมเขียนกรณีทดสอบสำหรับไฟล์ปกติ ไฟล์ขนาดเกินกำหนด นามสกุลไม่ถูกต้อง และไฟล์ว่าง โดยตรวจทั้งข้อความหน้าจอและรหัสสถานะ API"
        ),
        answer_weak_en=(
            "I upload one sample PDF file and check if the upload button shows success."
        ),
        answer_weak_th=(
            "ผมลองอัปโหลดไฟล์ PDF ตัวอย่างหนึ่งไฟล์แล้วดูว่าหน้าจอขึ้นว่าสำเร็จหรือไม่ครับ"
        ),
        competencies_en=["Equivalence Partitioning", "Boundary Value Analysis", "Requirement Traceability"],
        competencies_th=["การแบ่งกลุ่มสมมูล", "การวิเคราะห์ค่าขอบเขต", "ความสอดคล้องกับข้อกำหนด"],
        expected_evidence_en=[
            "Defines valid/invalid file types, size limits (0B, max, max+1), and corrupt payloads",
            "Maps each test case back to acceptance criteria",
            "Checks both UI feedback and backend persistence/rejection",
        ],
        expected_evidence_th=[
            "ระบุกรณีไฟล์ถูกต้อง ไฟล์ผิดประเภท ขนาด 0 ไบต์ ขอบเขตสูงสุด และไฟล์เสียหาย",
            "เชื่อมโยงกรณีทดสอบกับเกณฑ์การยอมรับของระบบได้ชัดเจน",
            "ตรวจสอบทั้งข้อความแจ้งเตือนหน้าจอและผลลัพธ์ฝั่งเซิร์ฟเวอร์",
        ],
        red_flags_en=["Writes only positive happy-path tests", "Cannot define clear expected results"],
        red_flags_th=["เขียนเฉพาะกรณีทดสอบที่ทำงานถูกต้อง", "ไม่ระบุผลลัพธ์ที่คาดหวังอย่างชัดเจน"],
        follow_ups_en=["How do you decide which test cases belong in a fast smoke suite vs full regression?"],
        follow_ups_th=["คุณใช้เกณฑ์ใดแยกกรณีทดสอบเบื้องต้นออกจากการทดสอบถดถอยเต็มรูปแบบ?"],
        rubric_scale="0-100",
        rubric_criteria=["Technique Application", "Boundary Rigor", "Negative Coverage", "Expected-Result Clarity"],
    ),
    "communication_tradeoffs": SubskillSpec(
        subskill_key="communication_tradeoffs",
        subskill_name="Adaptability, Trade-off Communication & Execution",
        subskill_name_th="การปรับตัว การสื่อสารข้อแลกเปลี่ยน และการส่งมอบงาน",
        assessment_dimension="Adaptability",
        assessment_dimension_th="ความยืดหยุ่นและการสื่อสาร",
        assessment_focus="Adaptability & Communication",
        assessment_focus_th="การสื่อสารข้อแลกเปลี่ยนและปรับแผนส่งมอบงาน",
        question_intent="Evaluate clarity, risk articulation, and ability to adapt scope cleanly with stakeholders under deadline pressure.",
        question_intent_th="ประเมินความชัดเจน การอธิบายความเสี่ยง และการปรับขอบเขตงานร่วมกับผู้เกี่ยวข้องภายใต้ข้อจำกัดเวลา",
        question_type="SITUATIONAL",
        evaluation_framework="SITUATIONAL_JUDGMENT",
        scenario_en="A product manager requests shipping an untested shortcut 24 hours before a release deadline.",
        scenario_th="ผู้ดูแลผลิตภัณฑ์ขอให้ปล่อยฟีเจอร์เร่งด่วนก่อนกำหนดส่งมอบ 24 ชั่วโมงโดยข้ามขั้นตอนตรวจสอบบางส่วน",
        question_en=(
            "In your {role} work on {skill}, a non-technical stakeholder asks to skip automated validation to ship a feature one day early. "
            "How do you communicate the concrete risks, propose safe scoped alternatives, and reach alignment?"
        ),
        question_th=(
            "ในการทำงาน{role}ด้าน{skill} หากผู้เกี่ยวข้องที่ไม่ใช่สายเทคนิคขอให้ข้ามการตรวจสอบอัตโนมัติเพื่อปล่อยงานเร็วขึ้นหนึ่งวัน "
            "คุณจะสื่อสารความเสี่ยงที่เป็นรูปธรรม เสนอทางเลือกลดขอบเขตที่ปลอดภัย และสร้างข้อตกลงร่วมกันอย่างไร?"
        ),
        answer_excellent_en=(
            "I avoid technical jargon and explain the exact user impact—for example, corrupt records or unauthorized access if validation is bypassed. "
            "Rather than saying a flat 'no', I propose two safe options: ship the core validated workflow on time behind a feature flag while deferring secondary options by 24 hours, or release to an internal staging cohort first. "
            "We document the agreed scope and rollback criteria clearly so everyone shares the same expectations."
        ),
        answer_excellent_th=(
            "ผมสื่อสารโดยไม่ใช้ศัพท์เทคนิคซับซ้อน แต่ชี้ผลกระทบต่อผู้ใช้จริง เช่น ความเสี่ยงข้อมูลผิดพลาดหรือหลุดสิทธิ์การเข้าถึง "
            "แทนที่จะปฏิเสธเฉยๆ ผมเสนอทางเลือกที่ปลอดภัย เช่น ส่งมอบฟีเจอร์แกนหลักที่ผ่านการตรวจครบตามกำหนดแล้วทยอยเปิดส่วนเสริมในวันถัดไป "
            "พร้อมบันทึกข้อตกลงขอบเขตและเงื่อนไขย้อนกลับให้ทุกฝ่ายเข้าใจตรงกัน"
        ),
        answer_good_en=(
            "I explain the risk of skipping tests in plain language and suggest narrowing the release scope so core safety checks still run before launch."
        ),
        answer_good_th=(
            "ผมอธิบายความเสี่ยงของการข้ามการทดสอบด้วยภาษาที่เข้าใจง่าย และเสนอลดขอบเขตฟีเจอร์รองเพื่อให้การตรวจความปลอดภัยหลักยังทำงานครบ"
        ),
        answer_weak_en=(
            "I just turn off the validation checks because the stakeholder asked for it."
        ),
        answer_weak_th=(
            "ผมปิดระบบตรวจสอบตามที่ผู้เกี่ยวข้องขอเพื่อให้ส่งงานได้เร็วที่สุดครับ"
        ),
        competencies_en=["Stakeholder Communication", "Risk Articulation", "Pragmatic Prioritization"],
        competencies_th=["การสื่อสารกับผู้มีส่วนได้ส่วนเสีย", "การอธิบายความเสี่ยงด้วยข้อมูล", "การจัดลำดับความสำคัญอย่างสมเหตุสมผล"],
        expected_evidence_en=[
            "Explains risk in business/user impact terms rather than jargon",
            "Proposes a concrete phased or feature-flagged compromise",
            "Keeps tone collaborative and evidence-based",
        ],
        expected_evidence_th=[
            "อธิบายความเสี่ยงในมุมผลกระทบต่อผู้ใช้และธุรกิจแทนการใช้ศัพท์เทคนิคซับซ้อน",
            "เสนอทางเลือกที่ปลอดภัย เช่น ปล่อยแบบจำกัดกลุ่มหรือเปิดปิดฟีเจอร์เฉพาะส่วน",
            "สื่อสารอย่างสร้างสรรค์บนพื้นฐานของข้อมูล",
        ],
        red_flags_en=["Blindly agrees to ship broken security/data checks", "Responds confrontationally without alternatives"],
        red_flags_th=["ยอมปล่อยงานที่เสี่ยงข้อมูลเสียหายโดยไม่ทักท้วง", "ปฏิเสธแบบแข็งกร้าวโดยไม่เสนอทางออกสำรอง"],
        follow_ups_en=["What metrics or evidence would you bring to that alignment conversation?"],
        follow_ups_th=["คุณจะนำข้อมูลหรือหลักฐานใดมาประกอบการพูดคุยเพื่อสร้างความเข้าใจร่วมกัน?"],
        rubric_scale="1-4",
        rubric_criteria=["Clarity", "Structure", "Risk Reasoning", "Actionable Compromise"],
    ),
    "behavioral_collaboration": SubskillSpec(
        subskill_key="behavioral_collaboration",
        subskill_name="Collaboration, Code Review & Ownership",
        subskill_name_th="การทำงานร่วมกัน การรีวิวโค้ด และความรับผิดชอบ",
        assessment_dimension="Behavioral",
        assessment_dimension_th="พฤติกรรมและการทำงานร่วมกัน",
        assessment_focus="Collaboration & Ownership",
        assessment_focus_th="การทำงานร่วมกับทีม การรับฟังความเห็น และความรับผิดชอบ",
        question_intent="Evaluate real past collaboration behavior, constructive disagreement handling, and personal accountability.",
        question_intent_th="ประเมินพฤติกรรมการทำงานร่วมกับทีม การรับมือความเห็นต่างอย่างสร้างสรรค์ และความรับผิดชอบต่อผลลัพธ์",
        question_type="BEHAVIORAL",
        evaluation_framework="STAR_BEHAVIORAL",
        scenario_en="Disagreement during a code review or team project where priorities or design approaches conflicted.",
        scenario_th="เหตุการณ์ความเห็นต่างระหว่างการรีวิวโค้ดหรือการทำงานกลุ่มที่แนวทางออกแบบไม่ตรงกัน",
        question_en=(
            "Tell me about a time in a {role} project ({skill}) when you disagreed with a teammate's technical approach "
            "or received critical code review feedback. What specific actions did you take and what changed as a result?"
        ),
        question_th=(
            "ช่วยเล่าเหตุการณ์จริงจากงานหรือโครงการ{role}ด้าน{skill}ที่คุณเห็นต่างกับแนวทางของเพื่อนร่วมทีม "
            "หรือได้รับข้อเสนอแนะเชิงวิจารณ์ในการรีวิวโค้ด คุณดำเนินการอย่างไรและเกิดผลลัพธ์อะไรตามมา?"
        ),
        answer_excellent_en=(
            "Situation: During a capstone sprint, a teammate proposed embedding business validation directly inside database triggers while I preferred service-layer validation. "
            "Task: We needed one maintainable convention before merging the pull request. "
            "Action: I set up a brief pairing session, wrote a quick side-by-side comparison of testability and migration risk, and listened to their concern about direct SQL scripts bypassing the API. "
            "Result: We agreed to keep business rules in the service layer while adding database CHECK constraints for core invariants, which shortened code reviews and prevented invalid writes."
        ),
        answer_excellent_th=(
            "สถานการณ์: ระหว่างพัฒนาโครงงาน เพื่อนร่วมทีมเสนอให้ใส่ตรรกะตรวจสอบทั้งหมดในฐานข้อมูล ขณะที่ผมมองว่าควรอยู่ในชั้นบริการ "
            "ภารกิจ: ทีมต้องได้ข้อตกลงแนวทางเดียวที่ดูแลง่ายก่อนรวมโค้ด "
            "การปฏิบัติ: ผมชวนเพื่อนร่วมทีมเปรียบเทียบความง่ายในการทดสอบและความเสี่ยงร่วมกัน พร้อมรับฟังความกังวลเรื่องความถูกต้องของข้อมูล "
            "ผลลัพธ์: เราตกลงเก็บตรรกะหลักไว้ในชั้นบริการและใช้เงื่อนไขตรวจสอบพื้นฐานในฐานข้อมูล ช่วยให้การรีวิวโค้ดราบรื่นและลดข้อผิดพลาด"
        ),
        answer_good_en=(
            "When a teammate flagged maintainability concerns in my pull request, I asked clarifying questions, compared both options objectively, and refactored the module together."
        ),
        answer_good_th=(
            "เมื่อเพื่อนร่วมทีมทักท้วงเรื่องความซับซ้อนในการรีวิวโค้ด ผมสอบถามเหตุผลอย่างเปิดใจ เปรียบเทียบทางเลือกร่วมกัน และปรับโครงสร้างโค้ดให้ชัดเจนขึ้น"
        ),
        answer_weak_en=(
            "I usually ignore code review nitpicks because my code already works on my machine."
        ),
        answer_weak_th=(
            "ปกติผมไม่ค่อยแก้ตามความเห็นรีวิวโค้ดเพราะโค้ดของผมรันผ่านบนเครื่องตัวเองแล้วครับ"
        ),
        competencies_en=["Team Collaboration", "Constructive Feedback", "Ownership & Accountability"],
        competencies_th=["การทำงานร่วมกับทีม", "การให้และรับข้อเสนอแนะอย่างสร้างสรรค์", "ความรับผิดชอบต่อผลลัพธ์"],
        expected_evidence_en=[
            "Describes concrete context and personal actions (not just 'we')",
            "Evaluates trade-offs objectively without ego",
            "Shares observable outcome or behavioral lesson learned",
        ],
        expected_evidence_th=[
            "เล่าบริบทจริงและบทบาทที่ตนเองลงมือทำอย่างชัดเจน",
            "รับฟังเหตุผลและเปรียบเทียบข้อดีข้อเสียอย่างเป็นกลาง",
            "สรุปผลลัพธ์หรือบทเรียนที่นำไปปรับปรุงการทำงานจริง",
        ],
        red_flags_en=["Blames teammates entirely", "Gives vague hypothetical answer instead of real example"],
        red_flags_th=["โทษเพื่อนร่วมทีมทั้งหมดโดยไม่สะท้อนบทบาทตนเอง", "ตอบแบบกว้างๆ ไม่มีเหตุการณ์จริงรองรับ"],
        follow_ups_en=["Looking back, what would you do differently if a similar disagreement happened tomorrow?"],
        follow_ups_th=["หากย้อนกลับไปได้ คุณจะปรับวิธีการสื่อสารในเหตุการณ์นั้นอย่างไร?"],
        rubric_scale="1-5",
        rubric_criteria=["Situation", "Task", "Action", "Result"],
    ),
    "data_modeling_analytics": SubskillSpec(
        subskill_key="data_modeling_analytics",
        subskill_name="SQL Analytics & KPI Data Quality",
        subskill_name_th="การวิเคราะห์ข้อมูลด้วย SQL และคุณภาพตัวชี้วัด",
        assessment_dimension="Analytical Thinking",
        assessment_dimension_th="การคิดวิเคราะห์ข้อมูล",
        assessment_focus="Data Analysis & SQL Quality",
        assessment_focus_th="การวิเคราะห์ SQL ความถูกต้องของข้อมูล และนิยาม KPI",
        question_intent="Evaluate SQL analytical accuracy, handling nulls/duplicates, and validating metric definitions.",
        question_intent_th="ประเมินความแม่นยำในการเขียน SQL การจัดการค่าว่างหรือข้อมูลซ้ำ และการตรวจสอบนิยามตัวชี้วัด",
        question_type="ROLE_SPECIFIC_TECHNICAL",
        evaluation_framework="TECHNICAL",
        scenario_en="Reconciling conflicting conversion metrics reported by two dashboards built from raw event tables.",
        scenario_th="ตรวจสอบความคลาดเคลื่อนของตัวเลข KPI ที่สองแดชบอร์ดรายงานไม่ตรงกันจากตารางเหตุการณ์ดิบ",
        question_en=(
            "As a {role} applying {skill}, two dashboards report different monthly metrics from the same database. "
            "How do you audit SQL joins, duplicate rows, null handling, and business definitions to establish a single trusted number?"
        ),
        question_th=(
            "ในบทบาท{role}ด้าน{skill} หากแดชบอร์ดสองชุดรายงานตัวเลขรายเดือนไม่ตรงกันจากฐานข้อมูลเดียวกัน "
            "คุณจะตรวจสอบคำสั่ง SQL การซ้ำซ้อนของแถว ค่าว่าง และนิยามทางธุรกิจอย่างไรเพื่อให้ได้ตัวเลขที่เชื่อถือได้?"
        ),
        answer_excellent_en=(
            "I compare both SQL queries line-by-line starting with date-boundary timezones, join cardinality (checking for many-to-many fan-out multiplying counts), and NULL exclusion filters. "
            "Then I run reconciliation queries counting distinct primary keys at each CTE step to pinpoint the exact divergence, confirm the official metric definition with business owners, and add automated data-quality assertions."
        ),
        answer_excellent_th=(
            "ผมเปรียบเทียบคำสั่ง SQL ของทั้งสองแดชบอร์ดทีละส่วน เริ่มจากขอบเขตวันเวลา การเชื่อมตารางที่อาจทำให้แถวเพิ่มซ้ำ และเงื่อนไขการตัดค่าว่าง "
            "จากนั้นนับจำนวนรหัสหลักที่ไม่ซ้ำในแต่ละขั้นตอนเพื่อชี้จุดที่ตัวเลขเริ่มต่างกัน ยืนยันนิยามตัวชี้วัดกับเจ้าของธุรกิจ และวางการตรวจสอบอัตโนมัติป้องกันการคลาดเคลื่อนซ้ำ"
        ),
        answer_good_en=(
            "I inspect both SQL queries for duplicate joins, timezone differences, and filter conditions, then align both dashboards to one verified SQL view."
        ),
        answer_good_th=(
            "ผมตรวจคำสั่ง SQL ทั้งสองชุดเพื่อหาแถวซ้ำจากการเชื่อมตาราง ความต่างของเขตเวลา และเงื่อนไขตัวกรอง จากนั้นปรับให้ใช้ชุดข้อมูลกลางเดียวกัน"
        ),
        answer_weak_en=(
            "I pick whichever dashboard shows the higher KPI number for the presentation."
        ),
        answer_weak_th=(
            "ผมเลือกใช้ตัวเลขจากแดชบอร์ดที่แสดงผล KPI สูงกว่าเพื่อนำเสนอครับ"
        ),
        competencies_en=["SQL Analytical Rigor", "Data Quality Auditing", "Metric Governance"],
        competencies_th=["ความแม่นยำด้าน SQL", "การตรวจสอบคุณภาพข้อมูล", "การกำกับนิยามตัวชี้วัด"],
        expected_evidence_en=[
            "Checks join fan-out (many-to-many duplication) and timezone boundaries",
            "Verifies filter definitions and null handling explicitly",
            "Documents reconciled metric logic for downstream consumers",
        ],
        expected_evidence_th=[
            "ตรวจหาการซ้ำซ้อนจากการเชื่อมตารางหลายต่อหลายและขอบเขตวันเวลา",
            "ตรวจสอบเงื่อนไขตัวกรองและการจัดการค่าว่างอย่างละเอียด",
            "บันทึกนิยามตัวชี้วัดกลางเพื่อให้ทุกทีมใช้อ้างอิงตรงกัน",
        ],
        red_flags_en=["Averages the two dashboards without investigating discrepancy", "Ignores join duplication"],
        red_flags_th=["เลือกใช้ตัวเลขที่ดูดีกว่าโดยไม่สืบหาสาเหตุความต่าง", "มองข้ามปัญหาแถวซ้ำจากการเชื่อมตาราง"],
        follow_ups_en=["How would you add an automated data quality check so this drift is caught early?"],
        follow_ups_th=["คุณจะสร้างการตรวจสอบคุณภาพข้อมูลอัตโนมัติอย่างไรเพื่อดักจับความคลาดเคลื่อนตั้งแต่ต้น?"],
        rubric_scale="0-100",
        rubric_criteria=["SQL Accuracy", "Data Hygiene", "Root-Cause Rigor", "Business Alignment"],
    ),
    "domain_fundamentals": SubskillSpec(
        subskill_key="domain_fundamentals",
        subskill_name="Core Domain Fundamentals & Conceptual Models",
        subskill_name_th="ความรู้พื้นฐานและหลักการสำคัญของสายงาน",
        assessment_dimension="Technical Knowledge",
        assessment_dimension_th="ความรู้พื้นฐานเชิงแนวคิด",
        assessment_focus="Core Domain Fundamentals",
        assessment_focus_th="ความเข้าใจหลักการพื้นฐานของทักษะหลัก",
        question_intent="Evaluate accurate mental models, contrast of core concepts, and avoidance of common misconceptions.",
        question_intent_th="ประเมินความเข้าใจเชิงแนวคิด การเปรียบเทียบหลักการสำคัญ และความสามารถหลีกเลี่ยงความเข้าใจผิดพื้นฐาน",
        question_type="FUNDAMENTAL_TECHNICAL",
        evaluation_framework="KNOWLEDGE_BASED",
        scenario_en="Explaining core technical/domain primitives and when to choose one approach over another.",
        scenario_th="อธิบายหลักการพื้นฐานสำคัญของทักษะและเกณฑ์การเลือกใช้แนวทางที่เหมาะสมในงานจริง",
        question_en=(
            "In the context of {role} and {skill}, explain the foundational principles behind your core architecture choices, "
            "contrast two commonly confused mechanisms, and illustrate when each is appropriate in production."
        ),
        question_th=(
            "ในบริบทของตำแหน่ง{role}ด้าน{skill} จงอธิบายหลักการพื้นฐานที่อยู่เบื้องหลังการเลือกโครงสร้างงาน "
            "เปรียบเทียบกลไกสองแบบที่มักถูกสับสนกัน พร้อมยกตัวอย่างสถานการณ์ที่ควรเลือกใช้แต่ละแบบ"
        ),
        answer_excellent_en=(
            "I start by defining the core invariants—separation of concerns, explicit contracts, and predictable state transitions. "
            "For example, synchronous request/response is ideal when the caller requires immediate validation feedback, whereas event-driven asynchronous processing fits decoupled, retryable workloads. "
            "Choosing between them depends on latency budgets, failure blast radius, and consistency requirements."
        ),
        answer_excellent_th=(
            "ผมเริ่มจากหลักการแกนกลางคือการแยกหน้าที่รับผิดชอบให้ชัดเจน การกำหนดสัญญาเชื่อมต่อ และการควบคุมสถานะข้อมูล "
            "เช่น การสื่อสารแบบซิงโครนัสเหมาะกับงานที่ผู้ใช้ต้องรู้ผลทันที ส่วนงานอะซิงโครนัสเหมาะกับงานเบื้องหลังที่ต้องแยกความเสี่ยงและลองซ้ำได้ "
            "การเลือกขึ้นอยู่กับงบความหน่วง ความสอดคล้องของข้อมูล และขอบเขตผลกระทบเมื่อระบบขัดข้อง"
        ),
        answer_good_en=(
            "I define the core principle clearly, contrast both mechanisms with pros and cons, and give a real example of when to use each."
        ),
        answer_good_th=(
            "ผมนิยามหลักการสำคัญให้ชัดเจน เปรียบเทียบข้อดีข้อจำกัดของทั้งสองกลไก และยกตัวอย่างการใช้งานจริง"
        ),
        answer_weak_en=(
            "Both mechanisms do roughly the same thing so I just use whichever library is installed first."
        ),
        answer_weak_th=(
            "ทั้งสองแบบทำงานคล้ายๆ กัน ผมเลือกใช้อันที่ติดตั้งง่ายที่สุดครับ"
        ),
        competencies_en=["Conceptual Mastery", "Comparative Reasoning", "Applied Fundamentals"],
        competencies_th=["ความแม่นยำเชิงแนวคิด", "การเปรียบเทียบเชิงเหตุผล", "การประยุกต์หลักการพื้นฐาน"],
        expected_evidence_en=[
            "Defines core terms accurately without circular phrasing",
            "Contrasts concrete pros, cons, and operational constraints",
            "Connects concept to a realistic engineering or domain example",
        ],
        expected_evidence_th=[
            "นิยามศัพท์และหลักการได้อย่างถูกต้องไม่อ้อมค้อม",
            "เปรียบเทียบข้อดี ข้อจำกัด และเงื่อนไขการใช้งานได้ชัดเจน",
            "เชื่อมโยงทฤษฎีกับตัวอย่างการใช้งานจริงได้",
        ],
        red_flags_en=["Recites buzzwords without explaining how the mechanism works", "Confuses core concepts"],
        red_flags_th=["ท่องศัพท์เทคนิคโดยอธิบายกลไกการทำงานจริงไม่ได้", "สับสนหลักการพื้นฐานสำคัญ"],
        follow_ups_en=["What common misconception do beginners have about this concept and how does it cause bugs?"],
        follow_ups_th=["ความเข้าใจผิดที่พบบ่อยเกี่ยวกับเรื่องนี้คืออะไร และมักนำไปสู่ข้อผิดพลาดแบบใดในระบบจริง?"],
        rubric_scale="0-100",
        rubric_criteria=["Conceptual Accuracy", "Terminology Precision", "Trade-off Contrast", "Practical Application"],
    ),
}

_BROAD_SKILL_KEYWORDS = (
    "software development",
    "software engineering",
    "full stack",
    "fullstack",
    "web development",
    "backend development",
    "frontend development",
    "software testing",
    "general",
    "programming",
    "it",
)

_ROLE_SUBSKILL_ROUTING: List[Tuple[Tuple[str, ...], List[str]]] = [
    (
        ("full stack", "fullstack", "full-stack"),
        [
            "frontend_architecture",
            "backend_api_design",
            "database_transactions",
            "performance_optimization",
            "system_integration",
            "security_auth",
            "testing_debugging",
            "communication_tradeoffs",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
    (
        ("front", "frontend", "front-end", "ui", "web"),
        [
            "frontend_architecture",
            "performance_optimization",
            "security_auth",
            "testing_debugging",
            "backend_api_design",
            "communication_tradeoffs",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
    (
        ("back", "backend", "back-end", "api", "server"),
        [
            "backend_api_design",
            "database_transactions",
            "system_integration",
            "security_auth",
            "performance_optimization",
            "testing_debugging",
            "communication_tradeoffs",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
    (
        ("qa", "tester", "quality assurance", "test"),
        [
            "qa_test_design",
            "testing_debugging",
            "backend_api_design",
            "security_auth",
            "performance_optimization",
            "communication_tradeoffs",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
    (
        ("data", "analyst", "bi", "analytics"),
        [
            "data_modeling_analytics",
            "database_transactions",
            "performance_optimization",
            "communication_tradeoffs",
            "security_auth",
            "testing_debugging",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
    (
        ("software", "developer", "engineer", "devops", "cloud", "mobile", "it"),
        [
            "backend_api_design",
            "database_transactions",
            "frontend_architecture",
            "system_integration",
            "testing_debugging",
            "performance_optimization",
            "security_auth",
            "communication_tradeoffs",
            "behavioral_collaboration",
            "domain_fundamentals",
        ],
    ),
]

_SKILL_PRIORITY_HINTS: List[Tuple[Tuple[str, ...], List[str]]] = [
    (("analytics", "kpi", "dashboard", "bi", "data analysis"), ["data_modeling_analytics", "database_transactions"]),
    (("react", "next", "vue", "css", "html", "frontend", "ui", "ux"), ["frontend_architecture", "performance_optimization", "security_auth"]),
    (("sql", "postgres", "mysql", "database", "prisma", "orm"), ["database_transactions", "performance_optimization", "data_modeling_analytics"]),
    (("api", "rest", "graphql", "node", "nest", "express", "fastapi", "backend"), ["backend_api_design", "system_integration", "security_auth"]),
    (("test", "qa", "jest", "playwright", "cypress", "selenium", "quality"), ["qa_test_design", "testing_debugging", "backend_api_design"]),
    (("security", "auth", "oauth", "jwt", "owasp", "pdpa"), ["security_auth", "backend_api_design", "system_integration"]),
    (("performance", "cache", "redis", "scale", "latency"), ["performance_optimization", "database_transactions", "system_integration"]),
    (("communication", "leadership", "team", "stakeholder", "agile"), ["communication_tradeoffs", "behavioral_collaboration"]),
]


def is_narrow_atomic_skill(skills: Sequence[str]) -> bool:
    """Detects when the user selects a single focused/atomic technical skill (e.g. 'Redis Caching' or 'PostgreSQL Indexing')."""
    cleaned = [s.strip() for s in skills if s and s.strip()]
    if len(cleaned) != 1:
        return False
    low = cleaned[0].lower()
    if any(broad in low for broad in _BROAD_SKILL_KEYWORDS):
        return False
    return len(cleaned[0]) >= 3


def _build_narrow_skill_specs(narrow_skill: str) -> List[SubskillSpec]:
    """Preserves a narrow skill as the primary constraint while varying dimensions, scenarios & cognitive demands."""
    slug = re.sub(r"[^a-z0-9]+", "_", narrow_skill.lower()).strip("_") or "skill"
    return [
        SubskillSpec(
            subskill_key=f"{slug}_fundamentals",
            subskill_name=f"{narrow_skill} — Core Mechanics",
            subskill_name_th=f"{narrow_skill} — กลไกและหลักการพื้นฐาน",
            assessment_dimension="Technical Knowledge",
            assessment_dimension_th="ความรู้ทางเทคนิค",
            assessment_focus=f"{narrow_skill} Mechanics",
            assessment_focus_th=f"กลไกการทำงานของ {narrow_skill}",
            question_intent=f"Assess accurate mental model and internal mechanics of {narrow_skill}.",
            question_intent_th=f"ประเมินความเข้าใจเชิงลึกต่อกลไกภายในและหลักการสำคัญของ {narrow_skill}",
            question_type="FUNDAMENTAL_TECHNICAL",
            evaluation_framework="KNOWLEDGE_BASED",
            scenario_en=f"Onboarding a teammate to core concepts and configuration choices of {narrow_skill}.",
            scenario_th=f"อธิบายหลักการสำคัญและแนวทางตั้งค่าพื้นฐานของ {narrow_skill} ให้สมาชิกใหม่ในทีม",
            question_en=(
                f"In a {{role}} workflow relying on {narrow_skill}, explain the underlying mechanics of {narrow_skill}, "
                f"when it delivers the highest value, and what common misconception causes subtle defects."
            ),
            question_th=(
                f"ในงาน{{role}}ที่ใช้ {narrow_skill} จงอธิบายกลไกการทำงานหลักของ {narrow_skill} "
                f"เงื่อนไขที่เหมาะต่อการใช้งาน และความเข้าใจผิดที่มักก่อให้เกิดข้อผิดพลาด"
            ),
            answer_excellent_en=(
                f"I explain the core lifecycle and data/control invariants of {narrow_skill}, contrast default behavior against production edge cases, "
                f"and highlight the top misconfiguration pitfalls with concrete prevention checks."
            ),
            answer_excellent_th=(
                f"ผมอธิบายกลไกหลักและเงื่อนไขการทำงานของ {narrow_skill} เปรียบเทียบค่าเริ่มต้นกับข้อจำกัดในระบบจริง พร้อมชี้จุดที่มักตั้งค่าผิดและวิธีป้องกัน"
            ),
            answer_good_en=f"I define how {narrow_skill} operates in practice and explain one common pitfall to avoid.",
            answer_good_th=f"ผมอธิบายการทำงานพื้นฐานของ {narrow_skill} และยกตัวอย่างข้อผิดพลาดที่ควรระวัง",
            answer_weak_en=f"I just copy default snippets for {narrow_skill} without checking how it works internally.",
            answer_weak_th=f"ผมคัดลอกตัวอย่างตั้งค่าเริ่มต้นของ {narrow_skill} มาใช้โดยไม่ได้ดูรายละเอียดภายในครับ",
            competencies_en=[f"{narrow_skill} Fundamentals", "Conceptual Precision"],
            competencies_th=[f"พื้นฐาน {narrow_skill}", "ความแม่นยำเชิงแนวคิด"],
            expected_evidence_en=[
                f"Accurately describes internal mechanics of {narrow_skill}",
                f"Identifies realistic misuse or boundary conditions for {narrow_skill}",
            ],
            expected_evidence_th=[
                f"อธิบายกลไกหลักของ {narrow_skill} ได้ถูกต้อง",
                f"ระบุข้อผิดพลาดที่พบบ่อยและขอบเขตการใช้งานของ {narrow_skill} ได้ชัดเจน",
            ],
            red_flags_en=[f"Confuses {narrow_skill} with an unrelated tool", "Only recites marketing buzzwords"],
            red_flags_th=[f"สับสนแนวคิดของ {narrow_skill}", "กล่าวถึงเพียงชื่อเครื่องมือโดยอธิบายกลไกไม่ได้"],
            follow_ups_en=[f"How would you verify that {narrow_skill} is behaving as expected under load?"],
            follow_ups_th=[f"คุณจะตรวจสอบได้อย่างไรว่า {narrow_skill} ทำงานตรงตามที่ออกแบบไว้เมื่อมีโหลดสูง?"],
            rubric_scale="0-100",
            rubric_criteria=["Conceptual Accuracy", "Boundary Awareness", "Misconception Avoidance", "Clarity"],
        ),
        SubskillSpec(
            subskill_key=f"{slug}_debugging",
            subskill_name=f"{narrow_skill} — Incident Debugging",
            subskill_name_th=f"{narrow_skill} — การดีบักและแก้ปัญหาจริง",
            assessment_dimension="Problem-solving",
            assessment_dimension_th="การแก้ปัญหา",
            assessment_focus=f"{narrow_skill} Incident Diagnosis",
            assessment_focus_th=f"การวินิจฉัยและแก้ปัญหา {narrow_skill}",
            question_intent=f"Assess diagnostic rigor and root-cause isolation when {narrow_skill} fails in production.",
            question_intent_th=f"ประเมินกระบวนการไล่หาสาเหตุและแก้ไขข้อขัดข้องของ {narrow_skill} บนระบบจริง",
            question_type="PROBLEM_SOLVING",
            evaluation_framework="PROBLEM_SOLVING",
            scenario_en=f"Production telemetry alerts spike due to unexpected degradation or errors in {narrow_skill}.",
            scenario_th=f"ระบบแจ้งเตือนความผิดปกติและประสิทธิภาพตกต่ำจากส่วนที่ใช้งาน {narrow_skill}",
            question_en=(
                f"Suppose your {{role}} service experiences intermittent failures traced to {narrow_skill} under peak load. "
                f"Walk through your step-by-step diagnostic process, instrumentation checks, and verification plan for {narrow_skill}."
            ),
            question_th=(
                f"หากระบบ{{role}}เกิดข้อผิดพลาดเป็นระยะในส่วนที่ใช้ {narrow_skill} ช่วงที่มีผู้ใช้หนาแน่น "
                f"คุณมีขั้นตอนการวินิจฉัย ตรวจสอบตัวชี้วัด และยืนยันผลการแก้ไขสำหรับ {narrow_skill} อย่างไร?"
            ),
            answer_excellent_en=(
                f"I isolate metrics and structured logs specific to {narrow_skill}, reproduce the failing condition deterministically in staging, "
                f"rule out upstream callers vs configuration limits, apply a targeted fix, and add automated regression checks for {narrow_skill}."
            ),
            answer_excellent_th=(
                f"ผมตรวจตัวชี้วัดและประวัติข้อผิดพลาดที่เกี่ยวข้องกับ {narrow_skill} จำลองปัญหาให้เกิดซ้ำในสภาพแวดล้อมทดสอบ แยกแยะสาเหตุจริงก่อนแก้ไข และเพิ่มชุดทดสอบอัตโนมัติป้องกันการเกิดซ้ำ"
            ),
            answer_good_en=f"I inspect logs and metrics around {narrow_skill}, reproduce the bug locally, and verify the fix with tests.",
            answer_good_th=f"ผมตรวจสอบประวัติระบบและจำลองข้อผิดพลาดของ {narrow_skill} ก่อนแก้ไขและทดสอบซ้ำ",
            answer_weak_en=f"I restart the service and disable {narrow_skill} whenever an alert appears.",
            answer_weak_th=f"ผมรีสตาร์ตระบบหรือปิดการทำงานของ {narrow_skill} ทันทีเมื่อพบการแจ้งเตือนครับ",
            competencies_en=[f"{narrow_skill} Troubleshooting", "Root-Cause Analysis"],
            competencies_th=[f"การแก้ไขปัญหา {narrow_skill}", "การวิเคราะห์สาเหตุรากฐาน"],
            expected_evidence_en=[
                f"Uses observable metrics/logs to isolate {narrow_skill} failure mode",
                "Verifies fix with deterministic reproduction and regression testing",
            ],
            expected_evidence_th=[
                f"ใช้ข้อมูลวัดผลและประวัติการทำงานในการแยกสาเหตุของ {narrow_skill}",
                "ยืนยันผลการแก้ไขด้วยการจำลองซ้ำและชุดทดสอบอัตโนมัติ",
            ],
            red_flags_en=["Guesses without inspecting telemetry", "Skips root-cause verification"],
            red_flags_th=["สุ่มแก้โดยไม่ดูข้อมูลวัดผล", "ไม่ยืนยันสาเหตุที่แท้จริง"],
            follow_ups_en=[f"What alert threshold would you configure to catch this {narrow_skill} regression earlier?"],
            follow_ups_th=[f"คุณจะตั้งค่าการแจ้งเตือนอย่างไรเพื่อให้ตรวจพบความผิดปกติของ {narrow_skill} ได้เร็วขึ้น?"],
            rubric_scale="0-100",
            rubric_criteria=["Hypothesis Isolation", "Telemetry Use", "Fix Precision", "Regression Prevention"],
        ),
        SubskillSpec(
            subskill_key=f"{slug}_tradeoffs",
            subskill_name=f"{narrow_skill} — Architecture & Trade-offs",
            subskill_name_th=f"{narrow_skill} — การตัดสินใจเชิงสถาปัตยกรรมและข้อแลกเปลี่ยน",
            assessment_dimension="Decision-making",
            assessment_dimension_th="การตัดสินใจเชิงเทคนิค",
            assessment_focus=f"{narrow_skill} Design Trade-offs",
            assessment_focus_th=f"การวิเคราะห์ข้อดีข้อเสียและการออกแบบ {narrow_skill}",
            question_intent=f"Evaluate architectural decision quality, scalability trade-offs, and risk mitigation for {narrow_skill}.",
            question_intent_th=f"ประเมินคุณภาพการตัดสินใจ ข้อแลกเปลี่ยนด้านความขยายตัว และการลดความเสี่ยงของ {narrow_skill}",
            question_type="CASE_BASED",
            evaluation_framework="TECHNICAL",
            scenario_en=f"Scaling a growing product where {narrow_skill} must balance cost, latency, and maintainability.",
            scenario_th=f"ขยายระบบที่กำลังเติบโตโดยต้องสร้างสมดุลระหว่างต้นทุน ความเร็ว และความง่ายในการดูแลของ {narrow_skill}",
            question_en=(
                f"When scaling a {{role}} platform that uses {narrow_skill}, what architectural trade-offs do you weigh "
                f"between simplicity, performance, security, and operational cost, and when would you choose an alternative to {narrow_skill}?"
            ),
            question_th=(
                f"เมื่อต้องขยายระบบ{{role}}ที่พึ่งพา {narrow_skill} คุณชั่งน้ำหนักข้อแลกเปลี่ยนระหว่างความเรียบง่าย "
                f"ประสิทธิภาพ ความปลอดภัย และต้นทุนอย่างไร และในกรณีใดที่ไม่ควรใช้ {narrow_skill}?"
            ),
            answer_excellent_en=(
                f"I evaluate {narrow_skill} against latency SLA, operational complexity, failure recovery, and team familiarity. "
                f"I explicitly articulate scenarios where {narrow_skill} introduces unnecessary overhead and define measurable migration triggers before adopting complex topologies."
            ),
            answer_excellent_th=(
                f"ผมประเมินการใช้ {narrow_skill} เทียบกับเป้าหมายความหน่วง ความซับซ้อนในการดูแล การกู้คืนระบบ และความพร้อมของทีม "
                f"พร้อมระบุเงื่อนไขชัดเจนว่าเมื่อใดไม่ควรเพิ่มความซับซ้อนเกินความจำเป็น"
            ),
            answer_good_en=f"I compare performance gains of {narrow_skill} against maintenance cost and document the chosen trade-offs.",
            answer_good_th=f"ผมเปรียบเทียบประโยชน์ด้านประสิทธิภาพของ {narrow_skill} กับต้นทุนการดูแลแล้วบันทึกเหตุผลการตัดสินใจ",
            answer_weak_en=f"I always use {narrow_skill} everywhere because it is popular.",
            answer_weak_th=f"ผมใช้ {narrow_skill} กับทุกส่วนของระบบเพราะเป็นเทคโนโลยีที่นิยมครับ",
            competencies_en=[f"{narrow_skill} Architecture", "Trade-off Evaluation"],
            competencies_th=[f"สถาปัตยกรรม {narrow_skill}", "การวิเคราะห์ข้อแลกเปลี่ยน"],
            expected_evidence_en=[
                f"Articulates concrete pros and cons of {narrow_skill}",
                "Identifies constraints where an alternative approach is superior",
            ],
            expected_evidence_th=[
                f"อธิบายข้อดีและข้อจำกัดของ {narrow_skill} อย่างเป็นรูปธรรม",
                "ระบุเงื่อนไขที่ควรเลือกแนวทางอื่นแทนได้อย่างมีเหตุผล",
            ],
            red_flags_en=["Dogmatic tool advocacy without trade-off analysis"],
            red_flags_th=["ยึดติดเครื่องมือเดียวโดยไม่พิจารณาข้อจำกัด"],
            follow_ups_en=[f"How would you phase a safe rollback if the new {narrow_skill} design underperforms?"],
            follow_ups_th=[f"คุณจะวางแผนย้อนกลับอย่างปลอดภัยอย่างไรหากการออกแบบ {narrow_skill} แบบใหม่ไม่เป็นไปตามเป้า?"],
            rubric_scale="0-100",
            rubric_criteria=["Trade-off Depth", "Scalability Fit", "Risk Awareness", "Justification Clarity"],
        ),
        SubskillSpec(
            subskill_key=f"{slug}_security_testing",
            subskill_name=f"{narrow_skill} — Security, Edge Cases & Verification",
            subskill_name_th=f"{narrow_skill} — ความปลอดภัย กรณีขอบเขต และการตรวจสอบ",
            assessment_dimension="Risk Management",
            assessment_dimension_th="การบริหารความเสี่ยงและการทดสอบ",
            assessment_focus=f"{narrow_skill} Hardening & Testing",
            assessment_focus_th=f"การป้องกันความเสี่ยงและทดสอบ {narrow_skill}",
            question_intent=f"Evaluate negative testing, abuse prevention, and safe deployment guardrails for {narrow_skill}.",
            question_intent_th=f"ประเมินการทดสอบกรณีขอบเขต การป้องกันการใช้งานผิดวัตถุประสงค์ และมาตรการความปลอดภัยของ {narrow_skill}",
            question_type="SITUATIONAL",
            evaluation_framework="SITUATIONAL_JUDGMENT",
            scenario_en=f"Preparing a security and QA sign-off checklist before releasing a change using {narrow_skill}.",
            scenario_th=f"เตรียมรายการตรวจสอบความปลอดภัยและคุณภาพก่อนปล่อยฟีเจอร์ที่ใช้ {narrow_skill} ขึ้นใช้งานจริง",
            question_en=(
                f"Before releasing a {{role}} feature built with {narrow_skill} to production, what security guardrails, "
                f"edge-case tests, and rollback checks do you require to prevent data corruption or unauthorized access?"
            ),
            question_th=(
                f"ก่อนปล่อยฟีเจอร์{{role}}ที่ใช้ {narrow_skill} ขึ้นใช้งานจริง คุณกำหนดมาตรการความปลอดภัย "
                f"กรณีทดสอบขอบเขต และแผนตรวจสอบย้อนกลับอะไรบ้างเพื่อป้องกันข้อมูลเสียหายหรือหลุดสิทธิ์?"
            ),
            answer_excellent_en=(
                f"I enforce least-privilege access, input/boundary validation, automated negative tests for malformed inputs, "
                f"and staging verification of rollback procedures before exposing {narrow_skill} to production traffic."
            ),
            answer_excellent_th=(
                f"ผมกำหนดสิทธิ์เข้าถึงน้อยที่สุด ตรวจสอบขอบเขตข้อมูลนำเข้า รันการทดสอบเชิงลบอัตโนมัติ และทดสอบขั้นตอนย้อนกลับบนสภาพแวดล้อมทดสอบก่อนปล่อย {narrow_skill} ขึ้นระบบจริง"
            ),
            answer_good_en=f"I run negative tests, verify access controls, and prepare a rollback plan for {narrow_skill}.",
            answer_good_th=f"ผมทดสอบกรณีผิดพลาด ตรวจสิทธิ์การเข้าถึง และเตรียมแผนย้อนกลับสำหรับ {narrow_skill}",
            answer_weak_en=f"I deploy {narrow_skill} straight to production and monitor user complaints.",
            answer_weak_th=f"ผมปล่อย {narrow_skill} ขึ้นใช้งานจริงก่อนแล้วค่อยรอผู้ใช้แจ้งปัญหาครับ",
            competencies_en=[f"{narrow_skill} Risk Hardening", "Quality Verification"],
            competencies_th=[f"ความปลอดภัยของ {narrow_skill}", "การทวนสอบคุณภาพ"],
            expected_evidence_en=[
                f"Covers security/abuse edge cases relevant to {narrow_skill}",
                "Includes pre-release verification and rollback readiness",
            ],
            expected_evidence_th=[
                f"ครอบคลุมความเสี่ยงและกรณีขอบเขตที่เกี่ยวกับ {narrow_skill}",
                "มีแผนทวนสอบก่อนปล่อยและขั้นตอนย้อนกลับที่ชัดเจน",
            ],
            red_flags_en=["Skips negative or security validation"],
            red_flags_th=["ข้ามการทดสอบกรณีผิดพลาดและความปลอดภัย"],
            follow_ups_en=[f"Which single edge case in {narrow_skill} carries the highest blast radius if missed?"],
            follow_ups_th=[f"กรณีขอบเขตใดของ {narrow_skill} ที่หากพลาดแล้วจะเกิดผลกระทบรุนแรงที่สุด?"],
            rubric_scale="0-100",
            rubric_criteria=["Security Hygiene", "Edge-Case Coverage", "Verification Rigor", "Rollback Readiness"],
        ),
    ]


def decompose_role_and_skills(
    profession_name: str,
    skills: Sequence[str],
    interview_category: str = "job_interview",
) -> List[SubskillSpec]:
    """Context-aware decomposition: preserves narrow atomic skills while decomposing broad skills by role."""
    if is_narrow_atomic_skill(skills):
        return _build_narrow_skill_specs(skills[0].strip())

    role_lower = (profession_name or "").lower()
    cat_lower = (interview_category or "").lower()
    skills_joined = " ".join(s.lower() for s in skills if s)

    base_keys: List[str] = [
        "domain_fundamentals",
        "testing_debugging",
        "communication_tradeoffs",
        "behavioral_collaboration",
        "performance_optimization",
        "security_auth",
        "system_integration",
    ]
    for keywords, keys in _ROLE_SUBSKILL_ROUTING:
        if any(kw in role_lower for kw in keywords):
            base_keys = list(keys)
            break

    boosted: List[str] = []
    for keywords, keys in _SKILL_PRIORITY_HINTS:
        if any(kw in skills_joined for kw in keywords):
            for k in keys:
                if k not in boosted and k in _SUBSKILL_LIBRARY:
                    boosted.append(k)

    if "behavior" in cat_lower:
        for k in ("behavioral_collaboration", "communication_tradeoffs"):
            if k in base_keys:
                base_keys.remove(k)
            base_keys.insert(0, k)
    elif "ethic" in cat_lower or "security" in cat_lower:
        for k in ("security_auth", "communication_tradeoffs"):
            if k in base_keys:
                base_keys.remove(k)
            base_keys.insert(0, k)

    ordered_keys: List[str] = []
    broad_skill = any(b in skills_joined for b in _BROAD_SKILL_KEYWORDS)
    if boosted and not broad_skill:
        for k in boosted + base_keys:
            if k not in ordered_keys and k in _SUBSKILL_LIBRARY:
                ordered_keys.append(k)
    else:
        for k in base_keys + boosted:
            if k not in ordered_keys and k in _SUBSKILL_LIBRARY:
                ordered_keys.append(k)

    return [_SUBSKILL_LIBRARY[k] for k in ordered_keys]


# ==============================================================================
# 2. Distinct Question Blueprint Planning
# ==============================================================================

def _build_rubric_for_spec(spec: SubskillSpec) -> Dict[str, Any]:
    criteria = spec.rubric_criteria or ["Accuracy", "Depth", "Clarity", "Evidence"]
    weight = round(1.0 / max(1, len(criteria)), 2)
    return {
        "rubric_reference": f"RUBRIC-{spec.evaluation_framework}-{spec.subskill_key.upper()[:12]}",
        "framework": spec.evaluation_framework,
        "assessment_dimension": spec.assessment_dimension,
        "scoring_scale": spec.rubric_scale,
        "criteria": [{"name": c, "weight": weight} for c in criteria],
        "star_mandatory": spec.evaluation_framework == "STAR_BEHAVIORAL",
    }


def _build_expected_signals(spec: SubskillSpec, is_th: bool) -> List[Dict[str, str]]:
    ev_list = spec.expected_evidence_th if is_th else spec.expected_evidence_en
    rf_list = spec.red_flags_th if is_th else spec.red_flags_en
    signals: List[Dict[str, str]] = []
    for idx, ev in enumerate(ev_list):
        signals.append({"signal_type": "STRONG" if idx == 0 else "POSITIVE", "indicator": ev})
    for rf in rf_list:
        signals.append({"signal_type": "NEGATIVE", "indicator": rf})
    signals.append(
        {
            "signal_type": "UNSUPPORTED_CLAIM",
            "indicator": (
                "กล่าวอ้างผลลัพธ์โดยไม่ระบุขั้นตอนหรือหลักฐานเชิงเทคนิคประกอบ"
                if is_th
                else "Makes broad claims without concrete architectural or observable evidence"
            ),
        }
    )
    return signals


def build_question_blueprint(
    index: int,
    spec: SubskillSpec,
    profession_name: str,
    primary_skill: str,
    difficulty: str,
    language: str = "en",
) -> QuestionBlueprint:
    is_th = (language or "en").lower().startswith("th")
    rubric = _build_rubric_for_spec(spec)
    comps = spec.competencies_th if is_th else spec.competencies_en
    return QuestionBlueprint(
        question_id=f"QBP-{index + 1:03d}-{spec.subskill_key.upper()[:10]}",
        job_role=profession_name,
        primary_skill=primary_skill,
        subskill_key=spec.subskill_key,
        subskill=spec.subskill_name_th if is_th else spec.subskill_name,
        competency=comps[0] if comps else primary_skill,
        assessment_dimension=spec.assessment_dimension_th if is_th else spec.assessment_dimension,
        assessment_focus=spec.assessment_focus_th if is_th else spec.assessment_focus,
        question_intent=spec.question_intent_th if is_th else spec.question_intent,
        question_type=spec.question_type,
        scenario_context=spec.scenario_th if is_th else spec.scenario_en,
        expected_evidence=list(spec.expected_evidence_th if is_th else spec.expected_evidence_en),
        expected_signals=_build_expected_signals(spec, is_th),
        evaluation_criteria=list(spec.rubric_criteria),
        rubric_reference=rubric["rubric_reference"],
        generation_constraints=[
            f"target_role={profession_name}",
            f"target_skill={primary_skill}",
            f"distinct_dimension={spec.assessment_dimension}",
            f"framework={spec.evaluation_framework}",
            "no_absent_evidence_inference",
        ],
        difficulty_level=difficulty,
        applicable_evaluation_framework=spec.evaluation_framework,
        applicable_rubric=rubric,
        language="th" if is_th else "en",
    )


def generate_question_blueprints(
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
    excluded_subskill_keys: Optional[Sequence[str]] = None,
) -> Tuple[List[QuestionBlueprint], List[SubskillSpec], List[str]]:
    """Plans distinct QuestionBlueprints before invoking any generator/LLM."""
    primary_skill = (
        skills[0] if skills else (f"การพัฒนาซอฟต์แวร์ ({profession_name})" if language == "th" else "Software Development")
    )
    all_specs = decompose_role_and_skills(profession_name, skills, interview_category)
    excluded = set(excluded_subskill_keys or [])
    available = [s for s in all_specs if s.subskill_key not in excluded]
    warnings: List[str] = []

    if len(available) < requested_count:
        warnings.append(
            f"Requested {requested_count} distinct items, but only {len(available)} uncovered blueprints remain for '{profession_name}' / '{primary_skill}'."
        )

    chosen_specs = available[:requested_count]
    blueprints = [
        build_question_blueprint(
            index=i,
            spec=spec,
            profession_name=profession_name,
            primary_skill=primary_skill,
            difficulty=difficulty,
            language=language,
        )
        for i, spec in enumerate(chosen_specs)
    ]
    return blueprints, all_specs, warnings


# ==============================================================================
# 3. Bilingual Normalization & 5-Level Semantic Duplicate Detection
# ==============================================================================

_CONCEPT_SYNONYM_GROUPS: List[Tuple[str, Tuple[str, ...]]] = [
    ("concept_state_mgmt", ("state management", "global state", "local state", "redux", "context api", "re-render", "การจัดการสถานะ", "คอมโพเนนต์", "เรนเดอร์")),
    ("concept_rest_api", ("rest api", "http", "endpoint", "status code", "idempotency", "idempotent", "dto", "validation", "ตรวจสอบข้อมูล", "รหัสสถานะ")),
    ("concept_db_tx", ("database", "transaction", "acid", "rollback", "index", "indexing", "foreign key", "concurrency", "relational", "ฐานข้อมูล", "ทรานแซกชัน", "ดัชนี")),
    ("concept_async_integration", ("queue", "async", "webhook", "retry", "timeout", "dead-letter", "decouple", "external service", "คิวงาน", "บริการภายนอก", "อะซิงโครนัส")),
    ("concept_perf_cache", ("latency", "p95", "bottleneck", "caching", "cache", "ttl", "pagination", "n+1", "profiling", "ประสิทธิภาพ", "คอขวด", "แคช", "ความหน่วง")),
    ("concept_security_auth", ("authentication", "authorization", "rbac", "jwt", "xss", "sql injection", "owasp", "pii", "least-privilege", "ยืนยันตัวตน", "ช่องโหว่", "ความปลอดภัย")),
    ("concept_test_debug", ("regression", "unit test", "integration test", "reproduce", "root cause", "boundary", "equivalence", "debug", "กรณีทดสอบ", "ดีบัก", "ค่าขอบเขต")),
    ("concept_comm_tradeoff", ("stakeholder", "non-technical", "trade-off", "compromise", "alignment", "risk", "ผู้มีส่วนได้ส่วนเสีย", "สื่อสารความเสี่ยง", "ข้อแลกเปลี่ยน")),
    ("concept_collab_star", ("disagreed", "teammate", "code review", "feedback", "conflict", "ownership", "เห็นต่าง", "รีวิวโค้ด", "เพื่อนร่วมทีม")),
    ("concept_sql_kpi", ("dashboard", "kpi", "metric", "join", "null", "conversion", "แดชบอร์ด", "ตัวชี้วัด")),
]


def normalize_bilingual_text(text: str) -> str:
    cleaned = (text or "").lstrip("\ufeff")
    cleaned = re.sub(r"[\u200b-\u200d\ufeff]", "", cleaned)
    cleaned = unicodedata.normalize("NFC", cleaned)
    cleaned = cleaned.replace("\u2018", "'").replace("\u2019", "'")
    cleaned = cleaned.replace("\u201c", '"').replace("\u201d", '"')
    return re.sub(r"\s+", " ", cleaned).strip()


def canonical_text_hash(text: str) -> str:
    norm = re.sub(r"[^\w\s]", "", normalize_bilingual_text(text).lower())
    norm = re.sub(r"\s+", " ", norm).strip()
    return hashlib.sha256(norm.encode("utf-8")).hexdigest()


def tokenize_bilingual(text: str) -> List[str]:
    norm = normalize_bilingual_text(text).lower()
    en_tokens = re.findall(r"[a-z0-9_#+-]{2,}", norm)
    th_chunks = re.findall(r"[\u0e00-\u0e7f]{2,}", norm)
    th_tokens: List[str] = []
    for chunk in th_chunks:
        th_tokens.append(chunk)
        if len(chunk) > 4:
            for i in range(len(chunk) - 3):
                th_tokens.append(chunk[i : i + 4])
    return en_tokens + th_tokens


def extract_semantic_concepts(text: str) -> set[str]:
    norm = normalize_bilingual_text(text).lower()
    hits: set[str] = set()
    for concept_id, phrases in _CONCEPT_SYNONYM_GROUPS:
        if any(p in norm for p in phrases):
            hits.add(concept_id)
    return hits


def _jaccard(a: Sequence[str], b: Sequence[str]) -> float:
    sa, sb = set(a), set(b)
    if not sa and not sb:
        return 1.0
    if not sa or not sb:
        return 0.0
    return round(len(sa & sb) / len(sa | sb), 4)


def _cosine_tokens(a: Sequence[str], b: Sequence[str]) -> float:
    if not a or not b:
        return 0.0
    ca: Dict[str, int] = {}
    cb: Dict[str, int] = {}
    for t in a:
        ca[t] = ca.get(t, 0) + 1
    for t in b:
        cb[t] = cb.get(t, 0) + 1
    dot = sum(v * cb.get(k, 0) for k, v in ca.items())
    na = math.sqrt(sum(v * v for v in ca.values()))
    nb = math.sqrt(sum(v * v for v in cb.values()))
    if na == 0.0 or nb == 0.0:
        return 0.0
    return round(dot / (na * nb), 4)


def evaluate_duplicate_signals(
    candidate: Dict[str, Any],
    existing_items: Sequence[Dict[str, Any]],
    thresholds: DuplicateThresholds = DuplicateThresholds(),
) -> DuplicateCheckResult:
    """5-level duplicate detection across Questions AND Answers (Thai + English)."""
    # Works for both InterviewQuestionData ('question') and InterviewAnswerData ('answer_text' + 'question')
    cand_primary = str(candidate.get("answer_text") or candidate.get("question") or "")
    cand_q = str(candidate.get("question") or "")
    cand_intent = str(candidate.get("intent_and_objective") or "")
    cand_focus = str(candidate.get("assessment_focus") or "")
    cand_subskill = str(candidate.get("subskill_key") or candidate.get("subskill") or "").lower()
    cand_scenario = str(candidate.get("scenario_context") or "")

    cand_hash = canonical_text_hash(cand_primary)
    cand_tokens = tokenize_bilingual(cand_primary)
    cand_concepts = extract_semantic_concepts(f"{cand_primary} {cand_q} {cand_intent} {cand_focus}")
    cand_intent_tokens = tokenize_bilingual(f"{cand_intent} {cand_focus}")
    cand_scenario_tokens = tokenize_bilingual(cand_scenario)

    best = DuplicateCheckResult(classification="UNIQUE", rationale="Distinct wording, scenario, and assessment intent.")

    severity_order = {
        "UNIQUE": 0,
        "REQUIRES_HUMAN_REVIEW": 1,
        "SAME_SCENARIO": 2,
        "SEMANTIC_DUPLICATE": 3,
        "SAME_ASSESSMENT_INTENT": 4,
        "NEAR_DUPLICATE": 5,
        "EXACT_DUPLICATE": 6,
    }

    for prev in existing_items:
        prev_id = str(prev.get("question_id") or prev.get("id") or "prev")
        prev_primary = str(prev.get("answer_text") or prev.get("question") or "")
        prev_q = str(prev.get("question") or "")
        prev_intent = str(prev.get("intent_and_objective") or "")
        prev_focus = str(prev.get("assessment_focus") or "")
        prev_subskill = str(prev.get("subskill_key") or prev.get("subskill") or "").lower()
        prev_scenario = str(prev.get("scenario_context") or "")

        # Level 1: Exact Duplicate
        if canonical_text_hash(prev_primary) == cand_hash:
            return DuplicateCheckResult(
                classification="EXACT_DUPLICATE",
                matched_question_id=prev_id,
                exact_match=True,
                text_similarity=1.0,
                semantic_similarity=1.0,
                intent_similarity=1.0,
                subskill_overlap=1.0,
                scenario_similarity=1.0,
                rationale=f"Exact normalized text match with '{prev_id}'.",
            )

        prev_tokens = tokenize_bilingual(prev_primary)
        text_sim = max(_jaccard(cand_tokens, prev_tokens), _cosine_tokens(cand_tokens, prev_tokens))

        prev_concepts = extract_semantic_concepts(f"{prev_primary} {prev_q} {prev_intent} {prev_focus}")
        concept_jaccard = _jaccard(list(cand_concepts), list(prev_concepts)) if (cand_concepts or prev_concepts) else 0.0
        sem_sim = round(max(text_sim, 0.55 * concept_jaccard + 0.45 * text_sim), 4)

        prev_intent_tokens = tokenize_bilingual(f"{prev_intent} {prev_focus}")
        intent_text_sim = _cosine_tokens(cand_intent_tokens, prev_intent_tokens)
        cand_dim = str(candidate.get("assessment_dimension") or "").lower()
        prev_dim = str(prev.get("assessment_dimension") or "").lower()
        different_dimension = bool(cand_dim and prev_dim and cand_dim != prev_dim)
        # Do not inflate intent similarity purely from shared topic keywords when dimensions & intents differ
        intent_sim = round(
            intent_text_sim
            if different_dimension
            else max(intent_text_sim, 0.7 * intent_text_sim + 0.3 * concept_jaccard),
            4,
        )

        subskill_overlap = 1.0 if (cand_subskill and prev_subskill and cand_subskill == prev_subskill) else 0.0
        scenario_sim = (
            _cosine_tokens(cand_scenario_tokens, tokenize_bilingual(prev_scenario))
            if (cand_scenario and prev_scenario)
            else 0.0
        )

        classification: DuplicateClassification = "UNIQUE"
        rationale = "Distinct wording, scenario, and assessment intent."

        # Level 2: Near Duplicate
        if text_sim >= thresholds.near_duplicate_text:
            classification = "NEAR_DUPLICATE"
            rationale = f"High surface text similarity ({text_sim:.2f}) with '{prev_id}'."
        # Level 4: Same Assessment Intent
        elif subskill_overlap == 1.0 and intent_sim >= thresholds.same_intent:
            classification = "SAME_ASSESSMENT_INTENT"
            rationale = f"Same subskill ('{cand_subskill}') and assessment intent ({intent_sim:.2f}) as '{prev_id}'."
        elif not different_dimension and concept_jaccard >= 0.75 and intent_sim >= thresholds.same_intent:
            classification = "SAME_ASSESSMENT_INTENT"
            rationale = f"Different wording but identical assessment intent ({intent_sim:.2f}) with '{prev_id}'."
        # Level 3: Semantic Duplicate
        elif not different_dimension and (sem_sim + (thresholds.subskill_overlap_boost if subskill_overlap else 0.0)) >= thresholds.semantic_duplicate and intent_sim >= 0.50:
            classification = "SEMANTIC_DUPLICATE"
            rationale = f"Semantic similarity ({sem_sim:.2f}) and intent overlap ({intent_sim:.2f}) with '{prev_id}'."
        # Level 5: Same Scenario Duplicate
        elif scenario_sim >= thresholds.same_scenario and subskill_overlap == 1.0:
            classification = "SAME_SCENARIO"
            rationale = f"Repeated scenario ({scenario_sim:.2f}) with '{prev_id}'."
        elif scenario_sim >= 0.85:
            classification = "SAME_SCENARIO"
            rationale = f"Near-identical scenario context ({scenario_sim:.2f}) as '{prev_id}'."
        # Borderline -> Human Review
        elif text_sim >= thresholds.requires_review and intent_sim >= 0.45:
            classification = "REQUIRES_HUMAN_REVIEW"
            rationale = f"Moderate overlap (text={text_sim:.2f}, intent={intent_sim:.2f}) with '{prev_id}'; routed for review."

        if severity_order[classification] > severity_order[best.classification]:
            best = DuplicateCheckResult(
                classification=classification,
                matched_question_id=prev_id,
                exact_match=False,
                text_similarity=text_sim,
                semantic_similarity=sem_sim,
                intent_similarity=intent_sim,
                subskill_overlap=subskill_overlap,
                scenario_similarity=scenario_sim,
                rationale=rationale,
            )

    return best


# ==============================================================================
# 4. Blueprint Renderers (Questions + Non-STAR/STAR Answers) & Targeted Regen
# ==============================================================================

def render_question_from_blueprint(
    blueprint: QuestionBlueprint,
    spec: SubskillSpec,
    metadata: Dict[str, Any],
    interview_category: str = "job_interview",
) -> Dict[str, Any]:
    is_th = blueprint.language == "th"
    role_label = localize_profession_th(blueprint.job_role) if is_th else blueprint.job_role
    skill_label = blueprint.primary_skill

    q_en = spec.question_en.format(role=blueprint.job_role, skill=skill_label)
    q_th = spec.question_th.format(role=role_label, skill=skill_label)

    return {
        "question_id": blueprint.question_id,
        "question": q_th if is_th else q_en,
        "question_th": q_th,
        "category": localize_interview_category_th(interview_category) if is_th else interview_category,
        "difficulty": blueprint.difficulty_level,
        "question_type": blueprint.question_type,
        "primary_skill": blueprint.primary_skill,
        "subskill_key": blueprint.subskill_key,
        "subskill": blueprint.subskill,
        "assessment_dimension": blueprint.assessment_dimension,
        "assessment_focus": blueprint.assessment_focus,
        "scenario_context": blueprint.scenario_context,
        "intent_and_objective": blueprint.question_intent,
        "competencies_evaluated": list(spec.competencies_th if is_th else spec.competencies_en),
        "key_points_to_look_for": list(spec.expected_evidence_th if is_th else spec.expected_evidence_en),
        "expected_signals": list(blueprint.expected_signals),
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "applicable_rubric": dict(blueprint.applicable_rubric),
        "blueprint": blueprint.model_dump(),
        "red_flags": list(spec.red_flags_th if is_th else spec.red_flags_en),
        "sample_follow_ups": list(spec.follow_ups_th if is_th else spec.follow_ups_en),
        "duplicate_check_status": "UNIQUE",
        "regeneration_status": "ORIGINAL",
        "metadata": dict(metadata),
    }


def render_answer_from_blueprint(
    blueprint: QuestionBlueprint,
    spec: SubskillSpec,
    metadata: Dict[str, Any],
    seniority: str,
    answer_quality: str = "Excellent",
) -> Dict[str, Any]:
    """Generates a question-specific, scenario-grounded answer using the blueprint's OWN framework (not forced STAR)."""
    is_th = blueprint.language == "th"
    role_label = localize_profession_th(blueprint.job_role) if is_th else blueprint.job_role
    sen_label = localize_seniority_th(seniority) if is_th else seniority
    q_en = spec.question_en.format(role=blueprint.job_role, skill=blueprint.primary_skill)
    q_th = spec.question_th.format(role=role_label, skill=blueprint.primary_skill)

    q_norm = (answer_quality or "Good").strip().title()
    ev_list = list(spec.expected_evidence_th if is_th else spec.expected_evidence_en)
    rf_list = list(spec.red_flags_th if is_th else spec.red_flags_en)

    if q_norm == "Excellent":
        ans_en, ans_th = spec.answer_excellent_en, spec.answer_excellent_th
        strengths = ev_list
        weaknesses = (
            ["อาจระบุตัวชี้วัดก่อนและหลังปรับปรุงเพิ่มเติมหากมีข้อมูลจริง"]
            if is_th
            else ["Could mention concrete before/after telemetry if available from actual experience"]
        )
        sentiment = "ประทับใจมาก - ตรงตามเกณฑ์สมรรถนะชัดเจน" if is_th else "Strong Pass - Grounded technical/behavioral evidence"
        evidence_assessment = {
            "candidate_provided_evidence": ev_list,
            "missing_evidence": [],
            "inferred_evidence": [],
            "requires_human_review_evidence": [],
        }
    elif q_norm == "Good":
        ans_en, ans_th = spec.answer_good_en, spec.answer_good_th
        strengths = ev_list[:2]
        weaknesses = ev_list[2:] or (["ควรอธิบายกรณีขอบเขตเพิ่มเติม"] if is_th else ["Could elaborate further on edge cases"])
        sentiment = "ผ่านเกณฑ์ - ครอบคลุมแนวคิดหลัก" if is_th else "Pass - Covers primary expectations"
        evidence_assessment = {
            "candidate_provided_evidence": ev_list[:2],
            "missing_evidence": ev_list[2:],
            "inferred_evidence": [],
            "requires_human_review_evidence": [],
        }
    else:
        # Average / Poor / Incomplete / Irrelevant
        ans_en, ans_th = spec.answer_weak_en, spec.answer_weak_th
        strengths = ["แสดงความพยายามตอบคำถามเบื้องต้น"] if is_th else ["Attempted to respond to the prompt"]
        weaknesses = rf_list
        sentiment = "ยังไม่ผ่านเกณฑ์ - ขาดหลักฐานเชิงลึก" if is_th else "Below Bar - Lacks concrete evidence"
        evidence_assessment = {
            "candidate_provided_evidence": [],
            "missing_evidence": ev_list,
            "inferred_evidence": [],
            "requires_human_review_evidence": rf_list,
        }

    # Framework matches blueprint (STAR ONLY for STAR_BEHAVIORAL, never forced on technical!)
    framework_used = (
        blueprint.applicable_evaluation_framework
        if q_norm in ("Excellent", "Good")
        else ("ไม่ระบุโครงสร้าง" if is_th else "Unstructured")
    )

    return {
        "question_id": blueprint.question_id,
        "question": q_th if is_th else q_en,
        "candidate_level": sen_label,
        "answer_quality": q_norm,
        "answer_text": ans_th if is_th else ans_en,
        "answer_text_th": ans_th,
        "structure_framework_used": framework_used,
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "assessment_dimension": blueprint.assessment_dimension,
        "assessment_focus": blueprint.assessment_focus,
        "subskill_key": blueprint.subskill_key,
        "scenario_context": blueprint.scenario_context,
        "intent_and_objective": blueprint.question_intent,
        "competencies_evaluated": list(spec.competencies_th if is_th else spec.competencies_en),
        "applicable_rubric": dict(blueprint.applicable_rubric),
        "evidence_assessment": evidence_assessment,
        "blueprint": blueprint.model_dump(),
        "key_strengths": strengths,
        "weaknesses_or_gaps": weaknesses,
        "interviewer_sentiment": sentiment,
        "duplicate_check_status": "UNIQUE",
        "regeneration_status": "ORIGINAL",
        "metadata": dict(metadata),
    }


def _compute_batch_metrics(
    requested_count: int,
    accepted_items: Sequence[Dict[str, Any]],
    all_specs: Sequence[SubskillSpec],
    profession_name: str,
    skills: Sequence[str],
    exact_dup_hits: int,
    near_dup_hits: int,
    semantic_dup_hits: int,
    total_candidates_evaluated: int,
    regen_attempts: int,
    regen_successes: int,
    warnings: List[str],
) -> GenerationQualityMetrics:
    generated_count = len(accepted_items)
    unique_count = sum(1 for item in accepted_items if item.get("duplicate_check_status") == "UNIQUE")
    distinct_focuses = {str(item.get("assessment_focus") or "") for item in accepted_items if item.get("assessment_focus")}
    distinct_scenarios = {str(item.get("scenario_context") or "") for item in accepted_items if item.get("scenario_context")}
    distinct_dimensions = {str(item.get("assessment_dimension") or "") for item in accepted_items if item.get("assessment_dimension")}
    distinct_subskills = {str(item.get("subskill_key") or "") for item in accepted_items if item.get("subskill_key")}
    distinct_competencies = {
        comp
        for item in accepted_items
        for comp in (item.get("competencies_evaluated") or [])
    }

    spec_keys = {s.subskill_key for s in all_specs}
    role_tokens = set(tokenize_bilingual(profession_name))
    skill_tokens = set(tokenize_bilingual(" ".join(skills)))

    role_hits = 0
    skill_hits = 0
    relevant_hits = 0
    compliant_hits = 0
    for item in accepted_items:
        text_blob = f"{item.get('question', '')} {item.get('answer_text', '')} {item.get('primary_skill', '')} {item.get('subskill', '')}"
        q_toks = set(tokenize_bilingual(text_blob))
        in_spec = item.get("subskill_key") in spec_keys
        has_role = bool(role_tokens & q_toks) or in_spec
        has_skill = bool(skill_tokens & q_toks) or in_spec
        if has_role:
            role_hits += 1
        if has_skill:
            skill_hits += 1
        if has_role or has_skill:
            relevant_hits += 1
        if (
            item.get("assessment_focus")
            and item.get("applicable_evaluation_framework")
            and item.get("applicable_rubric")
        ):
            compliant_hits += 1

    return GenerationQualityMetrics(
        requested_count=requested_count,
        generated_count=generated_count,
        unique_count=unique_count,
        exact_duplicate_rate=round(exact_dup_hits / max(1, total_candidates_evaluated), 4),
        near_duplicate_rate=round(near_dup_hits / max(1, total_candidates_evaluated), 4),
        semantic_duplicate_rate=round(semantic_dup_hits / max(1, total_candidates_evaluated), 4),
        assessment_intent_diversity=round(len(distinct_focuses) / max(1, generated_count), 4) if generated_count else 0.0,
        scenario_diversity=round(len(distinct_scenarios) / max(1, generated_count), 4) if generated_count else 0.0,
        subskill_coverage=round(len(distinct_subskills) / max(1, min(requested_count, len(all_specs))), 4),
        competency_coverage=round(min(1.0, len(distinct_competencies) / max(1, requested_count * 2)), 4),
        assessment_dimension_coverage=round(len(distinct_dimensions) / max(1, min(requested_count, len({s.assessment_dimension for s in all_specs}))), 4),
        question_relevance=round(relevant_hits / max(1, generated_count), 4) if generated_count else 0.0,
        role_relevance=round(role_hits / max(1, generated_count), 4) if generated_count else 0.0,
        skill_relevance=round(skill_hits / max(1, generated_count), 4) if generated_count else 0.0,
        blueprint_compliance=round(compliant_hits / max(1, generated_count), 4) if generated_count else 0.0,
        regeneration_attempts=regen_attempts,
        successful_regenerations=regen_successes,
        successful_regeneration_rate=round(regen_successes / regen_attempts, 4) if regen_attempts > 0 else 1.0,
        warnings=warnings,
    )


def _run_diverse_slot_pipeline(
    mode: Literal["question", "answer"],
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
    seniority: str = "Mid",
    answer_quality: str = "Excellent",
    existing_items: Optional[Sequence[Dict[str, Any]]] = None,
    llm_enhancer_fn: Optional[Callable[[Dict[str, Any], QuestionBlueprint, Sequence[Dict[str, Any]]], Dict[str, Any]]] = None,
    thresholds: DuplicateThresholds = DuplicateThresholds(),
    max_regeneration_retries: int = 3,
) -> DiverseBatchResult:
    prior_existing = list(existing_items or [])
    excluded_from_existing = [
        str(q.get("subskill_key")).lower()
        for q in prior_existing
        if q.get("subskill_key")
    ]

    blueprints, all_specs, plan_warnings = generate_question_blueprints(
        profession_name=profession_name,
        skills=skills,
        requested_count=requested_count,
        difficulty=difficulty,
        language=language,
        interview_category=interview_category,
        excluded_subskill_keys=excluded_from_existing,
    )
    spec_by_key = {s.subskill_key: s for s in all_specs}

    accepted_items: List[Dict[str, Any]] = []
    accepted_blueprints: List[QuestionBlueprint] = []
    # Reserve all planned blueprint subskills up front so targeted regeneration never steals another slot's blueprint
    used_subskills: set[str] = set(excluded_from_existing) | {bp.subskill_key for bp in blueprints}
    warnings: List[str] = list(plan_warnings)

    exact_dup_hits = 0
    near_dup_hits = 0
    semantic_dup_hits = 0
    regen_attempts = 0
    regen_successes = 0
    total_candidates_evaluated = 0

    for slot_idx in range(requested_count):
        if slot_idx < len(blueprints):
            current_bp = blueprints[slot_idx]
        else:
            warnings.append(
                f"Slot {slot_idx + 1}: exhausted distinct blueprints for '{profession_name}'; stopped to prevent repetitive outputs."
            )
            break

        current_spec = spec_by_key[current_bp.subskill_key]
        used_subskills.add(current_bp.subskill_key)

        for attempt in range(max_regeneration_retries + 1):
            if mode == "answer":
                from src.services.ten_domain_diversity import render_six_grade_answer
                base_item = render_six_grade_answer(
                    blueprint=current_bp,
                    spec=current_spec,
                    metadata=metadata_factory(),
                    seniority=seniority,
                    answer_quality=answer_quality,
                )
            else:
                base_item = render_question_from_blueprint(
                    blueprint=current_bp,
                    spec=current_spec,
                    metadata=metadata_factory(),
                    interview_category=interview_category,
                )

            candidate = (
                llm_enhancer_fn(base_item, current_bp, prior_existing + accepted_items)
                if llm_enhancer_fn is not None
                else base_item
            )
            total_candidates_evaluated += 1

            dup_res = evaluate_duplicate_signals(
                candidate=candidate,
                existing_items=prior_existing + accepted_items,
                thresholds=thresholds,
            )

            if dup_res.classification in ("UNIQUE", "REQUIRES_HUMAN_REVIEW"):
                candidate["duplicate_check_status"] = dup_res.classification
                candidate["regeneration_status"] = "REGENERATED" if attempt > 0 else "ORIGINAL"
                if dup_res.classification == "REQUIRES_HUMAN_REVIEW":
                    warnings.append(f"{current_bp.question_id}: {dup_res.rationale}")
                accepted_items.append(candidate)
                accepted_blueprints.append(current_bp)
                if attempt > 0:
                    regen_successes += 1
                break

            if dup_res.classification == "EXACT_DUPLICATE":
                exact_dup_hits += 1
            elif dup_res.classification == "NEAR_DUPLICATE":
                near_dup_hits += 1
            else:
                semantic_dup_hits += 1

            if attempt >= max_regeneration_retries:
                warnings.append(
                    f"Slot {slot_idx + 1} reached retry limit ({max_regeneration_retries}) with persistent {dup_res.classification}: {dup_res.rationale}"
                )
                break

            regen_attempts += 1
            uncovered = [s for s in all_specs if s.subskill_key not in used_subskills]
            if not uncovered:
                warnings.append(
                    f"Slot {slot_idx + 1} detected {dup_res.classification} and no uncovered blueprints remain for targeted regeneration."
                )
                break

            next_spec = uncovered[0]
            used_subskills.add(next_spec.subskill_key)
            current_spec = next_spec
            current_bp = build_question_blueprint(
                index=slot_idx,
                spec=next_spec,
                profession_name=profession_name,
                primary_skill=current_bp.primary_skill,
                difficulty=difficulty,
                language=language,
            )

    metrics = _compute_batch_metrics(
        requested_count=requested_count,
        accepted_items=accepted_items,
        all_specs=all_specs,
        profession_name=profession_name,
        skills=skills,
        exact_dup_hits=exact_dup_hits,
        near_dup_hits=near_dup_hits,
        semantic_dup_hits=semantic_dup_hits,
        total_candidates_evaluated=total_candidates_evaluated,
        regen_attempts=regen_attempts,
        regen_successes=regen_successes,
        warnings=warnings,
    )

    return DiverseBatchResult(
        requested_count=requested_count,
        generated_count=len(accepted_items),
        items=accepted_items,
        blueprints=accepted_blueprints,
        metrics=metrics,
        warnings=warnings,
    )


def generate_diverse_question_batch(
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
    existing_questions: Optional[Sequence[Dict[str, Any]]] = None,
    llm_enhancer_fn: Optional[Callable[[Dict[str, Any], QuestionBlueprint, Sequence[Dict[str, Any]]], Dict[str, Any]]] = None,
    thresholds: DuplicateThresholds = DuplicateThresholds(),
    max_regeneration_retries: int = 3,
) -> DiverseBatchResult:
    return _run_diverse_slot_pipeline(
        mode="question",
        profession_name=profession_name,
        skills=skills,
        requested_count=requested_count,
        metadata_factory=metadata_factory,
        difficulty=difficulty,
        language=language,
        interview_category=interview_category,
        existing_items=existing_questions,
        llm_enhancer_fn=llm_enhancer_fn,
        thresholds=thresholds,
        max_regeneration_retries=max_regeneration_retries,
    )


def generate_diverse_answer_batch(
    profession_name: str,
    skills: Sequence[str],
    requested_count: int,
    metadata_factory: Callable[[], Dict[str, Any]],
    seniority: str = "Mid",
    answer_quality: str = "Excellent",
    difficulty: str = "Mid",
    language: str = "en",
    interview_category: str = "job_interview",
    existing_answers: Optional[Sequence[Dict[str, Any]]] = None,
    llm_enhancer_fn: Optional[Callable[[Dict[str, Any], QuestionBlueprint, Sequence[Dict[str, Any]]], Dict[str, Any]]] = None,
    thresholds: DuplicateThresholds = DuplicateThresholds(),
    max_regeneration_retries: int = 3,
) -> DiverseBatchResult:
    return _run_diverse_slot_pipeline(
        mode="answer",
        profession_name=profession_name,
        skills=skills,
        requested_count=requested_count,
        metadata_factory=metadata_factory,
        difficulty=difficulty,
        language=language,
        interview_category=interview_category,
        seniority=seniority,
        answer_quality=answer_quality,
        existing_items=existing_answers,
        llm_enhancer_fn=llm_enhancer_fn,
        thresholds=thresholds,
        max_regeneration_retries=max_regeneration_retries,
    )
