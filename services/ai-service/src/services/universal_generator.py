import random
import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional

from src.schemas.synthetic_universal import (
    AcademicCVData,
    FeedbackData,
    InterviewAnswerData,
    InterviewQuestionData,
    PortfolioCaseStudyData,
    ProfessionalProfileData,
    ResumeCVData,
    RubricEvaluationData,
    ScenarioBasedData,
    SupportingDocumentData,
    SyntheticMetadata,
    UniversalGenerateBatchRequest,
)
from src.services.data_banks.institution_banks import (
    CITIES,
    CITIES_GLOBAL,
    CITIES_THAI,
    COMPANIES_BY_INDUSTRY,
    UNIVERSITIES,
    get_institution_education,
    get_random_company,
    get_random_location,
)
from src.services.data_banks.interview_banks import (
    get_dynamic_question,
    get_dynamic_scenario,
)
from src.services.data_banks.name_banks import (
    FIRST_NAMES_EN,
    FIRST_NAMES_TH,
    LAST_NAMES_EN,
    LAST_NAMES_TH,
    SyntheticCandidateIdentity,
    generate_candidate_identity,
)
from src.services.data_banks.profile_dimensions import (
    AWARDS_BY_INDUSTRY,
    CERTIFICATIONS_BY_INDUSTRY,
    PERSONA_ARCHETYPES,
    get_language_proficiencies,
    get_realistic_project,
)
from src.services.language_config import (
    localize_industry_th,
    localize_interview_category_th,
    localize_profession_th,
    localize_seniority_th,
)


