"""Bilingual (TH/EN) Software & IT Internship / Entry-level Interview Question Banks.

Covers Wave 1 MVP (Frontend Developer, Backend Developer), Shared Core CS
Fundamentals, and Wave 1.5 Planned (QA / Software Tester).
All generated templates are explicitly marked `PENDING_REVIEW` until SME approval.
"""

from __future__ import annotations

from typing import Any, Dict, Optional

from src.services.language_config import localize_interview_category_th


_SOFTWARE_IT_BANKS: Dict[str, Dict[str, Dict[str, Any]]] = {
    "frontend": {
        "en": {
            "question": (
                "Explain how browser rendering, React/Next.js state updates, and REST API error handling "
                "work together when submitting a form in an internship project."
            ),
            "intent": "Assesses Frontend DOM/state fundamentals, async error handling, and user-facing resilience.",
            "competencies": [
                "DOM & Browser Rendering Fundamentals",
                "Component State & Async Data Flow",
                "API Error Handling & Form Validation",
                "Web Accessibility & Security Awareness",
            ],
            "expected_concepts": [
                "Controlled vs uncontrolled form state",
                "Preventing duplicate submissions while loading",
                "HTTP 4xx vs 5xx client handling",
                "Input validation and XSS sanitization",
            ],
            "rubric_points": [
                "Clearly separates client validation from server-side validation",
                "Explains loading, success, and error states without race conditions",
                "Identifies accessible feedback (aria-live / clear error messages)",
            ],
            "red_flags": [
                "Assumes API calls always succeed with HTTP 200",
                "Stores sensitive tokens or secrets in unsafe client-side global state without mitigation",
            ],
            "follow_ups": [
                "How would you prevent a double-submit if the user clicks Submit twice rapidly?",
                "What is the difference between HTTP 401 and 403 in a frontend route guard?",
            ],
        },
        "th": {
            "question": (
                "จงอธิบายการทำงานร่วมกันระหว่างการแสดงผลหน้าเว็บ การจัดการสถานะใน React หรือ Next.js "
                "และการจัดการข้อผิดพลาดจาก REST API เมื่อผู้ใช้กดส่งแบบฟอร์มในโครงการ"
            ),
            "intent": "ประเมินความเข้าใจพื้นฐานการพัฒนาหน้าเว็บ การจัดการข้อมูลแบบอะซิงโครนัส และการออกแบบประสบการณ์ผู้ใช้เมื่อเกิดข้อผิดพลาด",
            "competencies": [
                "พื้นฐานโครงสร้างหน้าเว็บและการแสดงผลบนเบราว์เซอร์",
                "การจัดการสถานะคอมโพเนนต์และการไหลของข้อมูล",
                "การจัดการข้อผิดพลาดจาก API และการตรวจสอบความถูกต้องของแบบฟอร์ม",
                "ความตระหนักด้านการเข้าถึงและปลอดภัยบนเว็บ",
            ],
            "expected_concepts": [
                "การตรวจสอบข้อมูลฝั่งผู้ใช้เทียบกับฝั่งเซิร์ฟเวอร์",
                "การป้องกันการกดส่งข้อมูลซ้ำระหว่างกำลังโหลด",
                "ความแตกต่างของสถานะ HTTP 4xx และ 5xx",
                "การป้องกัน XSS และแสดงข้อความแจ้งเตือนที่เข้าใจง่าย",
            ],
            "rubric_points": [
                "แยกบทบาทการตรวจสอบข้อมูลฝั่งผู้ใช้และฝั่งเซิร์ฟเวอร์ได้ชัดเจน",
                "อธิบายสถานะกำลังโหลด สำเร็จ และผิดพลาดได้ครบถ้วน",
                "ระบุแนวทางป้องกันการส่งคำขอซ้ำซ้อน",
            ],
            "red_flags": [
                "สมมติว่า API จะตอบกลับสำเร็จเสมอโดยไม่จัดการข้อผิดพลาด",
                "เก็บความลับหรือรหัสผ่านไว้ในโค้ดฝั่งหน้าเว็บ",
            ],
            "follow_ups": [
                "หากผู้ใช้กดปุ่มส่งข้อมูลซ้ำติดกันสองครั้ง คุณจะป้องกันการส่งคำขอซ้ำอย่างไร?",
                "ความแตกต่างระหว่าง HTTP 401 และ 403 ในมุมมองของหน้าเว็บคืออะไร?",
            ],
        },
    },
    "backend": {
        "en": {
            "question": (
                "Explain the difference between HTTP GET and POST, and describe how you design a REST endpoint "
                "with input validation, database transactions, and proper status codes."
            ),
            "intent": "Assesses Backend HTTP/REST fundamentals, data integrity, and defensive API design.",
            "competencies": [
                "HTTP Methods & REST Semantics",
                "DTO Validation & Error Handling",
                "Relational Database Transactions",
                "Authentication & Authorization Basics",
            ],
            "expected_concepts": [
                "Idempotency and safety of GET vs POST",
                "Request body vs query parameters",
                "ACID transaction atomicity on multi-step writes",
                "HTTP 201/400/401/403/404/500 semantics",
            ],
            "rubric_points": [
                "Accurately contrasts GET and POST semantics including caching and idempotency",
                "Explains schema/DTO validation before database writes",
                "Uses database transactions when updating multiple related tables",
            ],
            "red_flags": [
                "Uses GET to mutate state or pass passwords in query strings",
                "Returns HTTP 200 for validation or server failures",
            ],
            "follow_ups": [
                "Why should sensitive credentials never be sent in GET query parameters?",
                "What happens if the second write inside a database transaction fails?",
            ],
        },
        "th": {
            "question": (
                "จงอธิบายความแตกต่างระหว่าง HTTP GET และ POST พร้อมอธิบายแนวทางการออกแบบ REST API "
                "ที่มีการตรวจสอบข้อมูลนำเข้า การใช้ทรานแซกชันฐานข้อมูล และการส่งคืนรหัสสถานะ HTTP ที่เหมาะสม"
            ),
            "intent": "ประเมินความเข้าใจพื้นฐาน HTTP และ REST ความถูกต้องของข้อมูลในฐานข้อมูล และการออกแบบระบบหลังบ้าน",
            "competencies": [
                "ความหมายของ HTTP และหลักการออกแบบ REST API",
                "การตรวจสอบข้อมูลนำเข้าด้วย DTO และโครงสร้างข้อมูล",
                "การใช้ทรานแซกชันฐานข้อมูลตามหลัก ACID",
                "พื้นฐานการยืนยันตัวตนและการกำหนดสิทธิ์เข้าถึง",
            ],
            "expected_concepts": [
                "หลักความปลอดภัยและการทำซ้ำระหว่าง GET กับ POST",
                "ความแตกต่างระหว่างเนื้อหาคำขอกับพารามิเตอร์บน URL",
                "การย้อนกลับข้อมูลเมื่อทรานแซกชันล้มเหลวกลางคัน",
                "การเลือกใช้รหัสสถานะ HTTP 201, 400, 401, 403, 404 และ 500",
            ],
            "rubric_points": [
                "อธิบายความแตกต่างของ GET และ POST ได้ถูกต้องชัดเจน",
                "มีการตรวจสอบโครงสร้างข้อมูลก่อนบันทึกลงฐานข้อมูล",
                "เข้าใจการรักษาความสมบูรณ์ของข้อมูลด้วยทรานแซกชัน",
            ],
            "red_flags": [
                "ใช้ GET สำหรับการสร้างหรือแก้ไขข้อมูล หรือส่งรหัสผ่านใน URL",
                "คืนค่ารหัส HTTP 200 แม้เกิดข้อผิดพลาดจากข้อมูลหรือเซิร์ฟเวอร์",
            ],
            "follow_ups": [
                "เหตุใดจึงไม่ควรส่งรหัสผ่านหรือโทเคนผ่านพารามิเตอร์บน URL ของ GET?",
                "หากคำสั่งบันทึกตารางที่สองภายในทรานแซกชันล้มเหลว ระบบควรจัดการอย่างไร?",
            ],
        },
    },
    "qa": {
        "en": {
            "question": (
                "Given a login and password-reset API endpoint, how would you design test cases covering "
                "positive paths, boundary conditions, security edge cases, and bug reporting?"
            ),
            "intent": "Assesses QA test design methodology, edge-case thinking, and structured defect triage.",
            "competencies": [
                "Test Case Design (Equivalence & Boundary)",
                "API & Functional Verification",
                "Defect Reporting & Reproducibility",
                "Security & Negative Testing Awareness",
            ],
            "expected_concepts": [
                "Positive, negative, and boundary test cases",
                "Checking HTTP status codes and response schemas",
                "Rate limiting / brute-force / token expiry cases",
                "Reproducible bug report (steps, expected vs actual, logs)",
            ],
            "rubric_points": [
                "Covers both happy path and negative/boundary inputs systematically",
                "Verifies status codes, error messages, and database side effects",
                "Writes actionable bug reports with reproduction steps and environment context",
            ],
            "red_flags": [
                "Tests only happy-path valid credentials",
                "Logs vague bug descriptions without reproduction steps",
            ],
            "follow_ups": [
                "How do you prioritize which bugs are release blockers before a sprint demo?",
                "What is the difference between regression testing and smoke testing?",
            ],
        },
        "th": {
            "question": (
                "หากได้รับมอบหมายให้ทดสอบ API สำหรับการเข้าสู่ระบบและตั้งรหัสผ่านใหม่ "
                "คุณจะออกแบบกรณีทดสอบอย่างไรให้ครอบคลุมกรณีปกติ กรณีขอบเขต ความปลอดภัย และการรายงานข้อบกพร่อง?"
            ),
            "intent": "ประเมินทักษะการออกแบบกรณีทดสอบ การคิดกรณีขอบเขต และการจัดทำรายงานข้อบกพร่องอย่างเป็นระบบ",
            "competencies": [
                "การออกแบบกรณีทดสอบแบบแบ่งกลุ่มและค่าขอบเขต",
                "การทดสอบ API และความถูกต้องของผลลัพธ์",
                "การรายงานข้อบกพร่องและขั้นตอนการจำลองปัญหาซ้ำ",
                "ความตระหนักด้านการทดสอบเชิงลบและความปลอดภัย",
            ],
            "expected_concepts": [
                "กรณีทดสอบเชิงบวก เชิงลบ และค่าขอบเขต",
                "การตรวจสอบรหัสสถานะ HTTP และโครงสร้าง JSON",
                "การทดสอบโทเคนหมดอายุหรือการกรอกรหัสผิดซ้ำหลายครั้ง",
                "องค์ประกอบของรายงานข้อบกพร่องที่ครบถ้วนและทำซ้ำได้",
            ],
            "rubric_points": [
                "ครอบคลุมทั้งกรณีปกติและกรณีผิดพลาดอย่างเป็นระบบ",
                "ตรวจสอบทั้งรหัสสถานะ ข้อความตอบกลับ และผลกระทบต่อฐานข้อมูล",
                "อธิบายวิธีเขียนรายงานข้อบกพร่องที่นักพัฒนาสามารถจำลองซ้ำได้ทันที",
            ],
            "red_flags": [
                "ทดสอบเฉพาะกรณีที่กรอกข้อมูลถูกต้องเท่านั้น",
                "แจ้งปัญหาแบบไม่มีขั้นตอนการทำซ้ำหรือหลักฐานประกอบ",
            ],
            "follow_ups": [
                "คุณจัดลำดับความสำคัญอย่างไรว่าข้อบกพร่องใดต้องแก้ไขก่อนส่งมอบ?",
                "ความแตกต่างระหว่างการทดสอบเบื้องต้นและการทดสอบถดถอยคืออะไร?",
            ],
        },
    },
}


