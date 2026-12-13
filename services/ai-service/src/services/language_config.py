"""Centralized Language Configuration & Policy Registry for InterviewX DataHub.

Single source of truth in FastAPI for:
- Supported language codes & display names (`th`, `en`, `mixed`)
- Language-specific generation instructions (LLM & deterministic templates)
- Approved technical terminology, standards, frameworks & acronyms allowlist
- Deterministic validation rules & thresholds
- Non-destructive Thai/Unicode locale handling (`\u0E4D\u0E32` -> `\u0E33`, NFC, zero-width stripping)
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass, field
from typing import Dict, FrozenSet, List, Optional, Tuple

LANGUAGE_POLICY_VERSION = "lang-policy-1.0.0"
LANGUAGE_VALIDATOR_VERSION = "lang-validator-1.0.0"

# Decomposed Thai Sara Am: Nikhahit (\u0E4D) + Sara Aa (\u0E32) -> Sara Am (\u0E33)
_SARA_AM_DECOMPOSED_RE = re.compile(r"\u0E4D\u0E32")
_ZERO_WIDTH_RE = re.compile(r"[\u200B-\u200D\uFEFF]")
_CONTROL_CHARS_RE = re.compile(r"[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]")

# Multi-word standardized technical & professional phrases allowed inside Thai content
ALLOWED_TECHNICAL_PHRASES: Tuple[str, ...] = (
    "RESTful API",
    "REST API",
    "Open Banking API",
    "Open Banking",
    "System Design",
    "Clean Code",
    "Clean Architecture",
    "Domain-Driven Design",
    "Event-Driven Architecture",
    "Event-Driven",
    "Data Structures",
    "Machine Learning",
    "Deep Learning",
    "Generative AI",
    "Large Language Model",
    "Prompt Engineering",
    "Vector DB",
    "Vector Database",
    "Feature Engineering",
    "Model Evaluation",
    "Statistical Modeling",
    "Predictive Analytics",
    "Apache Spark",
    "Power BI",
    "Google Cloud",
    "React Native",
    "Tailwind CSS",
    "Spring Boot",
    "Ruby on Rails",
    "GitHub Actions",
    "GitLab CI",
    "Active Directory",
    "Design Systems",
    "User Stories",
    "Penetration Testing",
    "Network Security",
    "Cloud Security",
    "Value at Risk",
    "Stress Testing",
    "Basel III",
    "Credit Scoring",
    "Know Your Customer",
    "Trade Finance",
    "DCF Valuation",
    "Financial Modeling",
    "Power Query",
    "Good Clinical Practice",
    "Good Pharmacy Practice",
    "Evidence-Based Medicine",
    "Hospital Information System",
    "Electronic Health Record",
    "Six Sigma",
    "Lean Six Sigma",
    "Black Belt",
    "Green Belt",
    "Root Cause Analysis",
    "Connection Pool",
    "Dead Letter Queue",
    "Canary Deployment",
    "Blue-Green Deployment",
    "Unit Test",
    "Unit Testing",
    "Integration Test",
    "End-to-End",
    "Load Testing",
    "Zero PII",
    "PII Vault",
    "Net Promoter Score",
    "Succession Planning",
    "Transfer Pricing",
    "Supply Chain",
    "Smart Grid",
    "Carbon Footprint",
    "Net Zero",
)

# Single-token technical terms, languages, frameworks, tools, standards & acronyms (case-insensitive)
ALLOWED_TECHNICAL_TERMS: FrozenSet[str] = frozenset(
    t.lower()
    for t in [
        # Programming languages & query languages
        "python", "typescript", "javascript", "java", "golang", "rust", "c++", "c#",
        "php", "ruby", "swift", "kotlin", "scala", "dart", "sql", "nosql", "graphql",
        "html", "css", "bash", "powershell", "solidity", "r", "matlab", "stata", "spss",
        # Frameworks, libraries & runtimes
        "react", "next.js", "nextjs", "vue", "angular", "svelte", "flutter", "nestjs",
        "node.js", "nodejs", "express", "fastapi", "django", "flask", "laravel",
        "dotnet", "asp.net", "prisma", "typeorm", "sqlalchemy", "pydantic", "alembic",
        "tanstack", "tailwind", "shadcn", "zod", "jest", "vitest", "pytest", "playwright",
        "pytorch", "tensorflow", "keras", "jax", "pandas", "polars", "numpy", "scipy",
        "scikit-learn", "sklearn", "huggingface", "langchain", "llamaindex", "vllm",
        "peft", "trl", "lora", "qlora", "dvc", "mlflow", "airflow", "dbt", "spark",
        # Databases, caches, queues & infra
        "postgresql", "postgres", "mysql", "mariadb", "mongodb", "redis", "sqlite",
        "elasticsearch", "opensearch", "cassandra", "dynamodb", "snowflake", "bigquery",
        "databricks", "kafka", "rabbitmq", "bullmq", "celery", "minio", "seaweedfs",
        "docker", "kubernetes", "k8s", "helm", "terraform", "ansible", "linux", "unix",
        "nginx", "envoy", "traefik", "prometheus", "grafana", "opentelemetry", "datadog",
        "aws", "gcp", "azure", "cloudflare", "vercel", "git", "github", "gitlab", "gitops",
        "jira", "confluence", "figma", "adobe", "autocad", "solidworks", "revit", "bim",
        "sap", "erp", "crm", "nvivo", "tableau", "excel",
        # Protocols, formats & security standards
        "api", "apis", "rest", "restful", "grpc", "websocket", "websockets", "http",
        "https", "tcp", "udp", "dns", "tls", "ssl", "mtls", "ssh", "sftp", "json",
        "jsonl", "ndjson", "csv", "tsv", "xlsx", "xml", "yaml", "pdf", "docx", "pptx",
        "ocr", "utf-8", "unicode", "sha-256", "sha256", "sha-512", "aes-256", "aes-256-gcm",
        "hmac", "pbkdf2", "rsa", "jwt", "jwks", "oauth", "oauth2", "oidc", "saml", "rbac",
        "abac", "iam", "cors", "csrf", "xss", "sqli", "ssrf", "waf", "siem", "edr", "soc",
        "owasp", "cve", "cvss", "eicar", "pii", "pdpa", "gdpr", "hipaa", "ferpa",
        # Interview, HR, finance, clinical, legal & occupational frameworks
        "star", "car", "soar", "par", "kpi", "kpis", "okr", "okrs", "sla", "slas",
        "slo", "slos", "sli", "roi", "npv", "irr", "dcf", "ebitda", "cagr", "var",
        "ifrs", "tfrs", "gaap", "coso", "sox", "aml", "cft", "kyc", "cdd", "edd",
        "sec", "bot", "cpa", "cfa", "frm", "caia", "cisa", "cissp", "oscp", "cka",
        "pmp", "scrum", "agile", "kanban", "kaizen", "devops", "mlops", "dataops",
        "llms", "llm", "rag", "nlp", "nlu", "asr", "tts", "cv", "resume", "gpa", "gpax",
        "phd", "ph.d.", "m.sc.", "b.sc.", "b.eng.", "m.eng.", "m.d.", "ll.b.", "ll.m.", "mba", "bba",
        "bls", "acls", "atls", "pals", "icu", "CCU", "er", "opd", "ipd", "his", "ehr",
        "ich-gcp", "irb", "fda", "who", "jci", "triage", "anova", "manova", "sem",
        "doi", "orcid", "issn", "isbn", "ieee", "acm", "scopus", "arxiv",
        "o*net", "onet", "esco", "isco", "isco-08", "tpqi", "opm", "mosaic", "pbi",
        "ilr", "cefr", "toeic", "ielts", "toefl", "jlpt", "hsk", "wcag", "esg",
        "nps", "csat", "b2b", "b2c", "saas", "paas", "iaas", "fintech", "healthtech",
        "agrotech", "edtech", "microservices", "microservice", "monolith", "serverless",
        "throughput", "latency", "failover", "idempotent", "idempotency", "pagination",
        "checkpoint", "quarantine", "merkle", "alpaca", "sharegpt", "chatml",
    ]
)

# Common English prose function words / verbs / adjectives that NEVER belong as uppercase acronyms
# and strongly signal English prose clauses when appearing unmasked inside Thai text
ENGLISH_PROSE_FUNCTION_WORDS: FrozenSet[str] = frozenset(
    [
        "a", "an", "the", "and", "or", "but", "if", "then", "else", "when", "while",
        "where", "what", "which", "who", "whom", "whose", "why", "how", "that", "this",
        "these", "those", "in", "on", "at", "by", "for", "with", "about", "against",
        "between", "into", "through", "during", "before", "after", "above", "below",
        "to", "from", "up", "down", "of", "off", "over", "under", "again", "further",
        "is", "am", "are", "was", "were", "be", "been", "being", "have", "has", "had",
        "having", "do", "does", "did", "doing", "will", "would", "shall", "should",
        "can", "could", "may", "might", "must", "i", "you", "he", "she", "it", "we",
        "they", "me", "him", "her", "us", "them", "my", "your", "his", "its", "our",
        "their", "mine", "yours", "ours", "theirs", "myself", "yourself", "ourselves",
        "not", "no", "nor", "only", "own", "same", "so", "than", "too", "very", "just",
        "also", "however", "therefore", "moreover", "furthermore", "although", "because",
        "since", "unless", "until", "whether",
        # High-frequency English resume/interview template verbs & nouns that leaked in legacy code
        "describe", "explain", "walk", "tell", "candidate", "demonstrated", "exhibited",
        "showcased", "spearheaded", "architected", "orchestrated", "executed", "formulated",
        "comprehensive", "recommended", "evaluation", "results", "oriented", "equipped",
        "exceptional", "normally", "honestly", "faced", "challenges", "situation",
        "task", "action", "result", "strengths", "weaknesses", "overall", "summary",
    ]
)

# Localized Thai labels for industries and seniority levels so Thai templates never interpolate raw English keys
INDUSTRY_NAMES_TH: Dict[str, str] = {
    "tech": "เทคโนโลยีและสารสนเทศ",
    "finance": "การเงิน การธนาคาร และฟินเทค",
    "healthcare": "การแพทย์และสาธารณสุข",
    "engineering": "วิศวกรรมและอุตสาหกรรม",
    "business": "ธุรกิจ การจัดการ และการตลาด",
    "education": "การศึกษาและวิชาการ",
    "legal": "กฎหมาย การกำกับดูแล และภาครัฐ",
    "creative": "การออกแบบ สื่อ และความคิดสร้างสรรค์",
    "hospitality": "การบริการ การโรงแรม และการท่องเที่ยว",
    "science": "วิทยาศาสตร์ การวิจัย และเทคโนโลยีชีวภาพ",
    "agriculture": "เกษตรกรรมและเทคโนโลยีอาหาร",
    "logistics": "โลจิสติกส์และซัพพลายเชน",
    "architecture": "สถาปัตยกรรมและการออกแบบพื้นที่",
    "environment": "สิ่งแวดล้อม พลังงานสะอาด และความยั่งยืน",
    "social_dev": "การพัฒนาสังคมและนโยบายสาธารณะ",
}

PROFESSION_NAMES_TH: Dict[str, str] = {
    "software engineer": "วิศวกรซอฟต์แวร์",
    "frontend developer": "นักพัฒนาระบบส่วนหน้า",
    "backend developer": "นักพัฒนาเซิร์ฟเวอร์และฐานข้อมูล",
    "full-stack developer": "นักพัฒนาซอฟต์แวร์แบบครบวงจร",
    "mobile developer": "นักพัฒนาแอปพลิเคชันมือถือ",
    "ai engineer": "วิศวกรปัญญาประดิษฐ์",
    "machine learning engineer": "วิศวกรการเรียนรู้ของเครื่อง",
    "data scientist": "นักวิทยาศาสตร์ข้อมูล",
    "data analyst": "นักวิเคราะห์ข้อมูล",
    "data engineer": "วิศวกรข้อมูล",
    "cybersecurity specialist": "ผู้เชี่ยวชาญความมั่นคงปลอดภัยไซเบอร์",
    "cloud engineer": "วิศวกรระบบคลาวด์",
    "devops engineer": "วิศวกรระบบอัตโนมัติและโครงสร้างพื้นฐาน",
    "system administrator": "ผู้ดูแลระบบเครือข่ายและเซิร์ฟเวอร์",
    "ui/ux designer": "นักออกแบบประสบการณ์และส่วนติดต่อผู้ใช้",
    "product manager": "ผู้จัดการผลิตภัณฑ์",
    "it project manager": "ผู้จัดการโครงการเทคโนโลยีสารสนเทศ",
    "software architect": "สถาปนิกซอฟต์แวร์",
    "financial analyst": "นักวิเคราะห์การเงิน",
    "investment analyst": "นักวิเคราะห์การลงทุน",
    "auditor": "ผู้สอบบัญชี",
    "accountant": "นักบัญชี",
    "financial controller": "ผู้ควบคุมการเงินและบัญชี",
    "risk analyst": "นักวิเคราะห์ความเสี่ยงทางการเงิน",
    "banking officer": "เจ้าหน้าที่สินเชื่อและการธนาคาร",
    "financial advisor": "ที่ปรึกษาทางการเงิน",
    "fintech product specialist": "ผู้เชี่ยวชาญผลิตภัณฑ์ฟินเทค",
    "physician / medical doctor": "แพทย์เวชปฏิบัติ",
    "physician": "แพทย์เวชปฏิบัติ",
    "medical doctor": "แพทย์เวชปฏิบัติ",
    "registered nurse": "พยาบาลวิชาชีพ",
    "nurse": "พยาบาลวิชาชีพ",
    "pharmacist": "เภสัชกร",
    "physical therapist": "นักกายภาพบำบัด",
    "medical technologist": "นักเทคนิคการแพทย์",
    "public health specialist": "นักวิชาการสาธารณสุข",
    "medical researcher": "นักวิจัยทางการแพทย์",
    "hospital administrator": "ผู้บริหารโรงพยาบาล",
}

SENIORITY_NAMES_TH: Dict[str, str] = {
    "student": "นักศึกษา",
    "intern": "นักศึกษาฝึกงาน",
    "entry": "ระดับเริ่มต้น",
    "junior": "ระดับต้น (ประสบการณ์ 1–3 ปี)",
    "mid": "ระดับกลาง (ประสบการณ์ 3–5 ปี)",
    "senior": "ระดับอาวุโส (ประสบการณ์ 5–8 ปี)",
    "lead": "หัวหน้าทีมเทคนิค / สถาปนิก",
    "principal": "ผู้เชี่ยวชาญหลักระดับองค์กร",
    "director": "ผู้อำนวยการฝ่าย",
    "executive": "ผู้บริหารระดับสูง",
    "licensed professional": "ผู้ประกอบวิชาชีพที่ได้รับใบอนุญาต",
    "phd candidate": "นักศึกษาปริญญาเอก / นักวิจัย",
}

INTERVIEW_CATEGORY_NAMES_TH: Dict[str, str] = {
    "job": "การสัมภาษณ์คัดเลือกเข้าทำงาน",
    "performance_evaluation": "การประเมินผลการปฏิบัติงาน",
    "performance evaluation": "การประเมินผลการปฏิบัติงาน",
    "promotion": "การสัมภาษณ์เลื่อนตำแหน่งและภาวะผู้นำ",
    "career_development": "การวางแผนพัฒนาสายอาชีพ",
    "scholarship": "การสัมภาษณ์คัดเลือกผู้รับทุนการศึกษา",
    "academic_admission": "การสอบสัมภาษณ์ศึกษาต่อระดับบัณฑิตศึกษา",
    "thesis_defense": "การสอบป้องกันวิทยานิพนธ์และงานวิจัย",
    "research_grant": "การพิจารณาทุนวิจัย",
    "ethics_and_crisis": "การประเมินจริยธรรมวิชาชีพและการจัดการภาวะวิกฤต",
}


@dataclass(frozen=True)
class TargetLanguageRuleSet:
    code: str
    display_name: str
    display_name_th: str
    primary_script: str
    min_primary_ratio_pass: float
    max_unmasked_secondary_ratio_pass: float
    warning_contiguous_secondary_words: int
    fail_contiguous_secondary_words: int
    fail_total_secondary_prose_words: int
    min_natural_chars_for_confident_result: int
    system_prompt_instruction: str
    generation_rules: List[str] = field(default_factory=list)


LANGUAGE_CONFIG_REGISTRY: Dict[str, TargetLanguageRuleSet] = {
    "th": TargetLanguageRuleSet(
        code="th",
        display_name="Thai",
        display_name_th="ภาษาไทย",
        primary_script="THAI",
        min_primary_ratio_pass=0.65,
        max_unmasked_secondary_ratio_pass=0.25,
        warning_contiguous_secondary_words=3,
        fail_contiguous_secondary_words=6,
        fail_total_secondary_prose_words=8,
        min_natural_chars_for_confident_result=6,
        system_prompt_instruction=(
            "คุณคือระบบผู้เชี่ยวชาญด้านการสัมภาษณ์งานและประเมินสมรรถนะของ InterviewX DataHub "
            "ต้องเขียนเนื้อหาทุกฟิลด์เป็นภาษาไทยที่เป็นธรรมชาติและเป็นทางการ "
            "ห้ามแทรกประโยคภาษาอังกฤษหรือวลีภาษาอังกฤษที่ไม่จำเป็นโดยเด็ดขาด "
            "อนุญาตให้คงคำศัพท์เทคนิคมาตรฐาน ชื่อเฉพาะ ชื่อเทคโนโลยี และตัวย่อสากล (เช่น API, SQL, Python, REST, STAR, PDPA, IFRS) ได้เท่านั้น "
            "และต้องตอบกลับเป็น JSON ที่ถูกต้องตามโครงสร้างที่กำหนดเท่านั้น"
        ),
        generation_rules=[
            "เขียนคำถาม คำตอบ คำอธิบายเกณฑ์ประเมิน (Rubric) เหตุผลประกอบคะแนน และข้อเสนอแนะเป็นภาษาไทยเป็นหลัก",
            "ห้ามใส่ประโยคภาษาอังกฤษเต็มประโยคหรือวลีเชื่อมภาษาอังกฤษที่ไม่จำเป็นในเนื้อหาภาษาไทย",
            "คงคำทับศัพท์เทคนิค ชื่อภาษาโปรแกรม เฟรมเวิร์ก มาตรฐานสากล และตัวย่อ (เช่น API, SQL, Python, REST, STAR, KPI, SLA, PDPA) โดยไม่ต้องแปลแบบผิดความหมาย",
        ],
    ),
    "en": TargetLanguageRuleSet(
        code="en",
        display_name="English",
        display_name_th="ภาษาอังกฤษ",
        primary_script="LATIN",
        min_primary_ratio_pass=0.80,
        max_unmasked_secondary_ratio_pass=0.15,
        warning_contiguous_secondary_words=1,
        fail_contiguous_secondary_words=3,
        fail_total_secondary_prose_words=5,
        min_natural_chars_for_confident_result=6,
        system_prompt_instruction=(
            "You are the InterviewX DataHub assessment engine. "
            "Write all natural-language fields strictly in clear, professional English without mixing Thai or other non-English scripts. "
            "Return valid JSON only."
        ),
        generation_rules=[
            "Write questions, answers, rubric descriptions, rationales, and coaching feedback strictly in English.",
            "Do not mix Thai characters or non-Latin sentences into English target outputs.",
        ],
    ),
    "mixed": TargetLanguageRuleSet(
        code="mixed",
        display_name="Bilingual Thai-English",
        display_name_th="สองภาษา (ไทย-อังกฤษ)",
        primary_script="MIXED",
        min_primary_ratio_pass=0.20,
        max_unmasked_secondary_ratio_pass=0.80,
        warning_contiguous_secondary_words=999,
        fail_contiguous_secondary_words=999,
        fail_total_secondary_prose_words=999,
        min_natural_chars_for_confident_result=6,
        system_prompt_instruction=(
            "คุณคือระบบสัมภาษณ์งานสองภาษา (Thai-English Bilingual) ของ InterviewX DataHub "
            "สามารถใช้ภาษาไทยควบคู่กับคำศัพท์และบริบทภาษาอังกฤษระดับวิชาชีพได้อย่างเป็นธรรมชาติ ตอบกลับเป็น JSON เท่านั้น"
        ),
        generation_rules=[
            "Allow structured bilingual Thai-English workplace communication.",
            "Reject empty, corrupted, or third-script content.",
        ],
    ),
}


def get_language_config(lang_code: Optional[str]) -> TargetLanguageRuleSet:
    key = (lang_code or "en").strip().lower()
    if key in LANGUAGE_CONFIG_REGISTRY:
        return LANGUAGE_CONFIG_REGISTRY[key]
    if key.startswith("th"):
        return LANGUAGE_CONFIG_REGISTRY["th"]
    if key.startswith("en"):
        return LANGUAGE_CONFIG_REGISTRY["en"]
    return LANGUAGE_CONFIG_REGISTRY["mixed"]


def normalize_text_for_language_analysis(text: str) -> Tuple[str, bool]:
    """Non-destructively normalize Unicode (NFC + decomposed Thai Sara Am + strip zero-width) for analysis only.

    Returns (normalized_text, differed_from_original). Never mutates caller storage.
    """
    if not text:
        return "", False
    cleaned = _ZERO_WIDTH_RE.sub("", text)
    cleaned = _SARA_AM_DECOMPOSED_RE.sub("\u0E33", cleaned)
    nfc = unicodedata.normalize("NFC", cleaned)
    nfc = _SARA_AM_DECOMPOSED_RE.sub("\u0E33", nfc)
    return nfc, (nfc != text)


def has_corrupt_control_chars(text: str) -> bool:
    return bool(_CONTROL_CHARS_RE.search(text))


def localize_industry_th(industry_key: str) -> str:
    k = (industry_key or "").strip().lower()
    if k in INDUSTRY_NAMES_TH:
        return INDUSTRY_NAMES_TH[k]
    for prefix, th_label in INDUSTRY_NAMES_TH.items():
        if prefix in k:
            return th_label
    return "สายงานวิชาชีพเฉพาะทาง"


def localize_profession_th(profession_name: str) -> str:
    raw = (profession_name or "").strip()
    # Already contains Thai characters
    if re.search(r"[\u0E00-\u0E7F]", raw):
        return raw
    k = raw.lower().replace("_", " ")
    if k in PROFESSION_NAMES_TH:
        return PROFESSION_NAMES_TH[k]
    for eng_key, th_label in PROFESSION_NAMES_TH.items():
        if eng_key in k:
            return th_label
    # Preserve recognized technical role name cleanly prefixed with Thai classifier
    return f"ผู้เชี่ยวชาญด้าน {raw}" if raw else "ผู้เชี่ยวชาญเฉพาะทาง"


def localize_seniority_th(seniority: str) -> str:
    raw = (seniority or "").strip()
    if re.search(r"[\u0E00-\u0E7F]", raw):
        return raw
    low = raw.lower()
    for k, th_val in SENIORITY_NAMES_TH.items():
        if k in low:
            return th_val
    return "ระดับวิชาชีพ"


def localize_interview_category_th(category: str) -> str:
    raw = (category or "").strip()
    if re.search(r"[\u0E00-\u0E7F]", raw):
        return raw
    low = raw.lower().replace("_", " ")
    for k, th_val in INTERVIEW_CATEGORY_NAMES_TH.items():
        if k.replace("_", " ") in low:
            return th_val
    return "การสัมภาษณ์เชิงสมรรถนะวิชาชีพ"