class UniversalSyntheticGenerator:
    """Universal Synthetic Data Generator 2.5 for high-fidelity multi-dimensional profiles,

    resumes, questions, answers, rubrics, feedback reports, and crisis scenarios.
    """

    @staticmethod
    def _is_no_experience(seniority: str) -> bool:
        lowered = seniority.lower()
        return any(
            term in lowered
            for term in [
                "student",
                "no experience",
                "high school",
                "undergraduate",
                "trainee",
                "entry",
                "fresh grad",
            ]
        )

    @staticmethod
    def _get_name(language: str = "en") -> str:
        """Backward-compatible helper returning a realistic candidate name."""
        identity = generate_candidate_identity(language=language, include_nickname=True)
        return identity.full_name

    @staticmethod
    def _build_metadata(req: UniversalGenerateBatchRequest) -> SyntheticMetadata:
        # Use timezone-aware UTC datetime format
        now_utc = datetime.now(timezone.utc).isoformat()
        return SyntheticMetadata(
            is_synthetic=True,
            data_source="interviewx-universal-synthetic-engine",
            generation_version="2.0.0",
            generated_at=now_utc,
            industry=req.industry_key,
            profession=req.profession_name or req.profession_key,
            interview_category=req.interview_category,
            interview_subcategory=req.interview_subcategory,
            seniority_level=req.seniority,
            language=req.language,
            difficulty_level=req.difficulty,
        )

    # ==========================================================================
    # Type 1: Professional Profile Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_profile(cls, req: UniversalGenerateBatchRequest) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        identity = generate_candidate_identity(
            language=req.language,
            include_nickname=True,
        )
        no_exp = cls._is_no_experience(req.seniority)
        clean_slug = identity.clean_email_slug or "candidate"

        is_th = (req.language or "en").lower() == "th"
        p_th = localize_profession_th(req.profession_name)
        ind_th = localize_industry_th(req.industry_key)
        sen_th = localize_seniority_th(req.seniority)
        cat_th = localize_interview_category_th(req.interview_category)

        skills = (
            req.skills
            if req.skills and len(req.skills) > 0
            else (
                [
                    f"ความเชี่ยวชาญเฉพาะทางด้าน{p_th}",
                    "การวิเคราะห์เชิงกลยุทธ์และการดำเนินงาน",
                    "การทำงานร่วมกันข้ามสายงาน",
                    "การวิเคราะห์สาเหตุรากฐานและการแก้ปัญหา",
                    "การพัฒนากระบวนการอย่างต่อเนื่อง",
                ]
                if is_th
                else [
                    f"{req.profession_name} Domain Practice",
                    "Strategic Analysis & Execution",
                    "Cross-Functional Collaboration",
                    "Problem Solving & Root Cause Analysis",
                    "Continuous Improvement",
                ]
            )
        )

        ind_key = req.industry_key.lower()

        # Dynamic profession-specific attributes
        prof_fields: Dict[str, Any] = {
            "candidate_cultural_background": identity.cultural_background,
            "candidate_gender": identity.gender,
        }
        if identity.nickname:
            prof_fields["workplace_nickname"] = identity.nickname
        if identity.nickname_th:
            prof_fields["workplace_nickname_th"] = identity.nickname_th

        if "health" in ind_key:
            prof_fields.update(
                {
                    "clinical_license_number": f"MD-TH-{random.randint(10000, 99999)}",
                    "specialty_board": f"{req.profession_name} Board Certified (แพทยสภา)",
                    "hospital_affiliation": "King Chulalongkorn Memorial Hospital / Tertiary Medical Network",
                    "patient_safety_credential": "ICH-GCP & BLS/ACLS Certified",
                }
            )
        elif "legal" in ind_key:
            prof_fields.update(
                {
                    "bar_association_license": f"BAR-TH-{random.randint(1000, 9999)}",
                    "jurisdiction": "Kingdom of Thailand / International Commercial Arbitration",
                    "practice_areas": [
                        "Regulatory Compliance & PDPA",
                        "Cross-Border Dispute Resolution",
                        "Commercial Contracts & M&A",
                    ],
                }
            )
        elif "educ" in ind_key or "research" in req.interview_category:
            prof_fields.update(
                {
                    "orcid_id": f"0000-0002-{random.randint(1000, 9999)}-{random.randint(1000, 9999)}",
                    "research_interests": [
                        f"Contemporary Advances in {req.profession_name}",
                        "Evidence-Based Methodology & Epistemology",
                    ],
                    "google_scholar_citations": random.randint(35, 680),
                    "h_index": random.randint(3, 14),
                }
            )
        elif "tech" in ind_key:
            prof_fields.update(
                {
                    "github_profile": f"https://github.com/{clean_slug}",
                    "primary_stack": skills[:5],
                    "cloud_certifications": [
                        "AWS Certified Solutions Architect",
                        "CKA Kubernetes Administrator",
                    ],
                    "system_design_focus": "High-Throughput Distributed Microservices",
                }
            )
        elif "fin" in ind_key:
            prof_fields.update(
                {
                    "sec_license_number": f"IC-TH-{random.randint(100000, 999999)}",
                    "cpa_cfa_status": "CPA Thailand / CFA Charterholder Candidate",
                    "financial_modelling_suite": [
                        "DCF Valuation",
                        "TFRS 9 / IFRS 16",
                        "Power BI",
                    ],
                }
            )
        elif "design" in ind_key or "creative" in ind_key:
            prof_fields.update(
                {
                    "portfolio_url": f"https://behance.net/{clean_slug}",
                    "design_systems": [
                        "Figma Tokens",
                        "Design Systems at Scale",
                        "WCAG 2.1 AAA Accessibility",
                    ],
                }
            )
        else:
            prof_fields.update(
                {
                    "professional_affiliations": [
                        f"Federation of {req.profession_name} Professionals"
                    ],
                    "core_competency_focus": f"Advanced {req.profession_name} Operations & Strategy",
                }
            )

        # Education
        edu_data = get_institution_education(
            industry_key=req.industry_key,
            seniority=req.seniority,
            language=req.language,
        )
        education = [
            {
                "institution": (
                    edu_data["institution"]
                    if req.language != "th"
                    else (edu_data.get("institution_th") or edu_data["institution"])
                ),
                "degree": edu_data["degree"],
                "field": f"{req.profession_name} Specialized Discipline",
                "graduation_year": edu_data["graduation_year"],
                "gpa": edu_data["gpa"],
                "honors": edu_data.get("honors"),
                "country": edu_data["country"],
            }
        ]

        # Work Experience
        work_experience = None
        exp_years = 0.0
        if not no_exp:
            exp_years = round(random.uniform(2.5, 9.5), 1)
            comp1 = get_random_company(req.industry_key)
            comp2 = get_random_company(req.industry_key)

            work_experience = [
                {
                    "company_or_organization": comp1["name"],
                    "organization_type": comp1["type"],
                    "role_title": f"{p_th} ({sen_th})" if is_th else f"{req.seniority} {req.profession_name}",
                    "start_date": "2023-03",
                    "end_date": "Present",
                    "location": comp1["hq"],
                    "responsibilities": (
                        [
                            f"รับผิดชอบโครงการหลักในงาน{p_th} ประสานงานข้ามสายงานเพื่อส่งมอบผลลัพธ์ตามเป้าหมาย KPI ขององค์กร",
                            f"ปรับปรุงกระบวนการทำงานโดยใช้ {skills[0] if skills else 'SQL'} ช่วยลดระยะเวลาดำเนินงานลง {random.randint(22, 45)}%",
                            "ให้คำปรึกษาแก่สมาชิกในทีมและกำหนดมาตรฐานการตรวจสอบคุณภาพตามหลักธรรมาภิบาล",
                        ]
                        if is_th
                        else [
                            f"Spearheaded core {req.profession_name} initiatives, delivering high-impact deliverables across cross-functional teams.",
                            f"Architected process improvements leveraging {skills[0] if skills else 'analytical frameworks'}, reducing cycle time by {random.randint(22, 45)}%.",
                            "Mentored junior associates and established rigorous quality assurance benchmarks aligned with industry governance.",
                        ]
                    ),
                },
                {
                    "company_or_organization": comp2["name"],
                    "organization_type": comp2["type"],
                    "role_title": f"ผู้ช่วย{p_th}" if is_th else f"Associate {req.profession_name}",
                    "start_date": "2020-07",
                    "end_date": "2023-02",
                    "location": comp2["hq"],
                    "responsibilities": (
                        [
                            f"ปฏิบัติงานด้าน{p_th}ตามมาตรฐานวิชาชีพและข้อกำหนด SLA อย่างเคร่งครัด",
                            "วิเคราะห์ตัวชี้วัด KPI และจัดทำรายงานสรุปเชิงกลยุทธ์เพื่อประกอบการตัดสินใจของผู้บริหาร",
                        ]
                        if is_th
                        else [
                            f"Executed day-to-day domain responsibilities in {req.profession_name} adhering to strict operational standards.",
                            "Analyzed key performance indicators and co-authored executive strategic presentations for senior stakeholders.",
                        ]
                    ),
                },
            ]

        # Pick Certifications & Awards
        matched_ind = "tech"
        for k in CERTIFICATIONS_BY_INDUSTRY.keys():
            if k in ind_key:
                matched_ind = k
                break

        certs_pool = CERTIFICATIONS_BY_INDUSTRY.get(
            matched_ind, CERTIFICATIONS_BY_INDUSTRY["tech"]
        )
        awards_pool = AWARDS_BY_INDUSTRY.get(
            matched_ind, AWARDS_BY_INDUSTRY["tech"]
        )

        chosen_certs = random.sample(certs_pool, min(2, len(certs_pool)))
        chosen_awards = random.sample(awards_pool, min(2, len(awards_pool)))
        languages = get_language_proficiencies(
            language_mode=req.language, origin=identity.cultural_background
        )

        # Age range & nationality
        nationality = (
            "Thai" if "Thai" in identity.cultural_background else identity.cultural_background
        )
        sen_lower = req.seniority.lower()
        if no_exp or any(k in sen_lower for k in ["high school", "student", "undergraduate", "fresh"]):
            age_range = "20-23"
        elif any(k in sen_lower for k in ["junior", "entry", "intern"]):
            age_range = "22-26"
        elif any(k in sen_lower for k in ["phd", "master", "research assistant", "graduate"]):
            age_range = "24-30"
        elif any(k in sen_lower for k in ["mid", "specialist"]):
            age_range = "26-33"
        elif any(k in sen_lower for k in ["senior", "lead", "researcher", "principal"]):
            age_range = "32-42"
        elif any(k in sen_lower for k in ["manager", "director", "executive"]):
            age_range = "38-54"
        else:
            age_range = "25-35"

        # Context-specific Intent and Career Objectives
        cat_lower = req.interview_category.lower()
        if is_th:
            if "scholarship" in cat_lower or "fellowship" in cat_lower:
                career_objectives = (
                    f"มุ่งมั่นขอรับทุนการศึกษาเพื่อต่อยอดงานวิจัยเชิงลึกด้าน{p_th} "
                    f"สร้างความร่วมมือทางวิชาการและพัฒนานวัตกรรมที่แก้ไขปัญหาสำคัญของประเทศอย่างยั่งยืน"
                )
                context_intent = f"ผู้สมัครขอรับทุนการศึกษาเพื่อทำวิจัยเฉพาะทาง ณ {education[0]['institution']}"
            elif "admission" in cat_lower or "exchange" in cat_lower:
                career_objectives = (
                    f"มุ่งพัฒนาองค์ความรู้ทั้งภาคทฤษฎีและปฏิบัติในสาขา{p_th} "
                    f"เพื่อนำหลักสูตรระดับบัณฑิตศึกษามาประยุกต์ใช้ยกระดับมาตรฐานวิชาชีพในอนาคต"
                )
                context_intent = f"ผู้สมัครสอบคัดเลือกเข้าศึกษาต่อระดับอุดมศึกษาในสาขา{p_th}"
            elif "defense" in cat_lower:
                career_objectives = (
                    f"มุ่งนำเสนอและสอบป้องกันผลการศึกษาเชิงประจักษ์ด้าน{p_th} "
                    f"เพื่อตีพิมพ์ในวารสารวิชาการและถ่ายทอดผลวิจัยสู่การใช้งานจริง"
                )
                context_intent = "ผู้สมัครเตรียมสอบป้องกันวิทยานิพนธ์ต่อคณะกรรมการสอบระดับมหาวิทยาลัย"
            else:
                career_objectives = (
                    f"มุ่งนำความเชี่ยวชาญในตำแหน่ง{p_th} ({sen_th}) มาขับเคลื่อนคุณภาพงาน "
                    f"ยกระดับประสิทธิภาพระบบ และสร้างคุณค่าทางธุรกิจในกลุ่ม{ind_th}"
                )
                context_intent = f"ผู้สมัครเข้ารับการสัมภาษณ์ในตำแหน่ง{p_th} ({sen_th})"

            if no_exp:
                summary = (
                    f"ผู้สมัครที่มีความมุ่งมั่นและเตรียมความพร้อมสำหรับ{cat_th}ในสายงาน{p_th} "
                    f"มีพื้นฐานวิชาการจาก {education[0]['institution']} (GPA {education[0]['gpa']}) "
                    f"เชี่ยวชาญทักษะ {', '.join(skills[:3])} และยึดมั่นในมาตรฐานจริยธรรมวิชาชีพ"
                )
            else:
                summary = (
                    f"{p_th} ({sen_th}) ที่มีประสบการณ์ทำงาน {exp_years} ปี ในกลุ่ม{ind_th} "
                    f"มีความเชี่ยวชาญด้าน {', '.join(skills[:3])} สามารถส่งมอบผลลัพธ์ตามเป้าหมาย KPI และยกระดับประสิทธิภาพของทีมได้อย่างเป็นรูปธรรม"
                )
            headline_text = f"{p_th} ({sen_th}) | {cat_th}"
        else:
            if "scholarship" in cat_lower or "fellowship" in cat_lower:
                career_objectives = (
                    f"Dedicated to securing funded fellowship opportunities to advance research in {req.profession_name}, "
                    f"fostering cross-border academic collaboration and solving critical societal challenges."
                )
                context_intent = (
                    f"Application for competitive scholarship award supporting specialized research at {education[0]['institution']}."
                )
            elif "admission" in cat_lower or "exchange" in cat_lower:
                career_objectives = (
                    f"Aspiring to master core theoretical paradigms and practical methodologies in {req.profession_name}, "
                    f"leveraging comprehensive academic curriculum for future doctoral and professional impact."
                )
                context_intent = (
                    f"Prospective candidate applying for university degree matriculation in {req.profession_name} studies."
                )
            elif "defense" in cat_lower:
                career_objectives = (
                    f"Committed to defending rigorous empirical contributions in {req.profession_name}, "
                    f"publishing in high-impact peer-reviewed journals, and translating academic findings into practice."
                )
                context_intent = (
                    f"Candidate preparing for academic thesis / dissertation defense before university examination committee."
                )
            else:
                career_objectives = (
                    f"Seeking to contribute senior domain expertise as {req.seniority} {req.profession_name}, "
                    f"driving technical innovation, business alignment, and team excellence within {req.industry_key}."
                )
                context_intent = (
                    f"Professional interview candidate seeking {req.seniority} placement in {req.profession_name}."
                )

            if no_exp:
                summary = (
                    f"High-achieving, proactive candidate preparing for {req.interview_category.replace('_', ' ')} in {req.profession_name}. "
                    f"Distinguished by solid academic grounding from {education[0]['institution']} (GPA {education[0]['gpa']}), "
                    f"practical mastery of {', '.join(skills[:3])}, and a dedicated commitment to ethical excellence."
                )
            else:
                summary = (
                    f"Accomplished {req.seniority} {req.profession_name} with {exp_years} years of demonstrated experience in {req.industry_key}. "
                    f"Track record in leveraging {', '.join(skills[:3])} to deliver scalable outcomes, organizational efficiency, "
                    f"and strategic capability elevation."
                )
            headline_text = f"{req.seniority} {req.profession_name} | {req.interview_category.replace('_', ' ').title()}"

        profile = ProfessionalProfileData(
            full_name=identity.full_name,
            headline=headline_text,
            professional_summary=summary,
            career_objectives=career_objectives,
            nationality=nationality,
            age_range=age_range,
            context_intent_statement=context_intent,
            contact_info={
                "email": f"{clean_slug}@example.com",
                "phone": (
                    f"+66 {random.randint(80, 89)} {random.randint(100, 999)} {random.randint(1000, 9999)}"
                    if "Thai" in identity.cultural_background
                    else f"+1 {random.randint(200, 900)} {random.randint(100, 999)} {random.randint(1000, 9999)}"
                ),
                "location": get_random_location(
                    prefer_thailand=("Thai" in identity.cultural_background)
                ),
                "linkedin": f"https://linkedin.com/in/{clean_slug}",
            },
            skills=skills,
            experience_years=exp_years,
            education=education,
            work_experience=work_experience,
            certifications=chosen_certs,
            languages=languages,
            awards=chosen_awards,
            publications_or_research=(
                [
                    f"Advances and Future Horizons in {req.profession_name} Systems (2024)",
                    f"Empirical Evaluation of Quality Benchmarks in {req.industry_key.title()} (2023)",
                ]
                if (
                    not no_exp
                    or "academic" in req.interview_category
                    or "research" in req.interview_category
                )
                else []
            ),
            volunteer_or_extracurricular=[
                "Professional Mentorship Program - Emerging Leaders Initiative",
                "Annual Industry Forum & Sustainability Workshop Volunteer",
            ],
            profession_specific_fields=prof_fields,
            metadata=meta,
        )
        return profile.model_dump()

    # ==========================================================================
    # Type 2: Resume / CV Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_resume(cls, req: UniversalGenerateBatchRequest) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        identity = generate_candidate_identity(
            language=req.language,
            include_nickname=True,
        )
        no_exp = cls._is_no_experience(req.seniority)
        clean_slug = identity.clean_email_slug or "candidate"

        is_th = (req.language or "en").lower() == "th"
        p_th = localize_profession_th(req.profession_name)
        ind_th = localize_industry_th(req.industry_key)
        sen_th = localize_seniority_th(req.seniority)
        cat_th = localize_interview_category_th(req.interview_category)

        skills = (
            req.skills
            if req.skills and len(req.skills) > 0
            else (
                [
                    f"เทคนิคขั้นสูงด้าน{p_th}",
                    "การคิดวิเคราะห์เชิงกลยุทธ์",
                    "การบริหารโครงการข้ามสายงาน",
                    "การตัดสินใจด้วยข้อมูล",
                    "การเพิ่มประสิทธิภาพกระบวนการทำงาน",
                ]
                if is_th
                else [
                    f"Advanced {req.profession_name} Techniques",
                    "Strategic Analytical Thinking",
                    "Cross-Functional Project Management",
                    "Data-Driven Decision Making",
                    "Performance Optimization",
                ]
            )
        )

        ind_key = req.industry_key.lower()
        matched_ind = "tech"
        for k in CERTIFICATIONS_BY_INDUSTRY.keys():
            if k in ind_key:
                matched_ind = k
                break

        edu_data = get_institution_education(
            industry_key=req.industry_key,
            seniority=req.seniority,
            language=req.language,
        )
        education_history = [
            {
                "institution": (
                    edu_data["institution"]
                    if req.language != "th"
                    else (edu_data.get("institution_th") or edu_data["institution"])
                ),
                "degree": edu_data["degree"],
                "honors": edu_data.get("honors") or "Honor Graduate (GPA 3.82)",
                "period": (
                    "2020 - 2024"
                    if no_exp
                    else f"{edu_data['graduation_year'] - 4} - {edu_data['graduation_year']}"
                ),
                "relevant_coursework": [
                    f"Advanced {req.profession_name} Systems",
                    "Applied Quantitative Analysis",
                    "Professional Ethics & Corporate Governance",
                    "Strategic Innovation & Capstone Practicum",
                ],
            }
        ]

        work_history = None
        if not no_exp:
            comp1 = get_random_company(req.industry_key)
            comp2 = get_random_company(req.industry_key)
            work_history = [
                {
                    "organization": comp1["name"],
                    "position": f"{p_th} ({sen_th})" if is_th else f"{req.seniority} {req.profession_name}",
                    "period": "2022 - Present",
                    "location": comp1["hq"],
                    "bullet_points": (
                        [
                            f"บริหารจัดการการส่งมอบงานในกลุ่ม{ind_th} ดูแลความเชื่อมโยงของระบบและทีมงานหลายส่วนอย่างมีประสิทธิภาพ",
                            f"ลดระยะเวลาดำเนินการลง {random.randint(25, 45)}% ด้วยการประยุกต์ใช้ {skills[0]} อย่างเป็นระบบ",
                            "กำกับดูแลคุณภาพงานของทีมและจัดทำแผนงานเชิงกลยุทธ์เสนอต่อผู้บริหาร",
                            "บังคับใช้เกณฑ์ตรวจสอบความปลอดภัยและ PDPA ลดข้อผิดพลาดในระบบใช้งานจริงเป็นศูนย์",
                        ]
                        if is_th
                        else [
                            f"Orchestrated cross-functional operational deliverables across {req.industry_key} workflows, managing multi-tier dependencies.",
                            f"Reduced deliverable turnaround time by {random.randint(25, 45)}% through disciplined application of {skills[0]}.",
                            "Supervised team members and authored strategic roadmap documentation for executive stakeholders.",
                            "Enforced compliance, security, and quality gates, eliminating defect leakage to production.",
                        ]
                    ),
                },
                {
                    "organization": comp2["name"],
                    "position": f"ผู้ช่วย{p_th}" if is_th else f"Associate {req.profession_name}",
                    "period": "2019 - 2022",
                    "location": comp2["hq"],
                    "bullet_points": (
                        [
                            f"สนับสนุนการดำเนินงานหลักด้าน{p_th} และปรับปรุงกระบวนการจัดทำรายงานฐานข้อมูล SQL",
                            "ประสานงานระหว่างแผนกเพื่อรักษามาตรฐานการให้บริการตามเกณฑ์ SLA ที่กำหนด",
                        ]
                        if is_th
                        else [
                            f"Supported core operational delivery in {req.profession_name}, optimizing database and reporting procedures.",
                            "Collaborated with cross-departmental partners to ensure adherence to SLA benchmarks.",
                        ]
                    ),
                },
            ]

        # Multi-dimensional Project Showcase
        project = get_realistic_project(
            profession_name=req.profession_name,
            industry_key=req.industry_key,
            skills=skills,
            language=req.language,
        )

        skills_breakdown = {
            "Core Profession Competencies": skills[:4],
            "Tools & Methodologies": [
                "Agile / Scrum Methodologies",
                "Advanced Data Analytics & SQL",
                "Enterprise Resource Platforms",
                "Collaborative Governance Systems",
            ],
            "Soft & Executive Leadership": [
                "Principled Stakeholder Negotiation",
                "Conflict Resolution Under Pressure",
                "High-Clarity Executive Presentations",
                "Psychological Safety & Coaching",
            ],
            "Languages & Fluency": get_language_proficiencies(
                language_mode=req.language, origin=identity.cultural_background
            ),
        }

        certs_pool = CERTIFICATIONS_BY_INDUSTRY.get(
            matched_ind, CERTIFICATIONS_BY_INDUSTRY["tech"]
        )
        awards_pool = AWARDS_BY_INDUSTRY.get(
            matched_ind, AWARDS_BY_INDUSTRY["tech"]
        )

        resume = ResumeCVData(
            profile_summary=(
                (
                    f"ผู้สมัครตำแหน่ง{p_th} ({sen_th}) ที่มุ่งเน้นผลลัพธ์และคุณภาพตามมาตรฐานวิชาชีพสำหรับ{cat_th} "
                    f"สำเร็จการศึกษาจาก {education_history[0]['institution']} มีความเชี่ยวชาญด้าน {', '.join(skills[:3])} "
                    f"พร้อมทักษะการวิเคราะห์และแก้ไขปัญหาเชิงระบบอย่างเป็นรูปธรรม"
                )
                if is_th
                else (
                    f"Results-oriented {req.profession_name} candidate with deep commitment to excellence in {req.interview_category.replace('_', ' ')}. "
                    f"Equipped with comprehensive academic foundation from {education_history[0]['institution']}, "
                    f"proven proficiency across {', '.join(skills[:3])}, and exceptional problem-solving capacity."
                )
            ),
            personal_info={
                "candidate_name": identity.full_name,
                "email": f"{clean_slug}@example.com",
                "city": get_random_location(
                    prefer_thailand=("Thai" in identity.cultural_background)
                ),
                "cultural_background": identity.cultural_background,
            },
            education_history=education_history,
            skills_breakdown=skills_breakdown,
            work_history=work_history,
            projects_or_initiatives=[project],
            certifications_and_licenses=random.sample(
                certs_pool, min(2, len(certs_pool))
            ),
            publications_and_patents=(
                [
                    f"Methodological Blueprint: High-Performance Innovations in {req.profession_name} (2024)"
                ]
                if (
                    "academic" in req.interview_category
                    or "research" in req.interview_category
                    or not no_exp
                )
                else []
            ),
            honors_awards=random.sample(awards_pool, min(2, len(awards_pool))),
            profession_specific_highlights={
                "target_focus": req.profession_name,
                "domain_industry": req.industry_key,
                "interview_stream": req.interview_category,
                "identity_origin": identity.cultural_background,
            },
            metadata=meta,
        )
        return resume.model_dump()

    # ==========================================================================
    # Type 3: Interview Question Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_interview_question(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        q_data = get_dynamic_question(
            category=req.interview_category,
            profession_name=req.profession_name,
            industry_key=req.industry_key,
            seniority=req.seniority,
            language=req.language,
        )

        q_obj = InterviewQuestionData(
            question=q_data["question"],
            question_th=q_data["question_th"],
            category=q_data["category"],
            difficulty=q_data["difficulty"],
            intent_and_objective=q_data["intent_and_objective"],
            competencies_evaluated=q_data["competencies_evaluated"],
            key_points_to_look_for=q_data["key_points_to_look_for"],
            red_flags=q_data["red_flags"],
            sample_follow_ups=q_data["sample_follow_ups"],
            metadata=meta,
        )
        return q_obj.model_dump()

    # ==========================================================================
    # Type 4: Interview Answer Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_interview_answer(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        qualities = [
            "Excellent",
            "Good",
            "Average",
            "Poor",
            "Incomplete",
            "Irrelevant",
        ]
        chosen_quality = (
            req.custom_parameters.get("answer_quality")
            if req.custom_parameters and "answer_quality" in req.custom_parameters
            else random.choice(qualities)
        )

        is_th = req.language == "th"
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        sen_th = localize_seniority_th(req.seniority)
        question_text = (
            f"คุณมีแนวทางรับมือกับความท้าทายสำคัญ ข้อจำกัดที่คลุมเครือ และการตัดสินใจเชิงกลยุทธ์ในบทบาท {p_th} อย่างไร?"
            if is_th
            else f"How do you approach critical challenges, ambiguous constraints, and strategic decision-making in your role as a {p}?"
        )

        answers_map = {
            "Excellent": {
                "text": (
                    f"In my recent high-impact project as a {p} in {ind}, our team was hit by a sudden 40% change in operational constraints "
                    f"two weeks prior to milestone sign-off. Applying the STAR framework: Situation: We were facing an immediate delivery roadblock "
                    f"with critical stakeholder commitments at risk. Task: I took full ownership of scoping the non-negotiables, identifying architectural "
                    f"risks, and resetting delivery priorities. Action: I convened a rapid stakeholder alignment workshop, implemented data-backed triage "
                    f"models, and redistributed specialized tasks according to team strengths while upholding strict safety/compliance standards. "
                    f"Result: We delivered the core release 3 days ahead of revised schedule with zero defect leakage, trimmed cloud/operational cost by 22%, "
                    f"and raised client trust ratings by 30%."
                ),
                "text_th": (
                    f"ในโครงการล่าสุดของผมในตำแหน่ง{p_th} ด้าน{ind_th} ทีมของเราเผชิญกับการปรับเปลี่ยนข้อจำกัดการดำเนินงานอย่างกะทันหันถึง 40% "
                    f"ก่อนกำหนดส่งมอบ 2 สัปดาห์ โดยใช้กรอบ STAR: สถานการณ์คือทีมเสี่ยงต่อการส่งมอบไม่ทันและกระทบคำมั่นสัญญากับผู้มีส่วนได้ส่วนเสีย "
                    f"ภารกิจคือผมรับผิดชอบวิเคราะห์ขอบเขตหลัก ประเมินความเสี่ยงเชิงระบบ และจัดลำดับความสำคัญใหม่ การปฏิบัติคือจัดประชุมประสานความเข้าใจ "
                    f"ใช้ข้อมูลเชิงประจักษ์คัดกรองงานสำคัญ และกระจายภารกิจตามความถนัดของทีมภายใต้มาตรฐานคุณภาพอย่างเคร่งครัด "
                    f"ผลลัพธ์คือส่งมอบงานก่อนกำหนดใหม่ 3 วันโดยไม่มีข้อบกพร่องหลุดรอด ลดต้นทุนการดำเนินงานลง 22% และเพิ่มความเชื่อมั่นของลูกค้าขึ้น 30%"
                ),
                "strengths": [
                    "Flawless STAR structural discipline",
                    "Quantifiable business metrics (40%, 22%, 30%)",
                    "Empathetic stakeholder alignment",
                    "Proactive accountability under pressure",
                ],
                "strengths_th": [
                    "จัดโครงสร้างคำตอบตามหลัก STAR ได้ครบถ้วนและชัดเจน",
                    "ระบุตัวชี้วัดเชิงปริมาณที่เป็นรูปธรรม (40%, 22%, 30%)",
                    "ประสานความเข้าใจกับผู้มีส่วนได้ส่วนเสียอย่างสร้างสรรค์",
                    "แสดงความรับผิดชอบเชิงรุกภายใต้แรงกดดัน",
                ],
                "weaknesses": [
                    "Exemplary answer; candidate could briefly mention retrospective lessons learned"
                ],
                "weaknesses_th": [
                    "คำตอบมีความสมบูรณ์สูง อาจเสริมบทเรียนที่ได้จากการทบทวนหลังจบโครงการสั้นๆ"
                ],
                "sentiment": "Strongly Impressed - Top Tier Candidate (Immediate Pass)",
                "sentiment_th": "ประทับใจมาก - ผู้สมัครระดับแนวหน้า (ผ่านเกณฑ์ทันที)",
            },
            "Good": {
                "text": (
                    f"When faced with ambiguous challenges in {p} workflows, I always consult our established standard operating procedures "
                    f"and gather quantitative data before committing to action. For example, during a system transition last quarter in {ind}, "
                    f"I analyzed historical operational data, presented 3 viable options to my department head, and coordinated cross-functional "
                    f"teams to roll out the chosen route smoothly with minimal disruption."
                ),
                "text_th": (
                    f"เมื่อต้องตัดสินใจในสถานการณ์ที่คลุมเครือของงาน{p_th} ผมจะยึดแนวปฏิบัติมาตรฐานและรวบรวมข้อมูลเชิงปริมาณก่อนเสมอ เช่น "
                    f"เมื่อไตรมาสก่อนระหว่างการปรับเปลี่ยนระบบในสายงาน{ind_th} ผมวิเคราะห์ข้อมูลย้อนหลัง นำเสนอทางเลือกที่เป็นไปได้ 3 แนวทางให้หัวหน้างาน "
                    f"และประสานงานข้ามทีมจนนำแนวทางที่เลือกไปใช้งานได้อย่างราบรื่นโดยแทบไม่กระทบงานประจำวัน"
                ),
                "strengths": [
                    "Structured logical decomposition",
                    "Data-driven mindset",
                    "Reliable cross-functional teamwork",
                ],
                "strengths_th": [
                    "แยกแยะปัญหาอย่างมีตรรกะและเป็นลำดับขั้น",
                    "ใช้ข้อมูลประกอบการตัดสินใจ",
                    "ทำงานร่วมกับทีมข้ามสายงานได้อย่างน่าเชื่อถือ",
                ],
                "weaknesses": [
                    "Could incorporate more concrete quantifiable impact metrics and personal leadership initiative"
                ],
                "weaknesses_th": [
                    "ควรเพิ่มตัวชี้วัดผลลัพธ์เชิงปริมาณและบทบาทการริเริ่มของตนเองให้ชัดเจนขึ้น"
                ],
                "sentiment": "Positive - Meets All Core Professional Expectations",
                "sentiment_th": "เชิงบวก - ผ่านเกณฑ์ความคาดหวังหลักของตำแหน่งงานครบถ้วน",
            },
            "Average": {
                "text": (
                    f"Normally when a challenge arises in {p}, I just do my best to solve it by putting in extra hours and discussing with colleagues. "
                    f"In {ind}, most issues can be sorted out if everyone communicates better and stays patient."
                ),
                "text_th": (
                    f"โดยปกติเวลาเจอปัญหาในงาน{p_th} ผมจะพยายามทำให้ดีที่สุดโดยทำงานล่วงเวลาและปรึกษาเพื่อนร่วมงานครับ "
                    f"ในสายงาน{ind_th} ปัญหาส่วนใหญ่แก้ไขได้ถ้าทุกคนสื่อสารกันมากขึ้นและมีความอดทนครับ"
                ),
                "strengths": [
                    "Willingness to work hard",
                    "Pleasant collaborative disposition",
                ],
                "strengths_th": [
                    "มีความตั้งใจและทุ่มเทในการทำงาน",
                    "มีทัศนคติที่ดีในการทำงานร่วมกับผู้อื่น",
                ],
                "weaknesses": [
                    "Lacks structured methodology (STAR)",
                    "No concrete empirical examples or metrics",
                    "Passive phrasing and generic cliches",
                ],
                "weaknesses_th": [
                    "ขาดการจัดลำดับโครงสร้างคำตอบตามหลัก STAR",
                    "ไม่มีตัวอย่างเหตุการณ์จริงหรือตัวชี้วัดเชิงประจักษ์",
                    "ใช้ถ้อยคำกว้างเกินไปและมีลักษณะตั้งรับ",
                ],
                "sentiment": "Borderline - Requires Deep Follow-up Probing",
                "sentiment_th": "ก้ำกึ่ง - ต้องซักถามเชิงลึกเพิ่มเติม",
            },
            "Poor": {
                "text": (
                    f"Honestly, challenges only occur in {p} because executive management doesn't provide clear roadmaps or sufficient budget. "
                    f"When deadlines are missed in {ind}, there really isn't much anyone on the ground can do except wait for leadership to fix it."
                ),
                "text_th": (
                    f"ตามตรงแล้วปัญหาในงาน{p_th} เกิดขึ้นเพราะฝ่ายบริหารไม่กำหนดทิศทางให้ชัดเจนและให้งบประมาณไม่เพียงพอครับ "
                    f"เมื่อส่งงานไม่ทันในสายงาน{ind_th} ผู้ปฏิบัติงานหน้างานก็ทำอะไรไม่ได้นอกจากรอให้ผู้บริหารลงมาแก้ไขเองครับ"
                ),
                "strengths": ["None identified"],
                "strengths_th": ["ไม่พบจุดแข็งที่ชัดเจนในการตอบคำถามนี้"],
                "weaknesses": [
                    "Deflects personal accountability entirely",
                    "Blames organizational leadership",
                    "Defeatist and cynical disposition",
                    "Substantial cultural and professional mismatch",
                ],
                "weaknesses_th": [
                    "ปัดความรับผิดชอบส่วนบุคคลออกไปทั้งหมด",
                    "กล่าวโทษฝ่ายบริหารโดยไม่เสนอแนวทางแก้ไข",
                    "มีทัศนคติเชิงลบและยอมจำนนต่อปัญหา",
                    "ไม่สอดคล้องกับวัฒนธรรมองค์กรและมาตรฐานวิชาชีพ",
                ],
                "sentiment": "Negative - Serious Professional Red Flag (Reject)",
                "sentiment_th": "เชิงลบ - พบสัญญาณเตือนด้านทัศนคติวิชาชีพอย่างรุนแรง (ไม่ผ่าน)",
            },
            "Incomplete": {
                "text": (
                    f"At my previous position, we faced a major operational crisis where our {p} deliverables were halted because an external vendor "
                    f"experienced an unexpected service failure. I immediately logged into the monitoring telemetry dashboard and notified my supervisor..."
                ),
                "text_th": (
                    f"ในที่ทำงานเดิม เราเคยเผชิญภาวะวิกฤตที่การส่งมอบงานด้าน{p_th} ต้องหยุดชะงักเนื่องจากระบบของผู้ให้บริการภายนอกล่มกะทันหัน "
                    f"ผมรีบเข้าไปตรวจสอบแดชบอร์ดติดตามสถานะระบบและแจ้งหัวหน้างานทันที..."
                ),
                "strengths": ["Appropriate situational setup"],
                "strengths_th": ["ปูพื้นหลังของสถานการณ์เริ่มต้นได้เหมาะสม"],
                "weaknesses": [
                    "Incomplete answer; candidate trailed off without stating actions taken or measurable results",
                    "Failed to demonstrate STAR resolution",
                ],
                "weaknesses_th": [
                    "คำตอบไม่สมบูรณ์ ผู้สมัครหยุดเล่าก่อนอธิบายการลงมือแก้ไขและผลลัพธ์ที่วัดผลได้",
                    "ไม่สามารถสรุปผลตามกรอบ STAR ได้ครบถ้วน",
                ],
                "sentiment": "Inconclusive - Candidate failed to conclude narrative",
                "sentiment_th": "สรุปผลไม่ได้ - ผู้สมัครเล่าเหตุการณ์ไม่จบครบกระบวนการ",
            },
            "Irrelevant": {
                "text": (
                    f"That reminds me of when I was studying in high school and won a chess tournament. Playing chess really teaches you "
                    f"how to think multiple moves ahead and stay calm under pressure."
                ),
                "text_th": (
                    f"เรื่องนี้ทำให้นึกถึงสมัยเรียนมัธยมที่ผมชนะการแข่งขันหมากรุกครับ การเล่นหมากรุกสอนให้วางแผนล่วงหน้าหลายก้าว "
                    f"และรักษาความเยือกเย็นภายใต้ความกดดันได้ดีครับ"
                ),
                "strengths": ["Demonstrates hobby enthusiasm"],
                "strengths_th": ["แสดงความกระตือรือร้นในงานอดิเรกส่วนตัว"],
                "weaknesses": [
                    "Completely unrelated to the professional prompt",
                    f"Failed to address {p} or {ind} situational realities",
                ],
                "weaknesses_th": [
                    "เนื้อหาไม่เกี่ยวข้องกับคำถามเชิงวิชาชีพที่ถาม",
                    f"ไม่เชื่อมโยงกับบริบทการทำงานจริงของ{p_th} หรือสายงาน{ind_th}",
                ],
                "sentiment": "Rejection - Inability to comprehend or respond to core question",
                "sentiment_th": "ไม่ผ่าน - ไม่สามารถตีความหรือตอบประเด็นหลักของคำถามได้",
            },
        }

        chosen_data = answers_map.get(chosen_quality, answers_map["Good"])

        ans = InterviewAnswerData(
            question=question_text,
            candidate_level=sen_th if is_th else req.seniority,
            answer_quality=chosen_quality,
            answer_text=chosen_data["text_th"] if is_th else chosen_data["text"],
            answer_text_th=chosen_data["text_th"],
            structure_framework_used=(
                "STAR"
                if chosen_quality in ["Excellent", "Good"]
                else ("ไม่ระบุโครงสร้าง" if is_th else "Unstructured")
            ),
            key_strengths=(
                chosen_data["strengths_th"] if is_th else chosen_data["strengths"]
            ),
            weaknesses_or_gaps=(
                chosen_data["weaknesses_th"] if is_th else chosen_data["weaknesses"]
            ),
            interviewer_sentiment=(
                chosen_data["sentiment_th"] if is_th else chosen_data["sentiment"]
            ),
            metadata=meta,
        )
        return ans.model_dump()

    # ==========================================================================
    # Type 5: Rubric Evaluation Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_rubric_evaluation(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        is_th = req.language == "th"
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        sen_th = localize_seniority_th(req.seniority)
        cat_th = localize_interview_category_th(req.interview_category)

        if is_th:
            dimensions = [
                {
                    "dimension": "ความเชี่ยวชาญเฉพาะทางและสมรรถนะเชิงเทคนิค",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.0, 24.8), 1),
                    "rationale": f"แสดงความเข้าใจอย่างถ่องแท้ในหลักปฏิบัติ มาตรฐานวิชาชีพ{p_th} และบริบทงานจริงในอุตสาหกรรม{ind_th}",
                    "evidence_quote": f"ประยุกต์ใช้คำศัพท์เทคนิคได้อย่างถูกต้องและแยกแยะสาเหตุรากฐานของปัญหาในงาน{p_th} ได้ชัดเจน",
                },
                {
                    "dimension": "การแก้ปัญหาและความละเอียดรอบคอบเชิงวิเคราะห์",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(18.0, 24.2), 1),
                    "rationale": "วิเคราะห์หาสาเหตุรากฐานอย่างเป็นระบบแทนการแก้ปัญหาเฉพาะหน้า พร้อมอ้างอิงตัวชี้วัดเชิงปริมาณประกอบการตัดสินใจ",
                    "evidence_quote": "จำแนกโครงสร้างปัญหา ประเมินความเสี่ยงเชิงประจักษ์ และเปรียบเทียบข้อดีข้อเสียของแต่ละทางเลือกอย่างเป็นเหตุเป็นผล",
                },
                {
                    "dimension": "ความชัดเจนในการสื่อสารและวินัยเชิงโครงสร้าง",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.5, 25.0), 1),
                    "rationale": "เรียบเรียงคำตอบตามโครงสร้าง STAR ได้อย่างมีวินัย สื่อสารประเด็นซับซ้อนให้เข้าใจง่ายและกระชับ",
                    "evidence_quote": "เริ่มต้นด้วยบทสรุปผู้บริหาร ตามด้วยลำดับเหตุการณ์และผลลัพธ์ที่เป็นรูปธรรม",
                },
                {
                    "dimension": "จริยธรรมวิชาชีพ ค่านิยม และการทำงานร่วมกัน",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.0, 24.5), 1),
                    "rationale": "ยึดมั่นในความโปร่งใส จริยธรรมวิชาชีพ และรับฟังความคิดเห็นของทีมข้ามสายงานอย่างสร้างสรรค์",
                    "evidence_quote": "ให้เครดิตความสำเร็จร่วมกันของทีมและรักษามาตรฐานการกำกับดูแลตามข้อบังคับอย่างเคร่งครัด",
                },
            ]
        else:
            dimensions = [
                {
                    "dimension": "Domain Expertise & Technical Competence",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.0, 24.8), 1),
                    "rationale": f"Exhibited thorough grounding in contemporary {p} protocols, frameworks, and real-world {ind} standards.",
                    "evidence_quote": f"Seamlessly integrated accurate domain terminology and demonstrated root cause problem decomposition for {p}.",
                },
                {
                    "dimension": "Problem Solving & Analytical Rigor",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(18.0, 24.2), 1),
                    "rationale": "Applied systematic root cause analysis rather than superficial symptom treatment; leveraged quantifiable metrics.",
                    "evidence_quote": "Structured problem breakdown with empirical risk quantification and clear trade-off analysis.",
                },
                {
                    "dimension": "Communication Clarity & Structural Discipline",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.5, 25.0), 1),
                    "rationale": "High structural discipline adhering to the STAR model; articulated complex nuances succinctly.",
                    "evidence_quote": "Opened with concise executive summary followed by chronological evidence and concrete outcomes.",
                },
                {
                    "dimension": "Values, Professional Ethics & Collaboration",
                    "max_score": 25.0,
                    "awarded_score": round(random.uniform(19.0, 24.5), 1),
                    "rationale": "Strong ethical fortitude, commitment to institutional integrity, and constructive empathy across cross-functional teams.",
                    "evidence_quote": "Acknowledged collective team contributions and upheld regulatory compliance boundaries without hesitation.",
                },
            ]

        total = sum(d["awarded_score"] for d in dimensions)
        max_possible = 100.0
        pct = round((total / max_possible) * 100.0, 1)

        if pct >= 86.0:
            verdict = "ผ่านเกณฑ์ดีเยี่ยม" if is_th else "Strong Pass"
            recommendation = (
                f"แนะนำอย่างยิ่งให้รับเข้าทำงานทันทีในตำแหน่ง{p_th} ({sen_th})"
                if is_th
                else f"Highly Recommended for immediate admission / hiring in {req.seniority} {p} role."
            )
        elif pct >= 72.0:
            verdict = "ผ่านเกณฑ์" if is_th else "Pass"
            recommendation = (
                f"แนะนำให้ผ่านเกณฑ์ มาตรฐานสมรรถนะสอดคล้องกับตำแหน่ง{p_th} ({sen_th}) ในอุตสาหกรรม{ind_th}"
                if is_th
                else f"Recommended; fully meets standard threshold for {req.seniority} {p} in {ind}."
            )
        elif pct >= 58.0:
            verdict = "ก้ำกึ่ง" if is_th else "Borderline"
            recommendation = (
                "ผ่านแบบมีเงื่อนไข ควรประเมินรอบที่สองหรือทดสอบเชิงเทคนิคเฉพาะทางเพิ่มเติม"
                if is_th
                else "Conditional pass pending secondary evaluation or targeted technical assessment."
            )
        else:
            verdict = "ไม่ผ่านเกณฑ์" if is_th else "Fail"
            recommendation = (
                "ยังไม่แนะนำในขณะนี้ เนื่องจากยังพบช่องว่างด้านสมรรถนะหลักหรือความพร้อมในการปฏิบัติงาน"
                if is_th
                else "Not recommended at this time; substantial capability or cultural gaps observed."
            )

        rubric = RubricEvaluationData(
            question_context=(
                f"การประเมินสมรรถนะเชิงลึกสำหรับตำแหน่ง{p_th} ({sen_th}) ในบริบท{cat_th}"
                if is_th
                else f"Comprehensive evaluation for {req.seniority} {p} in {req.interview_category.replace('_', ' ')} context."
            ),
            candidate_response_sample=(
                "ผู้สมัครถ่ายทอดประสบการณ์แก้ปัญหาจากสถานการณ์จริงตามลำดับขั้น STAR พร้อมระบุตัวชี้วัดผลลัพธ์เชิงปริมาณอย่างชัดเจน"
                if is_th
                else "Candidate demonstrated comprehensive situational response with clear STAR milestones and quantifiable metrics."
            ),
            evaluation_dimensions=dimensions,
            total_score=total,
            max_possible_score=max_possible,
            percentage=pct,
            overall_verdict=verdict,
            hiring_or_admission_recommendation=recommendation,
            metadata=meta,
        )
        return rubric.model_dump()

    # ==========================================================================
    # Type 6: Feedback & Coaching Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_feedback(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        is_th = req.language == "th"
        identity = generate_candidate_identity(
            language=req.language,
            include_nickname=True,
        )
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        sen_th = localize_seniority_th(req.seniority)
        cat_th = localize_interview_category_th(req.interview_category)
        readiness = round(random.uniform(76.0, 96.0), 1)

        if is_th:
            feedback = FeedbackData(
                candidate_name=identity.full_name,
                interview_context=f"{cat_th} - {p_th} ({sen_th}, {ind_th})",
                overall_summary=(
                    f"{identity.full_name} แสดงความมั่นใจ ความเข้าใจในมาตรฐานวิชาชีพ{p_th} และกรอบความคิดแบบเติบโตได้อย่างน่าชื่นชม "
                    f"สามารถอธิบายประเด็นที่ซับซ้อนได้อย่างเป็นเหตุเป็นผล ชี้แจงการตัดสินใจเชิงเทคนิคได้อย่างรัดกุม และรักษาความสุขุมภายใต้แรงกดดันจำลอง"
                ),
                strengths=[
                    f"จัดลำดับโครงสร้างการอธิบายกระบวนการทำงานด้าน{p_th} ที่ซับซ้อนได้อย่างชัดเจน",
                    "มีบุคลิกภาพความเป็นผู้นำ รับฟังอย่างตั้งใจ และประสานประโยชน์ของผู้มีส่วนได้ส่วนเสียได้ดี",
                    "มีความยืดหยุ่นทางอารมณ์ แก้ปัญหาเชิงรุก และยึดมั่นในจริยธรรมวิชาชีพ",
                ],
                areas_for_improvement=[
                    "ควรเพิ่มตัวเลขผลลัพธ์ที่วัดผลได้ให้ชัดเจนยิ่งขึ้นในตัวอย่างเชิงพฤติกรรม (เช่น ผลกระทบด้านต้นทุน ค่าความหน่วง p99 หรือคะแนน NPS)",
                    "ควรขยายความแผนสำรองเพื่อลดความเสี่ยงก่อนตัดสินใจเลือกแนวทางเชิงเทคนิคเพียงแนวทางเดียว",
                ],
                actionable_coaching_tips=[
                    "ฝึกซ้อมตอบคำถามด้วยกรอบ CAR เพื่อคุมประเด็นให้กระชับภายในเวลาไม่เกิน 2.5 นาที",
                    f"ทบทวนมาตรฐานกำกับดูแลและแนวปฏิบัติล่าสุดในอุตสาหกรรม{ind_th} เพื่อใช้อ้างอิงในการสัมภาษณ์เชิงลึก",
                    "เตรียมคำถามย้อนกลับ 2-3 ข้อที่สะท้อนความเข้าใจต่อทิศทางกลยุทธ์ระยะยาวของทีมผู้สัมภาษณ์",
                ],
                recommended_learning_resources=[
                    f"หลักสูตรยกระดับความเป็นเลิศด้านการปฏิบัติงานสำหรับ{p_th}",
                    "แนวทางการเจรจาต่อรองและบริหารผู้มีส่วนได้ส่วนเสียในสถานการณ์สำคัญ",
                    f"ชุดกรณีศึกษาการเตรียมสอบสัมภาษณ์เชิงลึกสำหรับตำแหน่ง{p_th}",
                ],
                readiness_score=readiness,
                metadata=meta,
            )
        else:
            feedback = FeedbackData(
                candidate_name=identity.full_name,
                interview_context=f"{req.interview_category.replace('_', ' ').title()} - {req.seniority} {p} ({ind.title()})",
                overall_summary=(
                    f"{identity.full_name} showcased commendable confidence, thorough grounding in {p} practices, "
                    f"and an inspiring growth mindset. The candidate expressed complex ideas cogently, defended technical trade-offs with poise, "
                    f"and maintained composure under simulated pressure."
                ),
                strengths=[
                    f"Exceptional structural clarity when explaining complex {p} procedures.",
                    "Strong executive presence, active listening, and empathetic stakeholder alignment.",
                    "Demonstrated emotional resilience, proactive problem-solving, and adherence to professional ethics.",
                ],
                areas_for_improvement=[
                    "Incorporate more precise metric-driven outcomes in behavioral examples (e.g., exact financial impact, p99 latency deltas, customer NPS shifts).",
                    "Elaborate more deeply on risk mitigation contingency plans before committing to a single technical solution.",
                ],
                actionable_coaching_tips=[
                    "Practice using the CAR (Challenge-Action-Result) framework to keep responses focused and under 2.5 minutes.",
                    f"Review the latest regulatory and industry standards in {ind} to cite during technical deep-dive interviews.",
                    "Prepare 2-3 thoughtful reverse-interview questions directed at the panel's long-term strategic vision.",
                ],
                recommended_learning_resources=[
                    f"Advanced Masterclass: Operational Excellence in {p} Practice",
                    "Harvard Business Review: Navigating High-Stakes Stakeholder Negotiation",
                    f"InterviewX Preparation Suite: {p} Edition & Case Studies",
                ],
                readiness_score=readiness,
                metadata=meta,
            )
        return feedback.model_dump()

    # ==========================================================================
    # Type 7: Scenario-based Dilemma Dataset (Multi-Dimensional)
    # ==========================================================================
    @classmethod
    def generate_scenario(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        scenario_data = get_dynamic_scenario(
            profession_name=req.profession_name,
            industry_key=req.industry_key,
            seniority=req.seniority,
            language=req.language,
        )

        scenario = ScenarioBasedData(
            scenario_title=scenario_data["scenario_title"],
            scenario_context=scenario_data["scenario_context"],
            problem_statement=scenario_data["problem_statement"],
            conflicting_constraints=scenario_data["conflicting_constraints"],
            ethical_or_professional_dilemma=scenario_data[
                "ethical_or_professional_dilemma"
            ],
            expected_candidate_actions=scenario_data[
                "expected_candidate_actions"
            ],
            rubric_scoring_guide=scenario_data["rubric_scoring_guide"],
            sample_solutions=scenario_data["sample_solutions"],
            metadata=meta,
        )
        return scenario.model_dump()

    # ==========================================================================
    # Type 8: Academic CV Dataset
    # ==========================================================================
    @classmethod
    def generate_academic_cv(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        is_th = req.language == "th"
        identity = generate_candidate_identity(
            language=req.language,
            include_nickname=False,
        )
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        edu_data = get_institution_education(
            industry_key=req.industry_key,
            seniority="PhD Candidate",
            language=req.language,
        )

        if is_th:
            uni_name_th = edu_data.get("institution_th") or edu_data["institution"]
            academic_cv = AcademicCVData(
                candidate_name=identity.full_name,
                academic_title=f"นักวิจัยอาวุโสและอาจารย์ประจำสาขา{p_th}",
                academic_profile=(
                    f"นักวิชาการและนักวิจัยด้าน{p_th} ที่มีพื้นฐานสหวิทยาการจาก{uni_name_th} "
                    f"เชี่ยวชาญด้านระเบียบวิธีวิจัยเชิงประจักษ์ การวิจัยเชิงปริวรรต และโครงการความร่วมมือทางวิชาการในภูมิภาคเอเชียตะวันออกเฉียงใต้"
                ),
                research_interests=[
                    f"กระบวนทัศน์ร่วมสมัยในงาน{p_th}",
                    "การสร้างแบบจำลองและการวิเคราะห์ข้อมูลเชิงประจักษ์",
                    f"นวัตกรรมเชิงคำนวณในอุตสาหกรรม{ind_th}",
                    "จริยธรรมและธรรมาภิบาลของเทคโนโลยีอุบัติใหม่",
                ],
                education_history=[
                    {
                        "institution": uni_name_th,
                        "degree": f"ปรัชญาดุษฎีบัณฑิต (Ph.D.) สาขา{p_th}",
                        "dissertation_title": f"กรอบทฤษฎีและการวิเคราะห์เชิงประจักษ์เพื่อการยกระดับประสิทธิภาพงาน{p_th}",
                        "advisor": "ศ.ดร. กิตติศักดิ์ ศิริพร",
                        "period": "2019 - 2023",
                        "honors": "รางวัลวิทยานิพนธ์ระดับปริญญาเอกดีเด่น",
                    },
                    {
                        "institution": uni_name_th,
                        "degree": f"วิทยาศาสตรมหาบัณฑิต (M.Sc.) สาขา{ind_th}ประยุกต์",
                        "thesis_title": f"การศึกษาเปรียบเทียบวิธีวิเคราะห์เชิงระบบในงาน{p_th}",
                        "period": "2017 - 2019",
                        "honors": "เกียรตินิยมอันดับหนึ่ง",
                    },
                ],
                research_experience=[
                    {
                        "institution": uni_name_th,
                        "role": f"นักวิจัยหลังปริญญาเอกหลักด้าน{p_th}",
                        "period": "2023 - ปัจจุบัน",
                        "focus": f"กำกับดูแลงานวิจัยในห้องปฏิบัติการด้านความทนทานของระบบหลายตัวแปรในสายงาน{ind_th}",
                        "grants_administered": "ทุนวิจัยมุ่งเป้า สำนักงานการวิจัยแห่งชาติ (งบประมาณ 15 ล้านบาท)",
                    },
                    {
                        "institution": "โครงการความร่วมมือวิจัย จุฬาลงกรณ์มหาวิทยาลัย",
                        "role": "นักวิจัยอาคันตุกะ",
                        "period": "2021 - 2022",
                        "focus": "การเก็บข้อมูลเปรียบเทียบระดับภูมิภาคและการตรวจสอบความเที่ยงตรงทางสถิติ",
                    },
                ],
                peer_reviewed_publications=[
                    {
                        "title": f"ความเข้มงวดเชิงระเบียบวิธีและพรมแดนความรู้เชิงประจักษ์ในงาน{p_th}ยุคใหม่",
                        "journal": f"วารสารวิชาการวิจัยด้าน{ind_th}ระดับนานาชาติ",
                        "year": 2024,
                        "doi": f"10.1016/j.ij{ind[:4]}.2024.04.{random.randint(100, 999)}",
                        "citation_count": random.randint(15, 85),
                    },
                    {
                        "title": f"ธรรมาภิบาลอัลกอริทึมและการประกันคุณภาพในระบบ{p_th}",
                        "journal": "วารสารวิศวกรรมและระบบวิชาชีพ",
                        "year": 2023,
                        "doi": f"10.1109/TPS.2023.{random.randint(1000, 9999)}",
                        "citation_count": random.randint(40, 160),
                    },
                ],
                conference_presentations=[
                    {
                        "title": f"ปาฐกถาพิเศษ: ทศวรรษหน้าของนวัตกรรมในสายงาน{p_th}",
                        "conference": f"การประชุมวิชาการระดับนานาชาติด้าน{ind_th} (สิงคโปร์)",
                        "year": 2024,
                    },
                    {
                        "title": f"บทความวิจัย: การลดอคติของตัวแปรกวนในชุดข้อมูล{p_th}",
                        "conference": "การประชุมวิชาการอุดมศึกษาอาเซียน (กรุงเทพมหานคร)",
                        "year": 2023,
                    },
                ],
                teaching_and_mentoring=[
                    {
                        "course": f"สัมมนาบัณฑิตศึกษาขั้นสูงด้าน{p_th}",
                        "institution": uni_name_th,
                        "role": "อาจารย์ผู้รับผิดชอบรายวิชา",
                        "student_evaluations": "4.92 / 5.00",
                    },
                    {
                        "activity": "อาจารย์ที่ปรึกษาวิทยานิพนธ์ปริญญาโท 4 เรื่อง และโครงงานวิจัยปริญญาตรีเกียรตินิยม 2 เรื่อง",
                        "period": "2022 - ปัจจุบัน",
                    },
                ],
                grants_and_scholarships=[
                    {
                        "grant_name": f"ทุนพัฒนานวัตกรรมวิจัยเชิงยุทธศาสตร์ด้าน{p_th}",
                        "funding_body": "สำนักงานพัฒนาวิทยาศาสตร์และเทคโนโลยีแห่งชาติ (สวทช.)",
                        "amount": "8,500,000 บาท",
                        "period": "2023 - 2025",
                    },
                    {
                        "grant_name": "ทุนโครงการปริญญาเอกกาญจนาภิเษก (คปก.)",
                        "funding_body": "สำนักงานการวิจัยแห่งชาติ (วช.)",
                        "amount": "ทุนเต็มจำนวนพร้อมค่าวิจัยต่างประเทศ",
                        "period": "2019 - 2023",
                    },
                ],
                academic_honors_and_awards=[
                    "รางวัลเชิดชูเกียรตินักวิจัยรุ่นใหม่ดีเด่นระดับชาติ (2024)",
                    "รางวัลบทความวิจัยยอดเยี่ยม การประชุมวิชาการวิศวกรรมระบบ (2023)",
                    "รางวัลอาจารย์ผู้มีผลงานการสอนดีเด่นระดับคณะ",
                ],
                professional_memberships=[
                    f"สมาชิกอาวุโส สมาคมวิชาการด้าน{p_th}",
                    "กองบรรณาธิการวารสารวิจัยสหวิทยาการแห่งเอเชียตะวันออกเฉียงใต้",
                ],
                technical_and_research_skills=[
                    "การสร้างแบบจำลองทางสถิติขั้นสูง (Python, SQL)",
                    "การวิเคราะห์สมการโครงสร้างและการทดสอบสมมติฐานเชิงปริมาณ",
                    "การวิเคราะห์เนื้อหาจากการสัมภาษณ์เชิงคุณภาพอย่างเป็นระบบ",
                    "กระบวนการประเมินบทความวิจัยแบบปกปิดสองทาง",
                ],
                academic_references=[
                    {
                        "name": "ศ.ดร. ธนวัฒน์ ศรีสุข",
                        "title": f"ศาสตราจารย์ประจำสาขา{p_th}",
                        "institution": uni_name_th,
                        "email": "t.srisuk@university.ac.th",
                    },
                    {
                        "name": "รศ.ดร. วรัญญา พงศ์ไพบูลย์",
                        "title": "ผู้อำนวยการศูนย์วิจัยนโยบายและเทคโนโลยี",
                        "institution": uni_name_th,
                        "email": "w.pongpaiboon@university.ac.th",
                    },
                ],
                metadata=meta,
            )
            return academic_cv.model_dump()

        academic_cv = AcademicCVData(
            candidate_name=identity.full_name,
            academic_title=f"Senior Scholar / Research Fellow in {p}",
            academic_profile=(
                f"Distinguished scholar and researcher in {p} with interdisciplinary grounding from {edu_data['institution']}. "
                f"Specializes in empirical methodology, translational research, and cross-border academic initiatives across Southeast Asia."
            ),
            research_interests=[
                f"Contemporary Paradigms in {p}",
                "Evidence-Based Epistemology and Modeling",
                f"Computational Innovations in {ind.title()}",
                "Ethics and Governance in Emerging Technologies",
            ],
            education_history=[
                {
                    "institution": edu_data["institution"],
                    "degree": f"Doctor of Philosophy (Ph.D.) in {p}",
                    "dissertation_title": f"Novel Theoretical and Empirical Frameworks in {p} Optimization",
                    "advisor": "Prof. Dr. Kittisuk Siriporn, Ph.D.",
                    "period": "2019 - 2023",
                    "honors": "Summa Cum Laude / Outstanding Doctoral Dissertation Award",
                },
                {
                    "institution": edu_data["institution"],
                    "degree": f"Master of Science (M.Sc.) in Applied {ind.title()} Studies",
                    "thesis_title": f"Comparative Analytical Methods in {p}",
                    "period": "2017 - 2019",
                    "honors": "First Class Honors",
                },
            ],
            research_experience=[
                {
                    "institution": edu_data["institution"],
                    "role": f"Principal Postdoctoral Fellow in {p}",
                    "period": "2023 - Present",
                    "focus": f"Directing laboratory investigations into multi-parameter resilience in {ind} systems.",
                    "grants_administered": "National Science Foundation Grant (15M THB)",
                },
                {
                    "institution": "National University of Singapore / Chulalongkorn Alliance",
                    "role": "Visiting Research Scholar",
                    "period": "2021 - 2022",
                    "focus": "Cross-national comparative data collection and statistical validation.",
                },
            ],
            peer_reviewed_publications=[
                {
                    "title": f"Methodological Rigor and Empirical Frontiers in Modern {p}",
                    "journal": f"International Journal of {ind.title()} Research",
                    "year": 2024,
                    "doi": f"10.1016/j.ij{ind[:4]}.2024.04.{random.randint(100, 999)}",
                    "citation_count": random.randint(15, 85),
                },
                {
                    "title": f"Algorithmic Governance and Quality Assurance in {p} Systems",
                    "journal": "IEEE Transactions on Professional Systems",
                    "year": 2023,
                    "doi": f"10.1109/TPS.2023.{random.randint(1000, 9999)}",
                    "citation_count": random.randint(40, 160),
                },
            ],
            conference_presentations=[
                {
                    "title": f"Keynote: The Next Decade of Innovations in {p}",
                    "conference": f"World Congress of {ind.title()} Scholars (Singapore)",
                    "year": 2024,
                },
                {
                    "title": f"Symposium Paper: Addressing Confounding Biases in {p} Datasets",
                    "conference": "ASEAN Higher Education Academic Summit (Bangkok)",
                    "year": 2023,
                },
            ],
            teaching_and_mentoring=[
                {
                    "course": f"Advanced Graduate Seminar in {p}",
                    "institution": edu_data["institution"],
                    "role": "Instructor of Record",
                    "student_evaluations": "4.92 / 5.00",
                },
                {
                    "activity": "Supervised 4 Master's Theses and 2 Undergraduate Honors Capstones",
                    "period": "2022 - Present",
                },
            ],
            grants_and_scholarships=[
                {
                    "grant_name": f"Strategic Research Innovation Fund in {p}",
                    "funding_body": "National Science and Technology Development Agency (NSTDA)",
                    "amount": "8,500,000 THB",
                    "period": "2023 - 2025",
                },
                {
                    "grant_name": "Royal Golden Jubilee (RGJ) PhD Fellowship",
                    "funding_body": "Thailand Research Fund",
                    "amount": "Full Tuition & Overseas Research Stipend",
                    "period": "2019 - 2023",
                },
            ],
            academic_honors_and_awards=[
                "National Outstanding Young Researcher Commendation (2024)",
                "Best Research Paper Award - Academic Forum on Systems Engineering (2023)",
                "Dean's Distinguished Teaching Honor",
            ],
            professional_memberships=[
                f"Senior Member, Global Association of {p} Scholars",
                "Editorial Advisory Board Member, Southeast Asian Review of Disciplines",
            ],
            technical_and_research_skills=[
                "Advanced Statistical Modeling (R, Python, SPSS, Stata)",
                "Structural Equation Modeling (SEM & AMOS)",
                "High-Throughput Qualitative Interview Thematic Coding (NVivo)",
                "Double-Blind Peer Review Protocols",
            ],
            academic_references=[
                {
                    "name": "Prof. Dr. Thanawat Srisuk, Ph.D.",
                    "title": f"Distinguished Chair Professor of {p}",
                    "institution": edu_data["institution"],
                    "email": "t.srisuk@university.ac.th",
                },
                {
                    "name": "Assoc. Prof. Dr. Emily Watson, D.Phil.",
                    "title": f"Director of International Studies",
                    "institution": "University of Oxford",
                    "email": "e.watson@oxford.ac.uk",
                },
            ],
            metadata=meta,
        )
        return academic_cv.model_dump()

    # ==========================================================================
    # Type 9: Professional Portfolio Case Study Dataset
    # ==========================================================================
    @classmethod
    def generate_portfolio(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        is_th = req.language == "th"
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        default_skills = (
            [f"วิศวกรรมระบบ{p_th}", "การปรับปรุงสถาปัตยกรรม", "การวิเคราะห์สาเหตุรากฐาน"]
            if is_th
            else [f"{p} Engineering", "Architecture Optimization", "Root Cause Analysis"]
        )
        skills = req.skills if req.skills and len(req.skills) > 0 else default_skills
        proj_id = f"proj-{uuid.uuid4().hex[:8]}"

        if is_th:
            portfolio = PortfolioCaseStudyData(
                project_id=proj_id,
                project_title=f"การยกระดับความสามารถในการรองรับภาระงานและการปรับเปลี่ยนระบบหลักด้าน{p_th}",
                project_category=f"การดำเนินงานเชิงกลยุทธ์ด้าน{ind_th}",
                overview=(
                    f"โครงการสำคัญระยะหลายไตรมาสเพื่อปรับปรุงระบบงาน{ind_th} แบบเดิมให้เป็นสถาปัตยกรรมยุคใหม่ที่รองรับปริมาณงานสูง "
                    f"นำทีมข้ามสายงานแยกส่วนพึ่งพาระบบเดิมและปรับใช้กระบวนการอัตโนมัติแบบระบบไม่หยุดชะงัก"
                ),
                background=(
                    f"ก่อนเริ่มโครงการ กระบวนการทำงานด้าน{p_th} ขององค์กรมีความล่าช้าในการประมวลผลเพิ่มขึ้น 30% ในช่วงภาระงานสูง "
                    f"ก่อให้เกิดความเสี่ยงต่อการผิดข้อตกลงระดับการให้บริการ (SLA) และต้นทุนโครงสร้างพื้นฐานที่สูงขึ้น"
                ),
                problem_statement=(
                    f"จะปรับปรุงกระบวนการทำงานด้าน{p_th} เดิมอย่างไรให้ตอบสนองได้ต่ำกว่าหนึ่งวินาที พร้อมรักษามาตรฐานการกำกับดูแล "
                    f"ความสามารถในการตรวจสอบย้อนหลัง และไม่เกิดข้อบกพร่องหลุดรอดเมื่อปริมาณทราฟฟิกพุ่งสูงขึ้น 200%?"
                ),
                objectives=[
                    f"แยกคอขวดของระบบเดิมและพัฒนากระแสข้อมูลแบบขับเคลื่อนด้วยเหตุการณ์สำหรับงาน{p_th} ภายใน 6 เดือน",
                    "ลดระยะเวลาการประมวลผลที่ระดับ p99 ลงอย่างน้อย 35%",
                    "รักษาระดับความพร้อมใช้งานของระบบที่ 99.99% พร้อมกลไกย้อนกลับอัตโนมัติ",
                    "สร้างระบบบันทึกหลักฐานตรวจสอบย้อนหลังให้สอดคล้องกับมาตรฐาน ISO 27001 และ PDPA",
                ],
                candidate_role="หัวหน้าสถาปนิกเทคนิคและผู้อำนวยการโครงการ",
                responsibilities=[
                    "กำหนดแผนงานทางเทคนิคตั้งแต่ต้นจนจบ บันทึกการตัดสินใจเชิงสถาปัตยกรรม และตารางจัดการความเสี่ยง",
                    "เป็นประธานการประชุมทบทวนความคืบหน้ารายสัปดาห์ร่วมกับผู้เชี่ยวชาญสหสาขาวิชาชีพ 8 คน",
                    f"นำการปรับปรุงประสิทธิภาพระบบหลักและการจัดระเบียบสายงานข้อมูลด้วย {skills[0]}",
                    "รายงานความคืบหน้าและตัวชี้วัดสำคัญต่อคณะผู้บริหารระดับสูงและผู้มีส่วนได้ส่วนเสียทุกสองสัปดาห์",
                ],
                team_composition="หัวหน้าสถาปนิก 1 คน (ผู้สมัคร), นักพัฒนาอาวุโส 4 คน, วิศวกรข้อมูล 2 คน, ผู้เชี่ยวชาญประกันคุณภาพ 1 คน, ผู้จัดการผลิตภัณฑ์ 1 คน",
                project_duration="9 เดือน (ไตรมาส 1 - ไตรมาส 3)",
                timeline_and_milestones=[
                    {"milestone": "ระยะที่ 1: วิเคราะห์คอขวด วัดผลเปรียบเทียบ และออกแบบสถาปัตยกรรมต้นแบบ", "period": "เดือนที่ 1 - 2"},
                    {"milestone": "ระยะที่ 2: พัฒนาระบบต้นแบบ แยกบริการย่อย และสร้างเกณฑ์ป้องกันความล้มเหลว", "period": "เดือนที่ 3 - 5"},
                    {"milestone": "ระยะที่ 3: ทดสอบรับภาระงานสูง ตรวจสอบความปลอดภัย และเตรียมความพร้อมใช้งานจริง", "period": "เดือนที่ 6 - 7"},
                    {"milestone": "ระยะที่ 4: เปิดใช้งานจริงแบบเป็นระยะหลายภูมิภาคและส่งมอบคู่มือปฏิบัติการ", "period": "เดือนที่ 8 - 9"},
                ],
                tools_and_technologies=skills[:4] + ["Docker", "Kubernetes", "Prometheus", "GitOps", "PostgreSQL"],
                methodology="การออกแบบตามโดเมนธุรกิจร่วมกับการพัฒนาแบบ Agile Scrum รอบส่งมอบทุกสองสัปดาห์",
                implementation_details=[
                    "ออกแบบคิวข้อความแบบอะซิงโครนัสเพื่อแยกการประมวลผลช่วงภาระงานพุ่งสูงออกจากระบบหลัก",
                    "ติดตั้งระบบตรวจสอบการปล่อยรุ่นแบบค่อยเป็นค่อยไปและแจ้งเตือนสถานะแบบเรียลไทม์ผ่าน Grafana",
                    "บังคับใช้บันทึกการตรวจสอบที่แก้ไขย้อนหลังไม่ได้สำหรับทุกรายการธุรกรรมสำคัญ",
                    "จัดทำเอกสารสถาปัตยกรรมและคู่มือแก้ไขเหตุขัดข้องจำนวน 45 หน้าสำหรับทีมปฏิบัติการ",
                ],
                challenges=[
                    "ข้อจำกัดด้านปฏิบัติการที่ห้ามเกิดการหยุดชะงักต่อผู้ใช้งานระหว่างการย้ายฐานข้อมูล",
                    "ความกังวลช่วงแรกของผู้มีส่วนได้ส่วนเสียเกี่ยวกับการจัดสรรงบประมาณปรับปรุงโครงสร้างพื้นฐาน",
                ],
                solutions=[
                    "พัฒนาตัวเชื่อมการเขียนข้อมูลสองทางเพื่อตรวจสอบความถูกต้องแบบคู่ขนานโดยไม่กระทบผู้ใช้จริงเป็นเวลา 30 วัน",
                    "จัดทำแบบจำลองความคุ้มค่าเชิงประจักษ์ที่แสดงการลดต้นทุนโครงสร้างพื้นฐานระยะยาว 40% จนได้รับความเห็นชอบจากฝ่ายบริหาร",
                ],
                results_and_impact=[
                    "ลดค่ามัธยฐานเวลาประมวลผลจาก 4.2 วินาที เหลือ 450 มิลลิวินาที (ดีขึ้น 89%)",
                    f"ลดค่าใช้จ่ายโครงสร้างพื้นฐานรายปีลงได้ {random.randint(22, 40)}%",
                    "ไม่พบข้อบกพร่องหลุดรอดระหว่างการเปิดใช้งานจริงระดับประเทศ",
                    "ได้รับรางวัลโครงการนวัตกรรมดีเด่นประจำปีขององค์กร",
                ],
                lessons_learned=[
                    "ควรลงทุนกับการทดสอบสัญญาเชื่อมต่อระหว่างบริการตั้งแต่ระยะเริ่มต้นก่อนแยกระบบย่อย",
                    "ความโปร่งใสของความคืบหน้าและความปลอดภัยในการสื่อสารปัญหาช่วยให้ทีมผ่านภารกิจกดดันสูงได้อย่างราบรื่น",
                ],
                supporting_evidence_references=[
                    f"เอกสารการตัดสินใจเชิงสถาปัตยกรรม: ADR-042-{proj_id}.pdf",
                    "รายงานผลการทดสอบภาระงานและประสิทธิภาพระบบประจำไตรมาสที่ 3",
                ],
                related_skills=skills[:5],
                related_interview_questions=[
                    f"ในโครงการด้าน{p_th} ของคุณ คุณออกแบบการย้ายฐานข้อมูลแบบไม่หยุดระบบอย่างไรโดยไม่กระทบธุรกรรมที่กำลังทำงานอยู่?",
                    "คุณใช้เกณฑ์เชิงประจักษ์ใดในการตัดสินใจว่าบริการย่อยใดควรปรับปรุงโครงสร้างโค้ดเทียบกับการขยายขนาดเครื่องในแนวราบ?",
                ],
                metadata=meta,
            )
            return portfolio.model_dump()

        portfolio = PortfolioCaseStudyData(
            project_id=proj_id,
            project_title=f"Enterprise Scalability & Mission-Critical Transformation in {p}",
            project_category=f"{ind.title()} Strategic Operations",
            overview=(
                f"A high-stakes multi-quarter initiative modernizing legacy {ind} deliverables into an agile, "
                f"high-throughput operational architecture. Led cross-functional teams in decoupling monolithic dependencies "
                f"and deploying zero-downtime automated workflows."
            ),
            background=(
                f"Prior to this initiative, the organization's {p} processes experienced 30% turnaround latency delays "
                f"during high-load quarters, risking critical SLA breaches and escalating operational compute costs."
            ),
            problem_statement=(
                f"How to overhaul legacy {p} workflows to achieve sub-second processing latencies while preserving strict "
                f"regulatory compliance, auditability, and zero defect leakage under 200% traffic spikes?"
            ),
            objectives=[
                f"De-couple monolithic bottlenecks and implement event-driven {p} streams within 6 months.",
                f"Reduce p99 operational turnaround time by at least 35%.",
                f"Achieve 99.99% system availability with automated canary rollback gates.",
                f"Establish full audit traceability complying with ISO 27001 and PDPA statutory standards.",
            ],
            candidate_role=f"Principal Lead Architect & Technical Project Director",
            responsibilities=[
                "Formulated end-to-end technical roadmap, architecture decision records (ADRs), and risk mitigation matrices.",
                f"Chaired weekly engineering sprint reviews across 8 multidisciplinary specialists.",
                f"Spearheaded core performance optimization and data pipeline refactoring utilizing {skills[0]}.",
                "Presented bi-weekly executive milestone briefings to the C-suite and commercial stakeholders.",
            ],
            team_composition="1 Lead Architect (Candidate), 4 Senior Developers, 2 Data Engineers, 1 QA Specialist, 1 Product Manager",
            project_duration="9 Months (Q1 - Q3)",
            timeline_and_milestones=[
                {"milestone": "Phase 1: Architecture Spikes, Root Cause Profiling & Benchmarking", "period": "Month 1 - 2"},
                {"milestone": "Phase 2: Alpha Prototyping, Resiliency Gates & Microservice Decoupling", "period": "Month 3 - 5"},
                {"milestone": "Phase 3: Production Hardening, Load Testing & Security Audit", "period": "Month 6 - 7"},
                {"milestone": "Phase 4: Phased Multi-Region Rollout & Operational Handover", "period": "Month 8 - 9"},
            ],
            tools_and_technologies=skills[:4] + ["Docker", "Kubernetes", "Prometheus", "GitOps", "PostgreSQL"],
            methodology="Domain-Driven Design (DDD) with Agile Scrum bi-weekly release cycles",
            implementation_details=[
                "Designed distributed asynchronous messaging queues to isolate high-throughput operational spikes.",
                "Implemented automated canary verification and real-time telemetry alerting via Grafana dashboards.",
                "Enforced strict immutable audit logging for all transactional modifications.",
                "Authored 45 pages of comprehensive technical documentation and runbooks for Tier-2 engineering support.",
            ],
            challenges=[
                "Tight operational constraint requiring zero customer-facing downtime during database migration.",
                "Initial stakeholder resistance regarding architectural migration budget allocations.",
            ],
            solutions=[
                "Engineered a dual-write synchronization adapter allowing zero-downtime shadow verification for 30 days.",
                "Constructed empirical ROI models demonstrating 40% long-term infrastructure cost reductions to secure executive consensus.",
            ],
            results_and_impact=[
                f"Truncated median operational processing latency from 4.2s to 450ms (89% improvement).",
                f"Trimmed recurring infrastructure expenditures by {random.randint(22, 40)}% annually.",
                "Achieved zero defect leakage during nationwide public launch events.",
                "Recognized with Organizational Innovation of the Year Award.",
            ],
            lessons_learned=[
                "Invest early in contract-driven integration tests before decoupling microservice boundaries.",
                "Psychological safety and clear milestone transparency are paramount when navigating high-pressure migrations.",
            ],
            supporting_evidence_references=[
                f"Architecture Decision Record: ADR-042-{p.lower().replace(' ', '-')}.pdf",
                "Load Testing Telemetry Benchmark Report (Q3 Validation)",
            ],
            related_skills=skills[:5],
            related_interview_questions=[
                f"In your {p} initiative, how did you architect the zero-downtime migration without interrupting concurrent client transactions?",
                "What empirical criteria did you define to decide whether an operational microservice needed refactoring versus horizontal auto-scaling?",
            ],
            metadata=meta,
        )
        return portfolio.model_dump()

    # ==========================================================================
    # Type 10: Supporting Document Dataset
    # ==========================================================================
    @classmethod
    def generate_supporting_doc(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        meta = cls._build_metadata(req)
        is_th = req.language == "th"
        identity = generate_candidate_identity(
            language=req.language,
            include_nickname=False,
        )
        p = req.profession_name
        ind = req.industry_key
        p_th = localize_profession_th(p)
        ind_th = localize_industry_th(ind)
        sen_th = localize_seniority_th(req.seniority)
        doc_id = f"doc-synth-{uuid.uuid4().hex[:10]}"

        doc_types = [
            "professional_certification",
            "academic_transcript",
            "training_record",
            "recommendation_letter",
            "research_abstract",
        ]
        chosen_type = (
            req.custom_parameters.get("document_type")
            if req.custom_parameters and "document_type" in req.custom_parameters
            else random.choice(doc_types)
        )

        if is_th:
            doc = SupportingDocumentData(
                document_id=doc_id,
                document_type=chosen_type,
                document_title=f"[เอกสารจำลองไม่ใช่เอกสารราชการ] หนังสือรับรองตัวอย่างด้าน{p_th} ({ind_th})",
                issuer_organization=f"สถาบันจำลองเพื่อการทดสอบด้าน{ind_th} (ข้อมูลสังเคราะห์)",
                candidate_name=identity.full_name,
                issue_date="2024-03-15",
                expiry_or_validity="2027-03-15",
                credential_id_or_number=f"SYN-TH-{random.randint(100000, 999999)}",
                verification_status="SYNTHETIC_SIMULATED_NOT_OFFICIAL",
                synthetic_disclaimer="SYNTHETIC / SIMULATED — เอกสารจำลองไม่ใช่เอกสารทางการ ห้ามใช้เป็นหลักฐานยืนยันตัวตนจริง",
                provenance_origin="AI_GENERATED_SYNTHETIC_SAMPLE",
                structured_fields={
                    "candidate_id": identity.clean_email_slug,
                    "accreditation_level": f"ตัวอย่างจำลองระดับ ({sen_th})",
                    "cumulative_score": "94.5 / 100 (ตัวอย่างจำลอง)",
                    "issuing_jurisdiction": "เอกสารจำลองเพื่อการพัฒนาระบบ (ไม่ใช่เอกสารจริง)",
                    "continuing_education_units": 45,
                },
                narrative_body=(
                    f"[SYNTHETIC / SIMULATED — ไม่ใช่เอกสารทางการ] เอกสารสังเคราะห์ฉบับนี้สร้างขึ้นเพื่อจำลองรูปแบบเอกสารของ {identity.full_name} "
                    f"ในสายงาน{p_th} ภายใต้รหัสชุดข้อมูลจำลอง {doc_id} และไม่สามารถใช้แทนเอกสารรับรองจริงได้"
                ),
                is_synthetic_watermark=True,
                metadata=meta,
            )
            return doc.model_dump()

        doc = SupportingDocumentData(
            document_id=doc_id,
            document_type=chosen_type,
            document_title=f"[SYNTHETIC / SIMULATED — NOT AN OFFICIAL DOCUMENT] Sample {p} Credential ({ind.title()})",
            issuer_organization=f"Simulated Standards Authority for {ind.title()} (SYNTHETIC SAMPLE)",
            candidate_name=identity.full_name,
            issue_date="2024-03-15",
            expiry_or_validity="2027-03-15",
            credential_id_or_number=f"SYN-TH-{random.randint(100000, 999999)}",
            verification_status="SYNTHETIC_SIMULATED_NOT_OFFICIAL",
            synthetic_disclaimer="SYNTHETIC / SIMULATED — NOT AN OFFICIAL DOCUMENT",
            provenance_origin="AI_GENERATED_SYNTHETIC_SAMPLE",
            structured_fields={
                "candidate_id": identity.clean_email_slug,
                "accreditation_level": f"{req.seniority} Simulated Exemplar",
                "cumulative_score": "94.5 / 100 (Simulated Sample)",
                "issuing_jurisdiction": "Simulated Training Artifact — Not Official",
                "continuing_education_units": 45,
            },
            narrative_body=(
                f"[SYNTHETIC / SIMULATED — NOT AN OFFICIAL DOCUMENT] This simulated sample record illustrates a {p} supporting artifact "
                f"for {identity.full_name} under synthetic protocol {doc_id}. It is NOT an authentic or verified credential."
            ),
            is_synthetic_watermark=True,
            metadata=meta,
        )
        return doc.model_dump()

    # Dispatcher
    @classmethod
    def generate_batch_with_diagnostics(
        cls, req: UniversalGenerateBatchRequest
    ) -> Dict[str, Any]:
        """Generates a batch with diversity blueprinting & quality diagnostics for interview questions."""
        dt = req.dataset_type.lower()
        if dt == "interview_question":
            from src.services.llm_synthetic_enhancer import LlmSyntheticEnhancer
            from src.services.question_diversity_engine import generate_diverse_question_batch

            batch_result = generate_diverse_question_batch(
                profession_name=req.profession_name or req.profession_key,
                skills=req.skills or [],
                requested_count=req.batch_size,
                metadata_factory=lambda: cls._build_metadata(req).model_dump(),
                difficulty=req.difficulty or "Mid",
                language=req.language or "en",
                interview_category=req.interview_category or "job_interview",
                existing_questions=req.existing_questions or [],
                llm_enhancer_fn=lambda item, bp, covered: LlmSyntheticEnhancer.enhance_with_blueprint(
                    item, req, bp, covered
                ),
            )
            validated_items = [
                InterviewQuestionData.model_validate(item).model_dump()
                for item in batch_result.items
            ]
            return {
                "requested_count": batch_result.requested_count,
                "items": validated_items,
                "quality_metrics": batch_result.metrics.model_dump(),
                "quality_warnings": list(batch_result.warnings),
            }

        if dt == "interview_answer":
            from src.services.llm_synthetic_enhancer import LlmSyntheticEnhancer
            from src.services.question_diversity_engine import generate_diverse_answer_batch

            chosen_quality = (
                str(req.custom_parameters.get("answer_quality"))
                if req.custom_parameters and req.custom_parameters.get("answer_quality")
                else "Excellent"
            )
            batch_result = generate_diverse_answer_batch(
                profession_name=req.profession_name or req.profession_key,
                skills=req.skills or [],
                requested_count=req.batch_size,
                metadata_factory=lambda: cls._build_metadata(req).model_dump(),
                seniority=req.seniority or "Mid",
                answer_quality=chosen_quality,
                difficulty=req.difficulty or "Mid",
                language=req.language or "en",
                interview_category=req.interview_category or "job_interview",
                existing_answers=req.existing_questions or [],
                llm_enhancer_fn=lambda item, bp, covered: LlmSyntheticEnhancer.enhance_with_blueprint(
                    item, req, bp, covered
                ),
            )
            validated_items = [
                InterviewAnswerData.model_validate(item).model_dump()
                for item in batch_result.items
            ]
            return {
                "requested_count": batch_result.requested_count,
                "items": validated_items,
                "quality_metrics": batch_result.metrics.model_dump(),
                "quality_warnings": list(batch_result.warnings),
            }

        if dt == "rubric_evaluation":
            from src.services.ten_domain_diversity import generate_diverse_rubric_batch

            chosen_quality = (
                str(req.custom_parameters.get("answer_quality"))
                if req.custom_parameters and req.custom_parameters.get("answer_quality")
                else "Good"
            )
            batch_result = generate_diverse_rubric_batch(
                profession_name=req.profession_name or req.profession_key,
                skills=req.skills or [],
                requested_count=req.batch_size,
                metadata_factory=lambda: cls._build_metadata(req).model_dump(),
                seniority=req.seniority or "Mid",
                answer_quality=chosen_quality,
                difficulty=req.difficulty or "Mid",
                language=req.language or "en",
                interview_category=req.interview_category or "job_interview",
            )
            validated_items = [
                RubricEvaluationData.model_validate(item).model_dump()
                for item in batch_result.items
            ]
            return {
                "requested_count": batch_result.requested_count,
                "items": validated_items,
                "quality_metrics": batch_result.metrics.model_dump(),
                "quality_warnings": list(batch_result.warnings),
            }

        if dt == "feedback":
            from src.services.ten_domain_diversity import generate_diverse_feedback_batch

            chosen_quality = (
                str(req.custom_parameters.get("answer_quality"))
                if req.custom_parameters and req.custom_parameters.get("answer_quality")
                else "Good"
            )
            batch_result = generate_diverse_feedback_batch(
                profession_name=req.profession_name or req.profession_key,
                skills=req.skills or [],
                requested_count=req.batch_size,
                metadata_factory=lambda: cls._build_metadata(req).model_dump(),
                candidate_name_factory=lambda: generate_candidate_identity(
                    language=req.language, include_nickname=True
                ).full_name,
                industry_key=req.industry_key or "tech",
                seniority=req.seniority or "Mid",
                answer_quality=chosen_quality,
                difficulty=req.difficulty or "Mid",
                language=req.language or "en",
                interview_category=req.interview_category or "job_interview",
            )
            validated_items = [
                FeedbackData.model_validate(item).model_dump()
                for item in batch_result.items
            ]
            return {
                "requested_count": batch_result.requested_count,
                "items": validated_items,
                "quality_metrics": batch_result.metrics.model_dump(),
                "quality_warnings": list(batch_result.warnings),
            }

        if dt == "scenario":
            from src.services.ten_domain_diversity import generate_diverse_scenario_batch

            batch_result = generate_diverse_scenario_batch(
                profession_name=req.profession_name or req.profession_key,
                requested_count=req.batch_size,
                metadata_factory=lambda: cls._build_metadata(req).model_dump(),
                language=req.language or "en",
            )
            validated_items = [
                ScenarioBasedData.model_validate(item).model_dump()
                for item in batch_result.items
            ]
            return {
                "requested_count": batch_result.requested_count,
                "items": validated_items,
                "quality_metrics": batch_result.metrics.model_dump(),
                "quality_warnings": list(batch_result.warnings),
            }

        generators = {
            "profile": cls.generate_profile,
            "resume": cls.generate_resume,
            "academic_cv": cls.generate_academic_cv,
            "portfolio": cls.generate_portfolio,
            "supporting_doc": cls.generate_supporting_doc,
            "interview_question": cls.generate_interview_question,
            "interview_answer": cls.generate_interview_answer,
            "rubric_evaluation": cls.generate_rubric_evaluation,
            "feedback": cls.generate_feedback,
            "scenario": cls.generate_scenario,
        }

        gen_func = generators.get(dt)
        if not gen_func:
            raise ValueError(
                f"Unsupported dataset_type '{req.dataset_type}'. Supported: {list(generators.keys())}"
            )

        items = []
        for _ in range(req.batch_size):
            item = gen_func(req)
            from src.services.llm_synthetic_enhancer import LlmSyntheticEnhancer
            item = LlmSyntheticEnhancer.enhance_if_configured(item, req)
            items.append(item)
        return {
            "requested_count": req.batch_size,
            "items": items,
            "quality_metrics": None,
            "quality_warnings": [],
        }

    @classmethod
    def generate_batch(
        cls, req: UniversalGenerateBatchRequest
    ) -> List[Dict[str, Any]]:
        return cls.generate_batch_with_diagnostics(req)["items"]
