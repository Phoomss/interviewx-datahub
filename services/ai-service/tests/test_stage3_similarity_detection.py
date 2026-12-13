"""Stage 3 Automated Unit, Contract & Recall Fixture Tests — Exact & Lexical Similarity + MinHash LSH.

IMPORTANT HONESTY NOTE:
All test cases in this file use clearly labeled synthetic implementation test fixtures
(NOT authentic production evaluation corpora). They validate algorithmic correctness,
Thai TCC preprocessing, MinHash LSH candidate blocking, recall on controlled fixtures,
and non-destructive behavior.

Covers:
1. Identical Thai text -> EXACT_DUPLICATE
2. Identical English text -> EXACT_DUPLICATE
3. Whitespace-only differences -> EXACT_DUPLICATE
4. Unicode normalization differences (decomposed Sara Am + zero-width space) -> EXACT_DUPLICATE (non-destructive)
5. Punctuation & case differences -> EXACT_DUPLICATE
6. Thai text with minor wording changes (no whitespace needed) -> LEXICAL_SIMILARITY
7. English near-duplicates -> LEXICAL_SIMILARITY
8. Technical terms & acronyms across distinct questions -> NOT false-positive duplicate
9. Same competency / high lexical overlap with different contexts -> REVIEW_REQUIRED
10. Different questions with coincidentally similar wording -> REVIEW_REQUIRED or unflagged
11. MinHash LSH candidate recall & pruning scalability on 250-record controlled fixture
12. Empty and malformed control-character records -> skipped safely without false collisions
13. FastAPI /internal/v1/quality/detect-similarity & /similarity-config HTTP contracts
"""

from __future__ import annotations

from fastapi.testclient import TestClient

from src.config import settings
from src.main import app
from src.schemas.similarity import (
    MinHashLshConfig,
    SimilarityDetectionRequest,
    SimilarityInputRecord,
    SimilaritySignalType,
    SimilarityThresholds,
)
from src.services.similarity_detector import (
    ALGORITHM_VERSION,
    FINGERPRINT_VERSION,
    PREPROCESSING_VERSION,
    ExactAndLexicalSimilarityService,
    segment_thai_character_clusters,
)

VALID_KEY = settings.internal_service_key


def test_01_identical_thai_text_exact_duplicate() -> None:
    txt = "อธิบายแนวทางการวิเคราะห์ความเสี่ยงและการออกแบบสถาปัตยกรรมระบบงานองค์กรขนาดใหญ่"
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(record_id="th-1", text=txt, language="th"),
                SimilarityInputRecord(record_id="th-2", text=txt, language="th"),
            ],
            include_fingerprints=True,
        )
    )
    assert res.exact_duplicate_count == 1
    assert res.lexical_similarity_count == 0
    assert res.pairs[0].signal_type == SimilaritySignalType.EXACT_DUPLICATE
    assert res.pairs[0].similarity_score == 1.0
    assert res.pairs[0].comparison_method == "EXACT_CANONICAL_SHA256"
    assert res.metadata["semantic_similarity_available"] is False


def test_02_identical_english_text_exact_duplicate() -> None:
    txt = "Explain how you design fault-tolerant microservices with PostgreSQL and Redis."
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(record_id="en-1", text=txt, language="en"),
                SimilarityInputRecord(record_id="en-2", text=txt, language="en"),
            ]
        )
    )
    assert res.exact_duplicate_count == 1
    assert res.pairs[0].signal_type == SimilaritySignalType.EXACT_DUPLICATE


def test_03_whitespace_only_differences_exact_duplicate() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="ws-1",
                    text="การออกแบบฐานข้อมูล   และ\n\tการควบคุมคุณภาพข้อมูลในองค์กร",
                ),
                SimilarityInputRecord(
                    record_id="ws-2",
                    text="  การออกแบบฐานข้อมูล และ การควบคุมคุณภาพข้อมูลในองค์กร  ",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 1
    assert res.pairs[0].signal_type == SimilaritySignalType.EXACT_DUPLICATE


def test_04_unicode_normalization_sara_am_and_zero_width_exact_duplicate_non_destructive() -> None:
    raw_decomposed = "การท\u0e4d\u0e32งานร่วมกับทีม\u200bและการก\u0e4d\u0e32หนดเป้าหมายคุณภาพข้อมูล"
    raw_composed = "การทำงานร่วมกับทีมและการกำหนดเป้าหมายคุณภาพข้อมูล"
    original_copy = str(raw_decomposed)

    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(record_id="uni-1", text=raw_decomposed, language="th"),
                SimilarityInputRecord(record_id="uni-2", text=raw_composed, language="th"),
            ],
            include_fingerprints=True,
        )
    )
    assert raw_decomposed == original_copy  # Never mutates original input
    assert res.exact_duplicate_count == 1
    assert res.fingerprints[0].raw_text_sha256 != res.fingerprints[1].raw_text_sha256
    assert res.fingerprints[0].canonical_text_sha256 == res.fingerprints[1].canonical_text_sha256