def get_software_it_question(
    profession_name: str,
    seniority: str,
    language: str = "en",
    category: str = "job_interview",
) -> Optional[Dict[str, Any]]:
    """Returns curated Software & IT role-specific question bank compatible with InterviewQuestionData."""
    prof = (profession_name or "").lower()
    is_th = (language or "en").lower() == "th"
    lang = "th" if is_th else "en"

    role_key: Optional[str] = None
    if "front" in prof:
        role_key = "frontend"
    elif "back" in prof:
        role_key = "backend"
    elif "qa" in prof or "tester" in prof or "quality assurance" in prof:
        role_key = "qa"
    elif "software" in prof or "full" in prof or "developer" in prof:
        role_key = "backend"

    if role_key is None:
        return None

    entry = _SOFTWARE_IT_BANKS[role_key][lang]
    th_entry = _SOFTWARE_IT_BANKS[role_key]["th"]
    sen_lower = (seniority or "").lower()
    difficulty = (
        "ขั้นสูง"
        if is_th and ("senior" in sen_lower or "lead" in sen_lower)
        else (
            "ระดับกลาง"
            if is_th
            else ("Advanced" if ("senior" in sen_lower or "lead" in sen_lower) else "Mid")
        )
    )

    return {
        "question": entry["question"],
        "question_th": th_entry["question"],
        "category": (
            localize_interview_category_th(category)
            if is_th
            else category.replace("_", " ").title()
        ),
        "difficulty": difficulty,
        "intent_and_objective": entry["intent"],
        "competencies_evaluated": list(entry["competencies"]),
        "key_points_to_look_for": list(entry["rubric_points"]),
        "red_flags": list(entry["red_flags"]),
        "sample_follow_ups": list(entry["follow_ups"]),
        "expected_concepts": list(entry["expected_concepts"]),
        "domain_scope": "SOFTWARE_IT_INTERNSHIP_ENTRY",
        "matched_role_key": role_key,
        "seniority": seniority,
        "review_status": "PENDING_REVIEW",
    }
