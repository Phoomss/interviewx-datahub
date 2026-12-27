# 06. ยุทธศาสตร์และการสร้างข้อมูลสังเคราะห์ (Synthetic Data Strategy & Generation)

เอกสารนี้ระบุยุทธศาสตร์ การออกแบบ และกระบวนการสร้างข้อมูลเรซูเมสังเคราะห์ (Synthetic Resume Data) สำหรับ **InterviewX DataHub** เพื่อใช้เป็นชุดข้อมูลตั้งต้นในการฝึกสอนและประเมินผล LLM โดยปราศจากความเสี่ยงด้านข้อมูลส่วนบุคคล อ้างอิงสถาปัตยกรรมจาก [`02-ARCHITECTURE.md`](file:///Users/mac/Desktop/interviewx-datahub/context/02-ARCHITECTURE.md)

---

## 1. เหตุผลและความสำคัญของข้อมูลสังเคราะห์ (Why Synthetic First)

1. **ขจัดความเสี่ยงด้าน PII และกฎหมายคุ้มครองข้อมูล**: การเริ่มต้นเทรน LLM ด้วยข้อมูลสังเคราะห์ 100% ช่วยให้กระบวนการทดลองและพัฒนาโมเดลดำเนินไปได้อย่างรวดเร็วโดยไม่ต้องรอการรวบรวม Consent จากบุคคลจริง
2. **ควบคุมความหลากหลายและความสมดุล (Controlled Diversity & Balance)**: สามารถกำหนดสัดส่วนของตำแหน่งงาน (Roles), ระดับความอาวุโส (Seniority), อุตสาหกรรม (Industries), และกลุ่มเทคโนโลยี (Tech Stacks) ได้ตามต้องการ เพื่อป้องกันปัญหาความลำเอียงของข้อมูล (Data Bias / Imbalance)
3. **การสร้าง Edge Cases**: สามารถจำลองประวัติการทำงานที่มีลักษณะเฉพาะ เช่น การเปลี่ยนสายงาน (Career Switcher), ช่องว่างในการทำงาน (Career Gap), หรือผู้เชี่ยวชาญเทคโนโลยีเฉพาะทางที่หาได้ยากในตลาดจริง

---

## 2. เมทริกซ์การจำลองตัวตน (Persona & Archetype Matrix)

ระบบสร้างข้อมูลสังเคราะห์จะสุ่มเลือกหรือรับการกำหนดค่าตามมิติต่างๆ ดังนี้:

| มิติ (Dimension) | ตัวเลือกและการกระจายตัว (Options & Distribution) |
| :--- | :--- |
| **คลังชื่อบุคคล (Name Banks)** | **ไทย (Thai)**: 100+ ชื่อชาย-หญิงไทย, นามสกุลไทยหลากหลายตระกูล/ภูมิหลัง, พร้อมชื่อเล่นไทยและคำทับศัพท์ (เช่น กิตติพงษ์ วงษ์ประดิษฐ์ (แบงค์))<br>**สากล (International)**: Western/Anglo-American, East Asian (จีน, ญี่ปุ่น, เกาหลี), Southeast Asian (สิงคโปร์, มาเลเซีย, เวียดนาม, ฟิลิปปินส์), South Asian, Continental European |
| **สถาบันการศึกษา (Institutions)** | **คลังมหาวิทยาลัยไทยครบถ้วน (120+ สถาบันรับรอง)**: ครอบคลุม 9 มหาวิทยาลัยวิจัยแห่งชาติ (จุฬาฯ, มหิดล, มช., มข., ม.อ., มธ., มก., มจธ., มทส.), มหาวิทยาลัยรัฐ/ในกำกับ (มศว, มพ., มฟล., ศิลปากร, บูรพา ฯลฯ), มหาวิทยาลัยราชภัฏครบทั้ง 38 แห่งทั่วประเทศ, มหาวิทยาลัยเทคโนโลยีราชมงคลครบทั้ง 9 แห่ง, และสถาบันเอกชน/เฉพาะทาง (ABAC, ม.กรุงเทพ, ม.รังสิต, นิด้า, สจล., มจพ., AIT, VISTEC)<br>**มหาวิทยาลัยชั้นนำระดับโลก (50+ สถาบัน)**: สหรัฐฯ/แคนาดา (Harvard, MIT, Stanford, Berkeley, CMU, Toronto), สหราชอาณาจักร/ยุโรป (Oxford, Cambridge, Imperial, UCL, ETH Zurich, TU Munich), และเอเชียแปซิฟิก (NUS, NTU, UTokyo, Kyoto, Tsinghua, Peking, Melbourne, Sydney) |
| **รูปแบบเรซูเม (CV Schema Varieties)** | **Professional Industry CV**: เน้นประวัติการทำงาน, ทักษะเทคนิค, ผลงานเชิงตัวเลข (Business Impact Metrics), และความรับผิดชอบในองค์กร<br>**Academic & Research CV**: เน้นหัวข้องานวิจัย (Research Papers), ทุนวิจัย (Grants), การนำเสนอในงานประชุมวิชาการ (Conferences), และวิทยานิพนธ์ (Theses) |
| **ระบบนิเวศองค์กร (Organizations)** | จำลองบริษัทตามกลุ่มอุตสาหกรรม (Tech Unicorns/Scale-ups, Healthcare Tertiary Hospitals, Banking & Wealth Houses, Corporate Law Chambers, EPC Engineering, Conglomerates) |
| **สายงาน (Job Roles)** | ครอบคลุม **15 อุตสาหกรรม 80+ ตำแหน่งงาน** (Tech, Finance, Healthcare, Engineering, Business, Education, Legal, Creative, Hospitality, Science, Agriculture, Logistics, Architecture, Environment, Social Development) |
| **ระดับประสบการณ์ (Seniority)** | ครอบคลุมระดับ Career, Academic, Healthcare Licensed และ Scholarship (Student/Trainee, Junior, Mid-level, Senior, Lead/Principal, ฯลฯ) |
| **ภาษาและวัฒนธรรม (Languages)** | ภาษาอังกฤษสากล (`en`), ภาษาไทย (`th`), และทวิภาษา (`mixed` / Bilingual Thai-English) พร้อมระดับความเชี่ยวชาญ CEFR |
| **ประเภทชุดข้อมูล (10 Universal Dataset Types)** | `profile`, `resume`, `academic_cv`, `portfolio`, `supporting_doc`, `interview_question`, `interview_answer` (6 ระดับคุณภาพ), `rubric_evaluation`, `feedback`, `scenario` |

---

## 3. ขั้นตอนการสร้างข้อมูลสังเคราะห์ (Generation Workflow)

```mermaid
flowchart TD
    Config["1. กำหนดพารามิเตอร์การสร้าง<br/>(Role, Seniority, Tech Stack, Target Count)"] --> PromptBuild["2. ประกอบ Prompt ด้วย Persona Template<br/>และกฎการจำลอง (Anti-cliché Rules)"]
    PromptBuild --> LLMCall["3. เรียก LLM ผ่าน FastAPI AI Service"]
    LLMCall --> PydanticVal["4. Validate โครงสร้างด้วย Pydantic Schema<br/>(Strict JSON Schema Enforced)"]
    
    PydanticVal -- Schema ผ่าน --> SanityCheck{"5. ตรวจสอบความสมเหตุสมผล<br/>(Timeline, Skill Alignment, Realism)"}
    PydanticVal -- Schema ไม่ผ่าน --> RetryGen["ลองสร้างซ้ำ (Retry Max 3)"]
    RetryGen --> LLMCall

    SanityCheck -- ผ่านเกณฑ์ --> TagSynthetic["6. ประทับตรา Metadata:<br/>- is_synthetic = true<br/>- generation_job_id<br/>- generator_model"]
    SanityCheck -- ล้มเหลว --> Discard["ตัดทิ้ง / บันทึกสาเหตุ Log"]

    TagSynthetic --> SaveDB["7. บันทึกลง PostgreSQL (Document & ParsedProfile)<br/>สถานะ: PARSED (รอการ Review หรือ Export)"]
```

### 3.1 การควบคุมคุณภาพและป้องกันความจำเจ (Anti-Cliché & Quality Rules)
- **หลีกเลี่ยงข้อความสูตรสำเร็จของ AI**: ป้องกันการใช้ประโยคซ้ำซาก เช่น "spearheaded the development", "passionate software craftsman" ในทุกแถว โดยกำหนดคลังคำกริยาและสไตล์การเขียนที่หลากหลาย
- **ความสมจริงของตัวเลขผลงาน (Realistic Impact Metrics)**: กำหนดให้ผลงานมีตัวเลขชี้วัดที่สมเหตุสมผลตามระดับตำแหน่ง (เช่น Mid-level ปรับปรุงความเร็ว query 20-30%, Lead ปรับโครงสร้างระบบลดต้นทุน Infrastructure)
- **ความสอดคล้องตามช่วงเวลา (Chronological Consistency)**: ปีที่จบการศึกษาต้องสอดคล้องกับปีที่เริ่มทำงาน และประสบการณ์แต่ละที่มีช่วงเวลาที่ต่อเนื่องหรือมีเหตุผลรองรับ

---

## 4. โครงสร้างข้อมูลและ Pydantic Validation

FastAPI จะบังคับใช้ Schema เดียวกันกับที่ใช้สกัดข้อมูลจริง เพื่อให้ปลายทางของข้อมูลทั้งสองประเภทมีหน้าตาเหมือนกัน:

```python
class SyntheticExperience(BaseModel):
    company_name: str
    role_title: str
    start_date: str # YYYY-MM
    end_date: str   # YYYY-MM or 'Present'
    responsibilities: list[str]
    technologies_used: list[str]

class SyntheticEducation(BaseModel):
    institution: str
    degree: str
    field_of_study: str
    graduation_year: int

class SyntheticResumeProfile(BaseModel):
    professional_summary: str
    skills: list[str]
    experiences: list[SyntheticExperience]
    educations: list[SyntheticEducation]
    certifications: list[str] = []
    projects: list[dict] = []
```

---

## 5. การประทับตราและตรวจสอบย้อนกลับ (Tagging & Provenance)

1. **เครื่องหมายสังเคราะห์ถาวร**: ฟิลด์ `is_synthetic = true` จะถูกกำหนดและไม่สามารถเปลี่ยนแปลงได้ผ่าน API ใดๆ
2. **Watermark ใน Metadata**: ทุกระเบียนจะเก็บ `synthetic_job_id`, `prompt_template_version`, และ `model_name` เพื่อให้สามารถสืบย้อนได้เสมอว่าข้อมูลชุดนี้ถูกสร้างขึ้นเมื่อใด ด้วยพารามิเตอร์ใด
3. **ป้องกันข้อมูลรั่วไหลสู่การทดสอบ (Data Contamination)**: การแบ่งชุดข้อมูล Train/Validation/Test ต้องคำนึงถึง Seed และกลุ่ม Persona เพื่อป้องกันไม่ให้ข้อมูลที่สร้างจาก Prompt หรือ Pattern เดียวกันหลุดข้ามไประหว่าง Split

---

## 6. ข้อตกลงและกลไกที่พัฒนาแล้ว (Implemented Capabilities)

1. **Dynamic Synthetic PDF Rendering**: รองรับการแปลง Structured Profile JSON เป็นเอกสาร PDF ภาษาไทย/อังกฤษแบบ On-the-fly ผ่าน `/internal/v1/parser/render-pdf` และ `/api/v1/documents/:id/raw`
2. **Modular Data Banks & LLM Enhancer**: ใช้ `services/ai-service/src/services/data_banks/` (`name_banks.py`, `institution_banks.py`, `profile_dimensions.py`, `interview_banks.py`) ร่วมกับ `universal_generator.py`, `consistency_engine.py` และ `llm_synthetic_enhancer.py`
3. **ชื่อบุคคลและองค์กรสมมติ**: ข้อมูลสังเคราะห์ใช้ชื่อสมมติและติด `is_synthetic = true` เพื่อแยกจากข้อมูลผู้สมัครจริงและข้อมูลใน Authentic DataHub อย่างเด็ดขาด