def test_05_punctuation_and_case_differences_exact_duplicate() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="punc-1",
                    text="How do you handle Production Outages, SLA breaches, and Root-Cause Analysis?!",
                ),
                SimilarityInputRecord(
                    record_id="punc-2",
                    text="how do you handle production outages sla breaches and root cause analysis",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 1
    assert res.pairs[0].signal_type == SimilaritySignalType.EXACT_DUPLICATE


def test_06_thai_minor_wording_changes_detected_via_tcc_ngrams() -> None:
    # Continuous Thai text without whitespace word boundaries
    clusters = segment_thai_character_clusters("ก่ำกึ่ง")
    assert clusters == ["ก่ำ", "กึ่", "ง"]

    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="th-near-1",
                    text="อธิบายขั้นตอนการวิเคราะห์ปัญหาด้านประสิทธิภาพของระบบฐานข้อมูลองค์กรและการวางแผนปรับปรุงโครงสร้างดัชนีเพื่อลดเวลาตอบสนอง",
                    language="th",
                    domain_scope="occupational",
                    competency="database_engineering",
                ),
                SimilarityInputRecord(
                    record_id="th-near-2",
                    text="อธิบายขั้นตอนการวิเคราะห์ปัญหาด้านประสิทธิภาพของระบบฐานข้อมูลองค์กรและการวางแผนปรับปรุงดัชนีเพื่อลดระยะเวลาตอบสนองของระบบ",
                    language="th",
                    domain_scope="occupational",
                    competency="database_engineering",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 1
    pair = res.pairs[0]
    assert pair.signal_type == SimilaritySignalType.LEXICAL_SIMILARITY
    assert pair.comparison_method == "MINHASH_LSH_LEXICAL_HYBRID"
    assert pair.similarity_score >= 0.72
    assert pair.jaccard_score > 0.65


def test_07_english_near_duplicates_detected_as_lexical_similarity() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="en-near-1",
                    text=(
                        "Describe a complex distributed systems migration where you reduced p99 latency, "
                        "prevented production downtime, and coordinated cross-functional engineering teams."
                    ),
                    language="en",
                    domain_scope="occupational",
                ),
                SimilarityInputRecord(
                    record_id="en-near-2",
                    text=(
                        "Describe a complex distributed systems migration where you lowered p99 latency, "
                        "prevented production outages, and coordinated cross-functional engineering teams."
                    ),
                    language="en",
                    domain_scope="occupational",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 1
    assert res.pairs[0].signal_type == SimilaritySignalType.LEXICAL_SIMILARITY
    assert res.pairs[0].similarity_score >= 0.72


def test_08_shared_technical_terms_and_acronyms_do_not_cause_false_positives() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="tech-1",
                    text="คุณตั้งค่าความปลอดภัยของ REST API ด้วย JWT และตรวจสอบสิทธิ์ผู้ใช้งานใน PostgreSQL อย่างไร",
                    language="th",
                ),
                SimilarityInputRecord(
                    record_id="tech-2",
                    text="การสำรองข้อมูลและการกู้คืนระบบ PostgreSQL บนคลัสเตอร์ที่เชื่อมต่อ REST API และระบบยืนยันตัวตน JWT มีแผนรับมือภัยพิบัติอย่างไร",
                    language="th",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 0


def test_09_same_competency_different_contexts_routed_to_review_required() -> None:
    # Nearly identical phrasing, but different domain_scope/context -> must downgrade to REVIEW_REQUIRED
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="ctx-1",
                    text="อธิบายวิธีการประเมินความเสี่ยงด้านความปลอดภัยข้อมูลและการตรวจสอบสิทธิ์เข้าถึงระบบตามมาตรฐานสากล",
                    language="th",
                    domain_scope="healthcare_clinical",
                    competency="security_compliance",
                ),
                SimilarityInputRecord(
                    record_id="ctx-2",
                    text="อธิบายวิธีการประเมินความเสี่ยงด้านความปลอดภัยข้อมูลและการตรวจสอบสิทธิ์เข้าถึงระบบตามมาตรฐานองค์กร",
                    language="th",
                    domain_scope="banking_finance",
                    competency="security_compliance",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 0
    assert res.review_required_count == 1
    assert res.pairs[0].signal_type == SimilaritySignalType.REVIEW_REQUIRED
    assert res.pairs[0].context_divergence_detected is True


def test_10_different_questions_with_coincidentally_similar_wording_avoid_auto_duplicate() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(
                    record_id="coinc-1",
                    text="คุณจัดการความขัดแย้งภายในทีมพัฒนาซอฟต์แวร์เมื่อกำหนดส่งมอบงานกระชั้นชิดอย่างไร",
                    language="th",
                ),
                SimilarityInputRecord(
                    record_id="coinc-2",
                    text="คุณจัดการความคาดหวังของลูกค้าภายนอกองค์กรเมื่อขอบเขตโครงการเปลี่ยนแปลงกะทันหันอย่างไร",
                    language="th",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 0


def test_11_minhash_lsh_recall_and_pruning_on_controlled_250_record_fixture() -> None:
    # Controlled synthetic implementation fixture: 230 genuinely diverse records + 5 planted near-duplicate pairs (10 records)
    records = []
    actions = [
        "วางแผน", "ตรวจสอบ", "ออกแบบ", "วิเคราะห์", "ประเมินผล", "แก้ไขปัญหา", "เจรจา",
        "ควบคุมต้นทุน", "คัดกรอง", "บำรุงรักษา", "สำรวจ", "พยากรณ์", "พัฒนา", "ทดสอบ",
    ]
    subjects = [
        "โครงสร้างสะพานเหล็ก", "สายส่งไฟฟ้าแรงสูง", "ห้องผ่าตัดปลอดเชื้อ", "สัญญาร่วมทุนต่างประเทศ",
        "งบกระแสเงินสดรายไตรมาส", "คลังสินค้าห้องเย็น", "ระบบชลประทานน้ำหยด", "กังหันลมผลิตไฟฟ้า",
        "หลักสูตรอาชีวศึกษา", "ต้นแบบแอปพลิเคชันมือถือ", "เหมืองข้อมูลลูกค้า", "เครือข่ายไฟเบอร์ออปติก",
        "สูตรอาหารสัตว์เศรษฐกิจ", "มาตรฐานความปลอดภัยโรงงาน", "สายการประกอบยานยนต์ไฟฟ้า",
        "ระบบระบายอากาศอาคารสูง", "ทะเบียนยาและเวชภัณฑ์", "แผนรับมือภัยพิบัติทางทะเล",
    ]
    constraints = [
        "เมื่อวัตถุดิบขาดตลาดกะทันหัน", "ภายใต้งบประมาณจำกัดขององค์กร", "ระหว่างช่วงฤดูมรสุมรุนแรง",
        "เมื่อผู้รับเหมาหลักส่งมอบล่าช้า", "ภายใต้ข้อกำหนดกฎหมายสิ่งแวดล้อมใหม่", "เมื่ออัตราแลกเปลี่ยนผันผวนสูง",
        "ในพื้นที่ห่างไกลที่ไม่มีโครงข่ายสื่อสาร", "เมื่อมีคำสั่งซื้อเร่งด่วนเพิ่มขึ้นสามเท่า",
        "ขณะเปลี่ยนผ่านระบบซอฟต์แวร์เก่าสู่คลาวด์", "เมื่อเกิดเหตุขัดข้องของเครื่องจักรหลักกลางดึก",
        "เพื่อให้ผ่านการตรวจรับรองมาตรฐานสากล", "โดยไม่กระทบการให้บริการลูกค้าปัจจุบัน",
    ]
    outcomes = [
        "ลดของเสียในสายการผลิต", "ยกระดับความปลอดภัยของผู้ปฏิบัติงาน", "เพิ่มความแม่นยำของการส่งมอบ",
        "ลดระยะเวลารอคอยของประชาชน", "รักษากระแสเงินสดหมุนเวียน", "ป้องกันความเสียหายต่อสิ่งแวดล้อม",
        "เพิ่มความพึงพอใจของผู้ใช้บริการ", "ลดอัตราการหยุดชะงักของเครื่องจักร", "ควบคุมความเสี่ยงด้านคดีความ",
    ]
    for i in range(230):
        a = actions[i % len(actions)]
        s = subjects[(i * 3 + i // len(actions)) % len(subjects)]
        c = constraints[(i * 5 + 2) % len(constraints)]
        o = outcomes[(i * 7 + 1) % len(outcomes)]
        records.append(
            SimilarityInputRecord(
                record_id=f"fix-uniq-{i:03d}",
                text=f"กรณีศึกษาที่ {i}: {a}{s}{c}เพื่อ{o} (รหัสชุดทดสอบ R-{i:03d}-X{(i * 13) % 97})",
                language="th",
                domain_scope="fixture_test",
            )
        )

    planted_bases = [
        "อธิบายการออกแบบสถาปัตยกรรมระบบชำระเงินแบบกระจายที่รองรับธุรกรรมพร้อมกันสูงและมีการตรวจสอบความถูกต้องของข้อมูลย้อนหลัง",
        "Describe how you troubleshoot intermittent network latency in Kubernetes clusters while preserving strict SLA targets.",
        "วิเคราะห์แนวทางการบริหารจัดการสินค้าคงคลังแบบเรียลไทม์สำหรับศูนย์กระจายสินค้าหลายภูมิภาคภายใต้ความผันผวนของอุปสงค์",
        "Explain your methodology for auditing financial compliance records under IFRS standards during quarterly closing cycles.",
        "อธิบายขั้นตอนการคัดกรองผู้ป่วยฉุกเฉินและประสานงานทีมสหวิชาชีพเมื่อทรัพยากรห้องฉุกเฉินมีข้อจำกัดสูง",
    ]
    for idx, base in enumerate(planted_bases):
        records.append(
            SimilarityInputRecord(
                record_id=f"fix-dup-{idx}-a",
                text=base,
                domain_scope="fixture_test",
            )
        )
        records.append(
            SimilarityInputRecord(
                record_id=f"fix-dup-{idx}-b",
                text=base + (" เพิ่มเติม" if idx % 2 == 0 else " reliably"),
                domain_scope="fixture_test",
            )
        )

    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=records,
            thresholds=SimilarityThresholds(
                lexical_similarity_threshold=0.72,
                review_required_threshold=0.55,
            ),
            lsh_config=MinHashLshConfig(num_perm=128, bands=16, rows_per_band=8, seed=20260301),
            compute_exact_lsh_recall=True,
        )
    )
    assert res.blocking_stats.total_records == 240
    assert res.blocking_stats.naive_pairwise_comparisons == (240 * 239) // 2
    assert res.blocking_stats.pruning_ratio_pct >= 90.0
    assert res.recall_evaluation is not None
    assert res.recall_evaluation.evaluated is True
    assert res.recall_evaluation.ground_truth_lexical_pairs >= 5
    assert res.recall_evaluation.recall is not None
    assert res.recall_evaluation.recall >= 0.90


def test_12_empty_and_malformed_records_skipped_without_false_collisions() -> None:
    res = ExactAndLexicalSimilarityService.detect(
        SimilarityDetectionRequest(
            records=[
                SimilarityInputRecord(record_id="empty-1", text="   \n\t  "),
                SimilarityInputRecord(record_id="empty-2", text=""),
                SimilarityInputRecord(record_id="ctrl-1", text="ข้อความเสียหาย\x00มีอักขระควบคุม"),
                SimilarityInputRecord(record_id="short-1", text="สั้น"),
                SimilarityInputRecord(
                    record_id="ok-1",
                    text="อธิบายแนวทางการบริหารความเสี่ยงโครงการซอฟต์แวร์ขนาดใหญ่",
                ),
            ]
        )
    )
    assert res.exact_duplicate_count == 0
    assert res.lexical_similarity_count == 0
    assert res.blocking_stats.valid_records == 1
    assert res.blocking_stats.skipped_empty_or_malformed == 4
    reasons = {s.record_id: s.reason_code for s in res.skipped_records}
    assert reasons["empty-1"] == "EMPTY_CONTENT"
    assert reasons["empty-2"] == "EMPTY_CONTENT"
    assert reasons["ctrl-1"] == "MALFORMED_CONTROL_CHARACTERS"
    assert reasons["short-1"] == "TOO_SHORT_CANONICAL_TEXT"


def test_13_fastapi_similarity_router_security_and_contract() -> None:
    client = TestClient(app)

    bad = client.get(
        "/internal/v1/quality/similarity-config",
        headers={"x-internal-service-key": "invalid-key"},
    )
    assert bad.status_code == 401

    cfg = client.get(
        "/internal/v1/quality/similarity-config",
        headers={"x-internal-service-key": VALID_KEY},
    )
    assert cfg.status_code == 200
    cjson = cfg.json()
    assert cjson["algorithm_version"] == ALGORITHM_VERSION
    assert cjson["preprocessing_version"] == PREPROCESSING_VERSION
    assert cjson["fingerprint_version"] == FINGERPRINT_VERSION
    assert cjson["semantic_similarity_available"] is False

    det = client.post(
        "/internal/v1/quality/detect-similarity",
        headers={"x-internal-service-key": VALID_KEY},
        json={
            "records": [
                {
                    "record_id": "r1",
                    "text": "Explain database indexing and query optimization in PostgreSQL.",
                },
                {
                    "record_id": "r2",
                    "text": "explain database indexing and query optimization in postgresql!",
                },
            ]
        },
    )
    assert det.status_code == 200
    djson = det.json()
    assert djson["exact_duplicate_count"] == 1
    assert djson["pairs"][0]["signal_type"] == "EXACT_DUPLICATE"
