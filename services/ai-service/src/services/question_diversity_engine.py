"""Context-Aware Skill Decomposition, Question Blueprinting, Semantic Duplicate Detection
& Targeted Regeneration Engine for InterviewX.

Eliminates repetitive interview questions by decomposing (role, skill) into distinct
subskills/focuses, planning unique QuestionBlueprints prior to generation, validating
intra-batch + existing questions across 6 signals (exact, lexical, semantic, intent,
subskill, scenario), and performing targeted single-slot regeneration with explicit
quality metrics and warnings.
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
    "SAME_INTENT",
    "REQUIRES_REVIEW",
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
    requires_review: float = 0.45
    subskill_overlap_boost: float = 0.15


class SubskillSpec(BaseModel):
    subskill_key: str
    subskill_name: str
    subskill_name_th: str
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
    assessment_focus: str
    question_intent: str
    question_type: str
    scenario_context: str
    expected_evidence: List[str]
    expected_signals: List[Dict[str, str]]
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
    semantic_duplicate_rate: float
    assessment_intent_diversity: float
    subskill_coverage: float
    competency_coverage: float
    question_relevance: float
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
# 1. Context-Aware Subskill Catalogs (Role + Skill Decomposition)
# ==============================================================================

_SUBSKILL_LIBRARY: Dict[str, SubskillSpec] = {
    "frontend_architecture": SubskillSpec(
        subskill_key="frontend_architecture",
        subskill_name="Frontend Architecture & Component Design",
        subskill_name_th="สถาปัตยกรรมหน้าเว็บและการออกแบบคอมโพเนนต์",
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
        assessment_focus="System Integration",
        assessment_focus_th="การเชื่อมต่อบริการภายนอกและคิวงานเบื้องหลัง",
        question_intent="Evaluate resilient service-to-service integration, timeouts, retries, queues, and decoupling.",
        question_intent_th="ประเมินการออกแบบการเชื่อมต่อข้ามบริการ การตั้ง timeout, retry, คิวงาน และลดการพึ่งพากันโดยตรง",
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
            "คุณจะแยกการทำงานด้วยคิวงานเบื้องหลัง ตั้งค่า timeout การลองซ้ำแบบจำกัดครั้ง และจัดการงานที่ล้มเหลวอย่างไร?"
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
        assessment_focus="Security & Access Control",
        assessment_focus_th="ความปลอดภัย การยืนยันตัวตน และการป้องกันช่องโหว่",
        question_intent="Evaluate authentication vs authorization, RBAC, OWASP vulnerability prevention, and sensitive data protection.",
        question_intent_th="ประเมินความเข้าใจการยืนยันตัวตน การกำหนดสิทธิ์ RBAC การป้องกันช่องโหว่ OWASP และการปกป้องข้อมูลอ่อนไหว",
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
            "ป้องกันช่องโหว่ SQL Injection หรือ XSS และป้องกันไม่ให้ข้อมูลส่วนบุคคลรั่วไหลใน log หรือผลลัพธ์อย่างไร?"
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
        assessment_focus="Testing & Debugging",
        assessment_focus_th="การออกแบบชุดทดสอบและการไล่หาสาเหตุบั๊ก",
        question_intent="Evaluate test pyramid coverage, deterministic reproduction, boundary testing, and regression prevention.",
        question_intent_th="ประเมินการวางแผนทดสอบหลายระดับ การจำลองบั๊กซ้ำอย่างเป็นระบบ การทดสอบค่าขอบเขต และป้องกันบั๊กกลับมาซ้ำ",
        question_type="PROBLEM_SOLVING",
        evaluation_framework="PROBLEM_SOLVING",
        scenario_en="An intermittent defect occurs only in production under specific user input and timezone settings.",
        scenario_th="พบบั๊กที่เกิดขึ้นเฉพาะบางครั้งบนระบบจริงเมื่อผู้ใช้กรอกข้อมูลบางรูปแบบหรืออยู่คนละเขตเวลา",
        question_en=(
            "When an intermittent bug appears in a {role} codebase ({skill}) that passes locally but fails in staging, "
            "how do you isolate the root cause deterministically and design unit/integration regression tests so it never recurs?"
        ),
        question_th=(
            "เมื่อพบบั๊กในงาน{role}ด้าน{skill}ที่รันผ่านบนเครื่องตัวเองแต่ล้มเหลวบนสภาพแวดล้อมทดสอบ "
            "คุณจะแยกหาสาเหตุรากฐานอย่างเป็นระบบ และออกแบบชุดทดสอบระดับหน่วยกับระดับเชื่อมต่อเพื่อป้องกันไม่ให้กลับมาเกิดซ้ำอย่างไร?"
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
        assessment_focus="Test Case Design",
        assessment_focus_th="การออกแบบ Test Case แบบครอบคลุมทุกขอบเขต",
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
        subskill_name="Technical Communication & Trade-off Explanation",
        subskill_name_th="การสื่อสารเชิงเทคนิคและการอธิบายข้อแลกเปลี่ยน",
        assessment_focus="Technical Communication",
        assessment_focus_th="การสื่อสารข้อแลกเปลี่ยนทางเทคนิคกับผู้มีส่วนได้ส่วนเสีย",
        question_intent="Evaluate clarity, structured reasoning, and ability to explain engineering trade-offs to non-technical stakeholders.",
        question_intent_th="ประเมินความชัดเจน การจัดลำดับเหตุผล และการอธิบายข้อดี-ข้อเสียเชิงเทคนิคให้ผู้เกี่ยวข้องเข้าใจ",
        question_type="SITUATIONAL",
        evaluation_framework="COMMUNICATION",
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
        rubric_criteria=["Clarity", "Structure", "Relevance", "Explanation Quality"],
    ),
    "behavioral_collaboration": SubskillSpec(
        subskill_key="behavioral_collaboration",
        subskill_name="Collaboration, Code Review & Ownership",
        subskill_name_th="การทำงานร่วมกัน การรีวิวโค้ด และความรับผิดชอบ",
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
        competencies_en=["Team Collaboration", "Constructive Feedback", "Ownership & Accountability"],
        competencies_th=["การทำงานร่วมกับทีม", "การให้และรับข้อเสนอแนะอย่างสร้างสรรค์", "ความรับผิดชอบต่อผลลัพธ์"],
        expected_evidence_en=[
            "Describes concrete context and personal actions (not just 'we')",
            "Evaluates trade-offs objectively without ego",
            "Shares measurable outcome or behavioral lesson learned",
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
            "คุณจะตรวจสอบคำสั่ง SQL join ข้อมูลซ้ำ ค่าว่าง และนิยามทางธุรกิจอย่างไรเพื่อให้ได้ตัวเลขที่เชื่อถือได้?"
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

# Context-aware role -> ordered subskill sequences (distinct per role!)
_ROLE_SUBSKILL_ROUTING: List[Tuple[Tuple[str, ...], List[str]]] = [
    (
        ("full stack", "fullstack", "full-stack"),
        [
            "frontend_architecture",
            "backend_api_design",
            "database_transactions",
            "system_integration",
            "performance_optimization",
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

# Skill-keyword boosters to adapt decomposition to the user's selected skill dynamically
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


def decompose_role_and_skills(
    profession_name: str,
    skills: Sequence[str],
    interview_category: str = "job_interview",
) -> List[SubskillSpec]:
    """Context-aware decomposition of (job_role, skills, category) into ordered distinct SubskillSpecs."""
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

    # Apply skill-keyword context boost (preserve uniqueness and ordering)
    boosted: List[str] = []
    for keywords, keys in _SKILL_PRIORITY_HINTS:
        if any(kw in skills_joined for kw in keywords):
            for k in keys:
                if k not in boosted and k in _SUBSKILL_LIBRARY:
                    boosted.append(k)

    # Category-specific adjustments (e.g., behavioral or ethics prioritizes relevant frameworks)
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
    # Keep role's primary ordering when skill is broad (e.g. "Software Development"),
    # and front-load specific skill matches when targeted skills are provided.
    broad_skill = any(
        b in skills_joined for b in ("software development", "general", "full stack", "fullstack")
    )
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
        "framework": spec.evaluation_framework,
        "scoring_scale": spec.rubric_scale,
        "criteria": [{"name": c, "weight": weight} for c in criteria],
        "star_mandatory": spec.evaluation_framework == "STAR_BEHAVIORAL",
    }


def _build_expected_signals(spec: SubskillSpec, is_th: bool) -> List[Dict[str, str]]:
    ev_list = spec.expected_evidence_th if is_th else spec.expected_evidence_en
    rf_list = spec.red_flags_th if is_th else spec.red_flags_en
    signals: List[Dict[str, str]] = []
    for idx, ev in enumerate(ev_list):
        signals.append(
            {
                "signal_type": "STRONG" if idx == 0 else "POSITIVE",
                "indicator": ev,
            }
        )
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
    return QuestionBlueprint(
        question_id=f"QBP-{index + 1:03d}-{spec.subskill_key.upper()[:8]}",
        job_role=profession_name,
        primary_skill=primary_skill,
        subskill_key=spec.subskill_key,
        subskill=spec.subskill_name_th if is_th else spec.subskill_name,
        assessment_focus=spec.assessment_focus_th if is_th else spec.assessment_focus,
        question_intent=spec.question_intent_th if is_th else spec.question_intent,
        question_type=spec.question_type,
        scenario_context=spec.scenario_th if is_th else spec.scenario_en,
        expected_evidence=list(spec.expected_evidence_th if is_th else spec.expected_evidence_en),
        expected_signals=_build_expected_signals(spec, is_th),
        difficulty_level=difficulty,
        applicable_evaluation_framework=spec.evaluation_framework,
        applicable_rubric=_build_rubric_for_spec(spec),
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
            f"Requested {requested_count} distinct questions, but only {len(available)} uncovered subskills remain for '{profession_name}' / '{primary_skill}'."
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
# 3. Bilingual Normalization & Multi-Signal Semantic Duplicate Detection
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
        # Add 4-char overlapping Thai n-grams so unspaced Thai sentences compare accurately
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
    """Evaluates candidate question against existing batch/historical questions using 6 signals."""
    cand_q = str(candidate.get("question") or "")
    cand_intent = str(candidate.get("intent_and_objective") or "")
    cand_focus = str(candidate.get("assessment_focus") or "")
    cand_subskill = str(candidate.get("subskill_key") or candidate.get("subskill") or "").lower()
    cand_scenario = str(candidate.get("scenario_context") or "")

    cand_hash = canonical_text_hash(cand_q)
    cand_tokens = tokenize_bilingual(cand_q)
    cand_concepts = extract_semantic_concepts(f"{cand_q} {cand_intent} {cand_focus}")
    cand_intent_tokens = tokenize_bilingual(f"{cand_intent} {cand_focus}")
    cand_scenario_tokens = tokenize_bilingual(cand_scenario)

    best = DuplicateCheckResult(classification="UNIQUE", rationale="Distinct question, subskill, and assessment intent.")

    for prev in existing_items:
        prev_id = str(prev.get("question_id") or prev.get("id") or "prev")
        prev_q = str(prev.get("question") or "")
        prev_intent = str(prev.get("intent_and_objective") or "")
        prev_focus = str(prev.get("assessment_focus") or "")
        prev_subskill = str(prev.get("subskill_key") or prev.get("subskill") or "").lower()
        prev_scenario = str(prev.get("scenario_context") or "")

        if canonical_text_hash(prev_q) == cand_hash:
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

        prev_tokens = tokenize_bilingual(prev_q)
        text_sim = max(_jaccard(cand_tokens, prev_tokens), _cosine_tokens(cand_tokens, prev_tokens))

        prev_concepts = extract_semantic_concepts(f"{prev_q} {prev_intent} {prev_focus}")
        concept_jaccard = _jaccard(list(cand_concepts), list(prev_concepts)) if (cand_concepts or prev_concepts) else 0.0
        sem_sim = round(max(text_sim, 0.55 * concept_jaccard + 0.45 * text_sim), 4)

        prev_intent_tokens = tokenize_bilingual(f"{prev_intent} {prev_focus}")
        intent_text_sim = _cosine_tokens(cand_intent_tokens, prev_intent_tokens)
        intent_sim = round(max(intent_text_sim, concept_jaccard if cand_concepts and prev_concepts else 0.0), 4)

        subskill_overlap = 1.0 if (cand_subskill and prev_subskill and cand_subskill == prev_subskill) else 0.0
        scenario_sim = _cosine_tokens(cand_scenario_tokens, tokenize_bilingual(prev_scenario)) if (cand_scenario and prev_scenario) else 0.0

        # IMPORTANT: Overlapping competencies alone do NOT reject a question if assessment intent & concepts differ!
        classification: DuplicateClassification = "UNIQUE"
        rationale = "Distinct wording and distinct assessment intent."

        if text_sim >= thresholds.near_duplicate_text:
            classification = "NEAR_DUPLICATE"
            rationale = f"High surface text similarity ({text_sim:.2f}) with '{prev_id}'."
        elif subskill_overlap == 1.0 and intent_sim >= thresholds.same_intent:
            classification = "SAME_INTENT"
            rationale = f"Same subskill ('{cand_subskill}') and assessment intent similarity ({intent_sim:.2f}) as '{prev_id}'."
        elif concept_jaccard >= 0.75 and intent_sim >= thresholds.same_intent:
            classification = "SAME_INTENT"
            rationale = f"Different wording but identical core assessment intent ({intent_sim:.2f}, shared concepts={sorted(cand_concepts & prev_concepts)}) with '{prev_id}'."
        elif (sem_sim + (thresholds.subskill_overlap_boost if subskill_overlap else 0.0)) >= thresholds.semantic_duplicate and intent_sim >= 0.50:
            classification = "SEMANTIC_DUPLICATE"
            rationale = f"Semantic similarity ({sem_sim:.2f}) and intent overlap ({intent_sim:.2f}) with '{prev_id}'."
        elif text_sim >= thresholds.requires_review and intent_sim >= 0.45:
            classification = "REQUIRES_REVIEW"
            rationale = f"Moderate overlap (text={text_sim:.2f}, intent={intent_sim:.2f}) with '{prev_id}'; flagged for SME review."

        severity_order = {
            "UNIQUE": 0,
            "REQUIRES_REVIEW": 1,
            "SEMANTIC_DUPLICATE": 2,
            "SAME_INTENT": 3,
            "NEAR_DUPLICATE": 4,
            "EXACT_DUPLICATE": 5,
        }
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
# 4. Blueprint-Driven Generation + Targeted Regeneration Pipeline
# ==============================================================================

def render_question_from_blueprint(
    blueprint: QuestionBlueprint,
    spec: SubskillSpec,
    metadata: Dict[str, Any],
    interview_category: str = "job_interview",
) -> Dict[str, Any]:
    """Produces a complete question record strictly matching its unique QuestionBlueprint."""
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
        "assessment_focus": blueprint.assessment_focus,
        "scenario_context": blueprint.scenario_context,
        "intent_and_objective": blueprint.question_intent,
        "competencies_evaluated": list(spec.competencies_th if is_th else spec.competencies_en),
        "key_points_to_look_for": list(spec.expected_evidence_th if is_th else spec.expected_evidence_en),
        "expected_signals": list(blueprint.expected_signals),
        "applicable_evaluation_framework": blueprint.applicable_evaluation_framework,
        "applicable_rubric": dict(blueprint.applicable_rubric),
        "red_flags": list(spec.red_flags_th if is_th else spec.red_flags_en),
        "sample_follow_ups": list(spec.follow_ups_th if is_th else spec.follow_ups_en),
        "duplicate_check_status": "UNIQUE",
        "metadata": dict(metadata),
    }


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
    """Generates N genuinely distinct interview questions with targeted single-slot regeneration."""
    prior_existing = list(existing_questions or [])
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
    used_subskills: set[str] = set(excluded_from_existing)
    warnings: List[str] = list(plan_warnings)

    exact_dup_hits = 0
    semantic_dup_hits = 0
    regen_attempts = 0
    regen_successes = 0
    total_candidates_evaluated = 0

    for slot_idx in range(requested_count):
        if slot_idx < len(blueprints):
            current_bp = blueprints[slot_idx]
        else:
            # No uncovered blueprint left — explicitly warn rather than silently duplicating
            warnings.append(
                f"Slot {slot_idx + 1}: exhausted distinct subskills for '{profession_name}'; stopped to prevent repetitive questions."
            )
            break

        current_spec = spec_by_key[current_bp.subskill_key]
        used_subskills.add(current_bp.subskill_key)

        slot_accepted = False
        for attempt in range(max_regeneration_retries + 1):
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

            if dup_res.classification in ("UNIQUE", "REQUIRES_REVIEW"):
                candidate["duplicate_check_status"] = dup_res.classification
                if dup_res.classification == "REQUIRES_REVIEW":
                    warnings.append(f"{current_bp.question_id}: {dup_res.rationale}")
                accepted_items.append(candidate)
                accepted_blueprints.append(current_bp)
                if attempt > 0:
                    regen_successes += 1
                slot_accepted = True
                break

            # Duplicate detected -> Targeted Regeneration ONLY for this slot (preserve already valid items!)
            if dup_res.classification == "EXACT_DUPLICATE":
                exact_dup_hits += 1
            else:
                semantic_dup_hits += 1

            if attempt >= max_regeneration_retries:
                warnings.append(
                    f"Slot {slot_idx + 1} failed diversity gate after {max_regeneration_retries} targeted regeneration retries ({dup_res.classification}: {dup_res.rationale})."
                )
                break

            regen_attempts += 1
            uncovered = [s for s in all_specs if s.subskill_key not in used_subskills]
            if not uncovered:
                warnings.append(
                    f"Slot {slot_idx + 1} detected {dup_res.classification} and no uncovered subskills remain for targeted regeneration."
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

        if not slot_accepted and len(accepted_items) < requested_count:
            # Warning already appended above; valid items in accepted_items remain preserved untouched
            pass

    generated_count = len(accepted_items)
    unique_count = sum(1 for item in accepted_items if item.get("duplicate_check_status") == "UNIQUE")
    distinct_focuses = {str(item.get("assessment_focus") or "") for item in accepted_items if item.get("assessment_focus")}
    distinct_subskills = {str(item.get("subskill_key") or "") for item in accepted_items if item.get("subskill_key")}
    distinct_competencies = {
        comp
        for item in accepted_items
        for comp in (item.get("competencies_evaluated") or [])
    }

    role_tokens = set(tokenize_bilingual(profession_name))
    skill_tokens = set(tokenize_bilingual(" ".join(skills)))
    relevant_hits = 0
    compliant_hits = 0
    for item in accepted_items:
        q_toks = set(tokenize_bilingual(f"{item.get('question', '')} {item.get('primary_skill', '')} {item.get('subskill', '')}"))
        if (role_tokens & q_toks) or (skill_tokens & q_toks) or item.get("subskill_key") in spec_by_key:
            relevant_hits += 1
        if (
            item.get("assessment_focus")
            and item.get("applicable_evaluation_framework")
            and item.get("expected_signals")
            and item.get("applicable_rubric")
        ):
            compliant_hits += 1

    metrics = GenerationQualityMetrics(
        requested_count=requested_count,
        generated_count=generated_count,
        unique_count=unique_count,
        exact_duplicate_rate=round(exact_dup_hits / max(1, total_candidates_evaluated), 4),
        semantic_duplicate_rate=round(semantic_dup_hits / max(1, total_candidates_evaluated), 4),
        assessment_intent_diversity=round(len(distinct_focuses) / max(1, generated_count), 4) if generated_count else 0.0,
        subskill_coverage=round(len(distinct_subskills) / max(1, min(requested_count, len(all_specs))), 4),
        competency_coverage=round(min(1.0, len(distinct_competencies) / max(1, requested_count * 2)), 4),
        question_relevance=round(relevant_hits / max(1, generated_count), 4) if generated_count else 0.0,
        blueprint_compliance=round(compliant_hits / max(1, generated_count), 4) if generated_count else 0.0,
        regeneration_attempts=regen_attempts,
        successful_regenerations=regen_successes,
        successful_regeneration_rate=round(regen_successes / regen_attempts, 4) if regen_attempts > 0 else 1.0,
        warnings=warnings,
    )

    return DiverseBatchResult(
        requested_count=requested_count,
        generated_count=generated_count,
        items=accepted_items,
        blueprints=accepted_blueprints,
        metrics=metrics,
        warnings=warnings,
    )
