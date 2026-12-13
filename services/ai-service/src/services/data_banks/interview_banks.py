"""High-Fidelity Interview Questions, Scenarios, Answers, and Rubrics Bank.

Provides multi-dimensional interview question banks, realistic candidate response variations,
rubrics, and scenario-based ethical dilemmas with full Thai (`th`) and English (`en`) support
governed by the centralized language policy.
"""

from typing import Any, Dict, List

from src.services.data_banks.software_it_banks import get_software_it_question
from src.services.language_config import (
    localize_interview_category_th,
    localize_profession_th,
    localize_seniority_th,
)


def get_dynamic_question(
    category: str,
    profession_name: str,
    industry_key: str,
    seniority: str,
    language: str = "en",
) -> Dict[str, Any]:
    """Generates tailored interview questions with evaluation rubrics in the target language."""
    cat = (category or "job").lower()
    if "academic" not in cat and "scholarship" not in cat and "research" not in cat and "defense" not in cat:
        sw_it = get_software_it_question(profession_name, seniority, language, category)
        if sw_it is not None:
            return sw_it

    is_th = (language or "en").lower() == "th"
    p = localize_profession_th(profession_name) if is_th else profession_name
    sen = localize_seniority_th(seniority) if is_th else seniority

    if "academic" in cat or "scholarship" in cat:
        q_en = (
            f"What fundamental academic gap or emerging paradigm in {profession_name} inspired your proposed research/study agenda, "
            f"and how will your findings tangibly elevate institutional capability in Southeast Asia?"
        )
        q_th = (
            f"อะไรคือช่องว่างทางวิชาการหรือกระบวนทัศน์ใหม่ในสาขา{p}ที่เป็นแรงผลักดันให้คุณเสนอหัวข้อวิจัยหรือแผนการศึกษาต่อนี้ "
            f"และผลการศึกษาของคุณจะช่วยยกระดับขีดความสามารถขององค์กรหรือประเทศอย่างเป็นรูปธรรมได้อย่างไร?"
        )
        if is_th:
            intent = "ประเมินความลุ่มลึกทางวิชาการ ความคิดริเริ่มของโจทย์วิจัย และวิสัยทัศน์การสร้างผลกระทบเชิงบวกต่อสังคมในระยะยาว"
            competencies = [
                "แรงจูงใจทางวิชาการและการตั้งคำถามเชิงลึก",
                "ระเบียบวิธีวิจัยและการให้เหตุผลเชิงวิพากษ์",
                "การประยุกต์ใช้องค์ความรู้เพื่อพัฒนาสังคม",
                "จริยธรรมการวิจัยและความโปร่งใสทางวิชาการ",
            ]
            points = [
                "ระบุช่องว่างของงานวิจัยปัจจุบันและเอกสารอ้างอิงได้อย่างชัดเจน",
                "อธิบายระเบียบวิธีวิจัยที่เชื่อมโยงทฤษฎีกับการทดสอบเชิงประจักษ์ได้จริง",
                "มีแผนการถ่ายทอดและต่อยอดองค์ความรู้หลังสำเร็จการศึกษาอย่างเป็นรูปธรรม",
                "เปิดรับข้อวิจารณ์ทางวิชาการด้วยเหตุผลและความถ่อมตนทางปัญญา",
            ]
            red_flags = [
                "มุ่งเน้นแต่ชื่อเสียงของทุนหรือสถาบันโดยขาดสาระสำคัญของโจทย์วิจัย",
                "ไม่สามารถอธิบายกรอบทฤษฎีหรือวิธีการเก็บข้อมูลพื้นฐานได้",
                "กล่าวอ้างผลลัพธ์เกินจริงโดยไม่มีหลักฐานหรือสมมติฐานรองรับ",
            ]
            follow_ups = [
                "งานวิจัยชิ้นใดที่ท้าทายสมมติฐานตั้งต้นของคุณมากที่สุด และคุณปรับมุมมองอย่างไร?",
                "หากผลการทดลองในปีที่ 2 ไม่เป็นไปตามสมมติฐานหลัก คุณมีแผนปรับทิศทางงานวิจัยอย่างไรโดยไม่ลดทอนความน่าเชื่อถือทางสถิติ?",
            ]
        else:
            intent = "Assesses scholarly depth, originality of intellectual inquiry, and long-term societal vision."
            competencies = [
                "Academic Motivation & Intellectual Curiosity",
                "Research Methodology & Critical Defense",
                "Societal Value Creation & Global Outlook",
                "Commitment to Scholarly Ethics",
            ]
            points = [
                "Specific articulation of contemporary literature and research gaps",
                "Viable methodology connecting theory to empirical validation",
                "Clear roadmap for post-study application and knowledge transfer",
                "Genuine intellectual humility and openness to academic criticism",
            ]
            red_flags = [
                "Purely prestige-oriented motives devoid of research substance",
                "Inability to explain foundational methodologies or authors",
                "Unrealistic or grandiose claims without empirical justification",
            ]
            follow_ups = [
                "Which academic paper or peer-reviewed finding most strongly challenged your initial assumptions in this area?",
                "If your core hypothesis produces negative empirical results in Year 2, how will you pivot your research without compromising rigor?",
            ]

    elif "research" in cat or "defense" in cat:
        q_en = (
            f"When investigating complex multi-variable models in {profession_name}, how do you systematically diagnose and mitigate "
            f"sampling bias, confounding factors, and threats to external validity?"
        )
        q_th = (
            f"ในการศึกษาแบบจำลองที่มีตัวแปรซับซ้อนในงานด้าน{p} คุณมีกระบวนการเชิงระบบอย่างไรในการตรวจหาและควบคุมความลำเอียงของกลุ่มตัวอย่าง "
            f"ตัวแปรกวน และข้อจำกัดด้านความตรงภายนอกของการวิจัย?"
        )
        if is_th:
            intent = "ประเมินความแม่นยำของระเบียบวิธีวิจัย การป้องกันข้อผิดพลาดทางสถิติ และความสามารถในการชี้แจงข้อจำกัดอย่างตรงไปตรงมา"
            competencies = [
                "ความเข้มงวดของระเบียบวิธีวิจัยเชิงปริมาณและคุณภาพ",
                "การออกแบบการทดลองและการควบคุมตัวแปรกวน",
                "การคิดวิเคราะห์เชิงวิพากษ์และการป้องกันข้อสรุปที่คลาดเคลื่อน",
                "ความสามารถในการทำซ้ำและความโปร่งใสของข้อมูล",
            ]
            points = [
                "ระบุวิธีการคำนวณขนาดกลุ่มตัวอย่างและการจัดกลุ่มควบคุมได้ชัดเจน",
                "ให้เหตุผลในการเลือกสถิติวิเคราะห์ เช่น ANOVA หรือสมการถดถอยได้อย่างเหมาะสม",
                "ยอมรับขอบเขตข้อจำกัดของข้อมูลโดยไม่สรุปเกินขอบเขตหลักฐาน",
            ]
            red_flags = [
                "สับสนระหว่างความสัมพันธ์เชิงสหสัมพันธ์กับความเป็นเหตุเป็นผล",
                "ตอบโต้ด้วยอารมณ์เมื่อถูกตั้งคำถามถึงจุดอ่อนของระเบียบวิธีวิจัย",
                "ปรับแต่งข้อมูลเพื่อให้ได้นัยสำคัญทางสถิติโดยไม่เหมาะสม",
            ]
            follow_ups = [
                "คุณมีแนวทางจัดเก็บชุดข้อมูลและสคริปต์วิเคราะห์อย่างไรเพื่อให้ผู้วิจัยท่านอื่นตรวจสอบซ้ำได้?",
            ]
        else:
            intent = "Evaluates scientific defense under scrutiny, methodological discipline, and statistical rigor."
            competencies = [
                "Advanced Quantitative/Qualitative Rigor",
                "Experimental Design & Controls",
                "Epistemological Defense",
                "Reproducibility & Open Science",
            ]
            points = [
                "Identification of specific statistical power analyses and control cohorts",
                "Defensible rationale for tool selection (e.g., ANOVA, regression, thematic coding)",
                "Honest recognition of boundary conditions and limitation transparency",
            ]
            red_flags = [
                "Assuming correlation implies causation without mechanism proof",
                "Defensive attitude when methodology is probed",
                "Over-fitting or p-hacking tendencies",
            ]
            follow_ups = [
                "Can you explain your preregistration or verification strategy to ensure experimental reproducibility?",
            ]

    elif "career_dev" in cat or "lead" in cat or "promot" in cat:
        q_en = (
            f"In transitioning to higher organizational leadership in {profession_name}, how have you balanced immediate deliverable velocity "
            f"with systematic team capability building and long-term succession planning?"
        )
        q_th = (
            f"ในการก้าวสู่บทบาทผู้นำในสายงาน{p} คุณสร้างสมดุลระหว่างความรวดเร็วในการส่งมอบงานระยะสั้น "
            f"กับการพัฒนาทักษะทีมงานเชิงระบบและการวางแผนสืบทอดตำแหน่งในระยะยาวอย่างไร?"
        )
        if is_th:
            intent = "ประเมินภาวะผู้นำเชิงกลยุทธ์ การกระจายงานอย่างเหมาะสม การโค้ชทีม และการสร้างความมั่นคงขององค์กรระยะยาว"
            competencies = [
                "ภาวะผู้นำเชิงกลยุทธ์และการกำหนดทิศทาง",
                "การสอนงานและการพัฒนาศักยภาพบุคลากร",
                "การสร้างพื้นที่ปลอดภัยในการทำงานร่วมกัน",
                "ความรับผิดชอบและการวางแผนผู้สืบทอดตำแหน่ง",
            ]
            points = [
                "มีตัวอย่างการจัดทำแผนพัฒนารายบุคคลและการมอบหมายงานที่ท้าทายตามศักยภาพ",
                "รักษามาตรฐานคุณภาพงานควบคู่กับการดูแลขวัญกำลังใจของทีม",
                "ชี้วัดผลลัพธ์จากการเติบโตของสมาชิกในทีมได้อย่างเป็นรูปธรรม",
            ]
            red_flags = [
                "ควบคุมงานย่อยทุกขั้นตอนด้วยตนเองจนทีมขาดโอกาสเรียนรู้",
                "อ้างผลงานของทีมเป็นผลงานส่วนตัวเพียงลำพัง",
                "เพิกเฉยต่อภาวะหมดไฟหรือความขัดแย้งสะสมภายในทีม",
            ]
            follow_ups = [
                "ช่วยเล่าเหตุการณ์ที่สมาชิกคนสำคัญของทีมมีผลงานสูงแต่สร้างปัญหาในการทำงานร่วมกับผู้อื่น คุณจัดการสถานการณ์นั้นอย่างไร?",
            ]
        else:
            intent = "Examines strategic delegation, emotional intelligence, psychological safety, and transformative coaching."
            competencies = [
                "Strategic Leadership & Vision",
                "Coaching & People Development",
                "Psychological Safety & Culture",
                "Accountability & Succession Structuring",
            ]
            points = [
                "Evidence of individualized development plans (IDPs) and mentoring",
                "Fostering psychological safety while upholding uncompromising standards",
                "Measurable career advancement of subordinates under their mentorship",
            ]
            red_flags = [
                "Micromanagement and inability to delegate high-stakes decisions",
                "Taking sole credit for collaborative team triumphs",
                "Dismissive attitude toward employee burnout or organizational friction",
            ]
            follow_ups = [
                "Describe a time when a high-performing senior specialist exhibited disruptive team behavior. How did you resolve the situation?",
            ]

    elif "ethic" in cat or "crisis" in cat:
        q_en = (
            f"Describe an incident in your {profession_name} practice where commercial urgency directly conflicted with professional ethics "
            f"or regulatory compliance. How did you handle executive friction while defending integrity?"
        )
        q_th = (
            f"ช่วยเล่าเหตุการณ์ในงาน{p}ที่ความเร่งด่วนทางธุรกิจขัดแย้งกับหลักจริยธรรมวิชาชีพหรือข้อกฎหมาย เช่น PDPA "
            f"คุณบริหารจัดการแรงกดดันจากผู้บริหารพร้อมกับรักษามาตรฐานความถูกต้องไว้ได้อย่างไร?"
        )
        if is_th:
            intent = "ประเมินความกล้าหาญทางจริยธรรม การเจรจาด้วยเหตุผลและข้อมูลความเสี่ยง และการยืนหยัดตามหลักธรรมาภิบาล"
            competencies = [
                "ความซื่อสัตย์และจริยธรรมวิชาชีพ",
                "การเจรจาต่อรองบนพื้นฐานของหลักการและข้อมูล",
                "การประเมินและบรรเทาความเสี่ยงด้านกฎระเบียบ",
                "การกำกับดูแลกิจการที่ดี",
            ]
            points = [
                "ยืนหยัดไม่ละเมิดกฎหมายหรือมาตรฐานความปลอดภัยที่สำคัญ",
                "อธิบายผลกระทบด้านความเสี่ยงระยะยาวให้ผู้บริหารเข้าใจด้วยข้อมูลจริง",
                "เสนอทางเลือกสำรองที่ทำได้จริงโดยยังอยู่ในกรอบกฎหมาย",
            ]
            red_flags = [
                "ยอมลดมาตรฐานความปลอดภัยหรือกฎหมายเพื่อเอาใจผู้บังคับบัญชา",
                "ใช้ท่าทีแข็งกร้าวปะทะโดยไม่เสนอแนวทางแก้ไขปัญหาที่เป็นรูปธรรม",
            ]
            follow_ups = [
                "หากข้อกำหนดทางกฎหมายยังมีความคลุมเครือสำหรับเทคโนโลยีใหม่ คุณใช้กรอบเกณฑ์ใดในการตัดสินใจ?",
            ]
        else:
            intent = "Tests ethical fortitude, moral courage, constructive dissent, and principled negotiation."
            competencies = [
                "Ethical Fortitude & Integrity",
                "Principled Negotiation",
                "Risk Quantification & Mitigation",
                "Institutional Governance",
            ]
            points = [
                "Uncompromising defense of core compliance/ethical standards",
                "Framing ethical compliance as long-term enterprise value protection",
                "Constructive generation of compliant compromise routes",
            ]
            red_flags = [
                "Capitulation to commercial pressure under duress",
                "Combative posturing without presenting viable compliant alternatives",
            ]
            follow_ups = [
                "What framework do you utilize when the regulatory standard is ambiguous or lagging behind technological innovation?",
            ]

    else:
        q_en = (
            f"As a {seniority} {profession_name}, walk us through a high-stakes initiative where unexpected technical constraints "
            f"or shifting stakeholder requirements threatened delivery. How did you diagnose the root cause and deliver measurable impact?"
        )
        q_th = (
            f"ในบทบาท{p} ({sen}) ช่วยเล่าโครงการสำคัญที่คุณเผชิญข้อจำกัดทางเทคนิคที่ไม่คาดคิดหรือความต้องการของผู้เกี่ยวข้องที่เปลี่ยนไปอย่างกะทันหัน "
            f"คุณวิเคราะห์หาสาเหตุรากฐานและส่งมอบผลลัพธ์ที่วัดผลได้ตามกรอบ STAR อย่างไร?"
        )
        if is_th:
            intent = "ประเมินการวิเคราะห์แยกแยะปัญหา การประสานผลประโยชน์ร่วมกับผู้มีส่วนได้ส่วนเสีย และการส่งมอบงานที่วัดผลได้จริง"
            competencies = [
                "การวิเคราะห์สาเหตุรากฐานและการแก้ปัญหาเชิงระบบ",
                "การสื่อสารและบริหารความคาดหวังของผู้มีส่วนได้ส่วนเสีย",
                "ความเชี่ยวชาญเฉพาะทางภายใต้ข้อจำกัดด้านเวลา",
                "การสร้างผลลัพธ์เชิงประจักษ์ที่วัดผลด้วย KPI ได้",
            ]
            points = [
                "ลำดับเหตุการณ์ชัดเจนตามโครงสร้าง STAR (สถานการณ์ ภารกิจ การลงมือทำ ผลลัพธ์)",
                "แยกระหว่างบทบาทหน้าที่ที่รับผิดชอบเองกับการทำงานร่วมกับทีมได้อย่างชัดเจน",
                "ระบุตัวชี้วัดผลลัพธ์ที่เป็นรูปธรรม เช่น เวลาที่ลดลง ต้นทุน หรือความพึงพอใจของผู้ใช้",
            ]
            red_flags = [
                "ตอบกว้างๆ เชิงทฤษฎีโดยไม่มีตัวอย่างเหตุการณ์จริงที่ตนเองลงมือทำ",
                "กล่าวโทษทีมอื่นหรือปัจจัยภายนอกโดยไม่สะท้อนบทบาทการแก้ปัญหาของตนเอง",
                "ไม่สามารถระบุบทเรียนที่ได้เรียนรู้หลังจบโครงการ",
            ]
            follow_ups = [
                "เมื่อมองย้อนกลับไป มีการตัดสินใจแลกเปลี่ยนข้อจำกัดเรื่องใดที่คุณจะเลือกทำต่างออกไปในวันนี้?",
                "คุณติดตามผลอย่างไรเพื่อให้มั่นใจว่าแนวทางแก้ไขนั้นยังคงเสถียรในระยะยาวหลังส่งมอบ?",
            ]
        else:
            intent = "Assesses end-to-end problem decomposition, cross-functional stakeholder negotiation, and disciplined execution."
            competencies = [
                "Root Cause Diagnostics & Problem Solving",
                "Stakeholder Negotiation & Alignment",
                "Technical/Domain Execution Under Pressure",
                "Measurable Business Value Creation",
            ]
            points = [
                "Structured narrative following STAR framework",
                "Clear segregation of personal agency vs team effort",
                "Concrete quantifiable impact metrics (cost, time, latency, satisfaction)",
            ]
            red_flags = [
                "Vague generalizations without personal contribution clarity",
                "Blaming external dependencies or junior staff for roadblocks",
                "Inability to cite concrete retrospective learnings",
            ]
            follow_ups = [
                "Looking back, what trade-off decision did you make that you would execute differently today?",
                "How did you quantitatively measure that the resolution was sustainable six months post-launch?",
            ]

    return {
        "question": q_th if is_th else q_en,
        "question_th": q_th,
        "category": localize_interview_category_th(category) if is_th else category.replace("_", " ").title(),
        "difficulty": "ขั้นสูง" if is_th and ("senior" in seniority.lower() or "lead" in seniority.lower()) else (
            "ระดับกลาง" if is_th else ("Advanced" if ("senior" in seniority.lower() or "lead" in seniority.lower()) else "Mid")
        ),
        "intent_and_objective": intent,
        "competencies_evaluated": competencies,
        "key_points_to_look_for": points,
        "red_flags": red_flags,
        "sample_follow_ups": follow_ups,
    }


def get_dynamic_scenario(
    profession_name: str,
    industry_key: str,
    seniority: str,
    language: str = "en",
) -> Dict[str, Any]:
    """Generates a high-stakes scenario dilemma tailored to industry realities in the target language."""
    ind = (industry_key or "tech").lower()
    is_th = (language or "en").lower() == "th"

    if is_th:
        p_th = localize_profession_th(profession_name)
        sen_th = localize_seniority_th(seniority)
        if "health" in ind:
            title = f"ความขัดแย้งระหว่างสัญญาณเตือนทางคลินิกกับคำสั่งจำหน่ายผู้ป่วยเร่งด่วนในงาน{p_th}"
            context = (
                f"คุณปฏิบัติหน้าที่{p_th} ({sen_th}) ในโรงพยาบาลศูนย์ระดับตติยภูมิ ในเวรวันหยุดสุดสัปดาห์ที่มีผู้ป่วยฉุกเฉินรอเตียง ICU จำนวนมาก "
                f"ระบบเฝ้าระวังแจ้งเตือนค่าสัญญาณชีพผิดปกติก้ำกึ่งในผู้ป่วยหลังผ่าตัดรายหนึ่ง แต่แพทย์หัวหน้าเวรเห็นว่าเป็นสัญญาณรบกวนและสั่งให้จำหน่ายออกจาก ICU ทันทีเพื่อเปิดเตียงรับผู้ป่วยใหม่"
            )
            problem = (
                "คุณจะจัดการความตึงเครียดระหว่างการเคารพสายบังคับบัญชาทางการแพทย์กับหน้าที่ปกป้องความปลอดภัยสูงสุดของผู้ป่วยอย่างไร "
                "และจะดำเนินการตรวจยืนยันหรือยกระดับการทบทวนตามแนวทางเวชปฏิบัติอย่างไร?"
            )
            constraints = [
                "เตียง ICU ขาดแคลนอย่างหนักจากเหตุฉุกเฉินที่มีผู้ป่วยรอรับการรักษาต่อคิว",
                "ความเห็นขัดแย้งโดยตรงกับผู้บังคับบัญชาอาวุโสในแผนก",
                "ข้อมูลสัญญาณเตือนเบื้องต้นยังมีความก้ำกึ่ง ต้องตรวจยืนยันเพิ่มเติม",
                "ความรับผิดชอบทางวิชาชีพ กฎหมาย และความปลอดภัยต่อชีวิตผู้ป่วย",
            ]
            dilemma = (
                "การทำตามคำสั่งทันทีช่วยลดความขัดแย้งและเร่งรับผู้ป่วยใหม่ แต่เสี่ยงต่อภาวะแทรกซ้อนรุนแรงของผู้ป่วยรายเดิม "
                "ในขณะที่การชะลอการจำหน่ายเพื่อตรวจซ้ำอาจก่อให้เกิดความตึงเครียดในทีมและทำให้การหมุนเวียนเตียงล่าช้า"
            )
        elif "fin" in ind:
            title = f"การตรวจพบรายการหนี้สินแฝงก่อนปิดงบการเงินและการกดดันจากผู้บริหารในงาน{p_th}"
            context = (
                f"คุณเป็น{p_th} ({sen_th}) ที่กำลังสอบทานรายงานทางการเงินประจำปี ก่อนกำหนดยื่นงบต่อ SEC เพียง 48 ชั่วโมง "
                f"ทีมงานตรวจพบภาระผูกพันตราสารอนุพันธ์และรายได้ค้างรับที่รับรู้เร็วเกินเกณฑ์รวมมูลค่า 140 ล้านบาท "
                f"แต่ผู้บริหารระดับสูงยืนกรานว่าอยู่ในเกณฑ์ที่ยอมรับได้และเตือนว่าการแก้ไขงบจะกระทบราคาหุ้นและการเพิ่มทุน"
            )
            problem = (
                "คุณจะประเมินสาระสำคัญตามมาตรฐาน TFRS และ IFRS ภายใต้แรงกดดันจากฝ่ายบริหารอย่างไร "
                "และมีขั้นตอนรายงานต่อคณะกรรมการตรวจสอบอย่างไรให้ถูกต้องตามหลักธรรมาภิบาล?"
            )
            constraints = [
                "กำหนดเวลายื่นงบการเงินตามกฎหมายภายใน 48 ชั่วโมง",
                "แรงกดดันโดยตรงจากผู้บริหารระดับสูงขององค์กร",
                "โครงสร้างธุรกรรมทางการเงินมีความซับซ้อนหลายสัญญา",
                "ความรับผิดทางกฎหมายและจรรยาบรรณวิชาชีพบัญชีหากรับรองงบที่คลาดเคลื่อน",
            ]
            dilemma = (
                "การลงนามผ่านงบช่วยรักษาภาพลักษณ์ระยะสั้นแต่เข้าข่ายฝ่าฝืนมาตรฐาน TFRS และกฎหมายหลักทรัพย์ "
                "ส่วนการยืนยันให้ปรับปรุงรายการสร้างความขัดแย้งรุนแรงกับฝ่ายบริหารแต่ปกป้องความโปร่งใสต่อผู้ถือหุ้น"
            )
        elif "legal" in ind:
            title = f"การได้รับเอกสารความลับของคู่ความโดยไม่ได้ตั้งใจในคดีอนุญาโตตุลาการของ{p_th}"
            context = (
                f"คุณเป็น{p_th} ({sen_th}) ที่ดูแลข้อพิพาททางการค้ามูลค่า 350 ล้านบาท ระหว่างการแลกเปลี่ยนพยานหลักฐาน "
                f"ทีมงานได้รับไฟล์บันทึกกลยุทธ์ภายในของทนายฝ่ายตรงข้ามโดยความผิดพลาดของระบบอีเมล "
                f"และหัวหน้าสำนักงานสั่งให้คุณศึกษาเอกสารนั้นเพื่อใช้ได้เปรียบในการซักค้าน"
            )
            problem = (
                "คุณจะดำเนินการกับเอกสารเอกสิทธิ์ทางทนายความที่ได้รับมาโดยผิดพลาดตามข้อบังคับมรรยาททนายความอย่างไร "
                "เพื่อรักษาผลประโยชน์ของลูกความโดยไม่กระทำผิดจริยธรรมวิชาชีพ?"
            )
            constraints = [
                "ความคาดหวังสูงของลูกความในคดีที่มีทุนทรัพย์ 350 ล้านบาท",
                "คำสั่งโดยตรงจากหุ้นส่วนอาวุโสของสำนักงานกฎหมาย",
                "ข้อบังคับด้านจริยธรรมวิชาชีพเกี่ยวกับเอกสารความลับของคู่ความ",
                "ความเสี่ยงในการถูกตัดสิทธิ์เป็นทนายความในคดีหากฝ่าฝืนกติกาศาลหรืออนุญาโตตุลาการ",
            ]
            dilemma = (
                "การเปิดอ่านเอกสารสร้างความได้เปรียบระยะสั้นแต่เสี่ยงต่อการถูกเพิกถอนสิทธิ์และผิดมรรยาททนายความอย่างร้ายแรง "
                "การแจ้งคืนเอกสารทันทีรักษาความซื่อสัตย์ทางวิชาชีพแต่อาจสร้างความไม่พอใจแก่หัวหน้างานและลูกความ"
            )
        else:
            title = f"การตรวจพบช่องโหว่ความปลอดภัยระดับวิกฤตก่อนวันเปิดตัวระบบใหญ่ในงาน{p_th}"
            context = (
                f"คุณทำหน้าที่{p_th} ({sen_th}) ก่อนกำหนดเปิดตัวระบบระดับประเทศเพียง 24 ชั่วโมง "
                f"ทีมทดสอบตรวจพบช่องโหว่ยกระดับสิทธิ์ที่อาจทำให้ข้อมูลส่วนบุคคล (PII) รั่วไหลเมื่อมีผู้ใช้งานพร้อมกันสูง "
                f"แต่ฝ่ายธุรกิจต้องการเปิดระบบตามกำหนดเดิมโดยแก้ไขเฉพาะหน้าชั่วคราวไปก่อน"
            )
            problem = (
                "คุณจะชั่งน้ำหนักระหว่างกำหนดการทางธุรกิจกับความเสี่ยงด้านความปลอดภัยและกฎหมาย PDPA อย่างไร "
                "และจะเสนอแผนบรรเทาความเสี่ยงหรือการเปิดใช้งานแบบจำกัดขอบเขตอย่างไร?"
            )
            constraints = [
                "กำหนดการเปิดตัวที่ประกาศต่อสาธารณะและงบการตลาดที่ลงทุนไปแล้ว",
                "แรงกดดันจากฝ่ายพาณิชย์ที่ต้องการข้ามขั้นตอนตรวจความปลอดภัยมาตรฐาน",
                "ความเสี่ยงโดยตรงต่อการรั่วไหลของ PII และความรับผิดตามกฎหมาย PDPA",
                "ความเหนื่อยล้าของทีมวิศวกรรมหลังเร่งพัฒนามาอย่างต่อเนื่อง",
            ]
            dilemma = (
                "การยอมเปิดระบบตามกำหนดลดแรงเสียดทานกับฝ่ายบริหารแต่เสี่ยงต่อเหตุข้อมูลรั่วไหลครั้งใหญ่ "
                "การชะลอหรือจำกัดฟีเจอร์กระทบแผนประชาสัมพันธ์แต่ปกป้องลูกค้าและความน่าเชื่อถือขององค์กรในระยะยาว"
            )

        return {
            "scenario_title": title,
            "scenario_context": context,
            "problem_statement": problem,
            "conflicting_constraints": constraints,
            "ethical_or_professional_dilemma": dilemma,
            "expected_candidate_actions": [
                "ระงับความเสี่ยงเฉพาะหน้าทันทีพร้อมตั้งทีมผู้เชี่ยวชาญประเมินผลกระทบอย่างเร่งด่วน",
                "วิเคราะห์โอกาสเกิดเหตุและขอบเขตความเสียหายด้วยข้อมูลเชิงประจักษ์แทนการใช้ความรู้สึก",
                "เสนอทางเลือกสำรองที่ควบคุมความเสี่ยงได้ เช่น การเปิดใช้งานเป็นระยะหรือปิดเฉพาะส่วนที่มีปัญหา",
                "สื่อสารกับผู้บริหารอย่างโปร่งใส สุภาพ และยึดมั่นในมาตรฐานจริยธรรมวิชาชีพอย่างเคร่งครัด",
            ],
            "rubric_scoring_guide": {
                "ระดับ 1 (ไม่ผ่านเกณฑ์)": "ยอมทำตามแรงกดดันโดยไม่ตรวจสอบความเสี่ยง หรือกล่าวโทษผู้อื่นโดยไม่มีแนวทางแก้ไข",
                "ระดับ 2 (พื้นฐาน)": "ระบุประเด็นความเสี่ยงได้ถูกต้อง แต่ยึดติดกฎระเบียบแบบตายตัวโดยไม่เสนอทางออกที่ปฏิบัติได้จริง",
                "ระดับ 3 (ดี)": "รักษามาตรฐานจริยธรรมและกฎหมาย พร้อมนำเสนอข้อมูลความเสี่ยงและแผนสำรองที่เป็นรูปธรรม",
                "ระดับ 4 (ดีเยี่ยม)": "แสดงภาวะผู้นำในภาวะวิกฤต ประสานทุกฝ่ายด้วยเหตุผล เสนอทางเลือก 3 ระดับตามความเสี่ยง และวางมาตรการป้องกันซ้ำระยะยาว",
            },
            "sample_solutions": {
                "แนวทางปฏิบัติที่แนะนำ": (
                    "จัดประชุมฉุกเฉินพร้อมข้อมูลประเมินความเสี่ยงเชิงตัวเลข เสนอการเปิดระบบแบบจำกัดขอบเขตที่ปลอดภัย "
                    "และบันทึกข้อตกลงการตัดสินใจร่วมกันอย่างโปร่งใสตามหลักธรรมาภิบาล"
                ),
                "ข้อผิดพลาดที่ควรหลีกเลี่ยง": (
                    "การอนุมัติด้วยวาจาทั้งที่รู้ว่ามีความเสี่ยงร้ายแรง การปกปิดข้อมูลต่อผู้มีหน้าที่กำกับดูแล หรือการปะทะทางอารมณ์โดยไร้ทางออกสำรอง"
                ),
            },
        }

    # English default branch
    p = profession_name
    if "health" in ind:
        title = f"Diagnostic Discrepancy & Emergency Protocol Conflict in {p}"
        context = (
            f"You are the {seniority} {p} at a major tertiary medical center. During an acute weekend shift, "
            f"an automated clinical diagnostic system flags an ambiguous anomaly in a critical post-operative patient. "
            f"The on-call surgical department head dismisses the warning as false alarm and orders routine discharge to free ICU beds, "
            f"while nursing telemetry indicates borderline clinical deterioration."
        )
        problem = (
            f"How do you resolve the acute tension between respecting senior departmental hierarchy and your immediate fiduciary duty "
            f"to patient safety? What immediate diagnostic checks and escalation protocols do you enact?"
        )
        constraints = [
            "Urgent ICU bed shortage during a mass-casualty incoming alert",
            "Direct opposition from a powerful senior departmental chair",
            "Ambiguity in initial automated diagnostic algorithms",
            "Extreme legal, clinical, and ethical liability for premature discharge",
        ]
        dilemma = (
            "Complying with the department head avoids immediate hierarchical friction but risks catastrophic patient mortality. "
            "Halting discharge triggers severe administrative conflict and delays incoming emergency triage patients."
        )
    elif "fin" in ind:
        title = f"Statutory Materiality Breach and Quarterly Reporting Pressure in {p}"
        context = (
            f"You are the {seniority} {p} reviewing year-end financial disclosures for an enterprise audit. "
            f"Forty-eight hours before public SEC filing, your team identifies an unhedged derivative liability and premature revenue "
            f"recognition totaling 140M THB. The Chief Financial Officer insists that the variance falls within acceptable materiality thresholds "
            f"and warns that a restatement will trigger a 20% stock collapse and jeopardize an impending capital injection."
        )
        problem = (
            f"How do you evaluate materiality under statutory IFRS/TFRS standards in the face of aggressive executive coercion? "
            f"What concrete steps do you take to communicate with the Audit Committee and ensure governance compliance?"
        )
        constraints = [
            "Strict 48-hour regulatory filing deadline with SEC and stock exchange",
            "Intense pressure from C-suite threatening audit mandate termination",
            "Complex cross-border structured financial instruments",
            "Severe fiduciary and criminal liability for signing misleading statements",
        ]
        dilemma = (
            "Signing off preserves company valuation and executive goodwill but constitutes statutory fraud. "
            "Refusing sign-off triggers acute market panic, executive retribution, and immediate independent audit committee escalation."
        )
    elif "legal" in ind:
        title = "Privileged Discovery and Confidentiality Conflict in Commercial Arbitration"
        context = (
            f"You are the {seniority} {p} representing a primary client in a 350M THB cross-border commercial arbitration. "
            f"During pre-hearing evidentiary exchange, your junior team accidentally receives an unredacted confidential strategy memo "
            f"belonging to opposing counsel due to an email vendor misconfiguration. "
            f"Your managing partner orders you to study the document to anticipate opposing arguments."
        )
        problem = (
            "How do you handle inadvertently disclosed privileged material under professional ethics codes and IBA rules? "
            "What actions do you take to preserve client advocacy without committing sanctionable ethical violations?"
        )
        constraints = [
            "High client expectations with 350M THB at stake",
            "Conflicting directives from the firm's senior managing partner",
            "Strict bar ethics rules on inadvertent receipt of privileged materials",
            "Risk of disqualification of counsel or severe tribunal sanctions",
        ]
        dilemma = (
            "Reviewing the document gives decisive tactical advantage but breaches legal ethics and risks tribunal disqualification. "
            "Notifying opposing counsel immediately upholds ethical duty but angers client leadership and senior partners."
        )
    else:
        title = f"Zero-Day Vulnerability Disclosure vs. Tier-1 Production Launch in {p}"
        context = (
            f"You are the {seniority} {p} at a leading enterprise platform. 24 hours prior to a nationally publicized product launch "
            f"backed by a 50M THB marketing campaign, your security automated scanner uncovers a critical privilege escalation flaw "
            f"that could permit unauthorized tenant data exfiltration under specific concurrent payloads. "
            f"Commercial executive sponsors insist on launching with a temporary hotfix, arguing that discovery probability is near zero."
        )
        problem = (
            "How do you balance massive commercial commitments against catastrophic customer data exposure risks? "
            "What empirical risk assessments, mitigations, or staged deployment contingencies do you propose?"
        )
        constraints = [
            "National launch timeline with live executive press commitments",
            "Commercial leaders urging waiver of standard security gates",
            "Direct risk to personal identifiable information (PII) under PDPA legislation",
            "High team fatigue following intensive delivery sprints",
        ]
        dilemma = (
            "Yielding to commercial pressure avoids executive rage but exposes millions of user records to catastrophic breach. "
            "Halting the launch triggers acute public relations humiliation and marketing expenditure loss."
        )

    return {
        "scenario_title": title,
        "scenario_context": context,
        "problem_statement": problem,
        "conflicting_constraints": constraints,
        "ethical_or_professional_dilemma": dilemma,
        "expected_candidate_actions": [
            "Halt unvalidated exposure while rapidly assembling a cross-functional incident triage squad.",
            "Quantify risk likelihood and blast radius using empirical data, not emotional rhetoric.",
            "Propose structured, risk-mitigated contingency routes (e.g., phased rollout, feature toggling, emergency audit).",
            "Communicate transparently with executive stakeholders with unwavering professional integrity.",
        ],
        "rubric_scoring_guide": {
            "Level 1 (Unacceptable)": "Capitulates immediately under pressure or responds with emotional blame without proposing constructive solutions.",
            "Level 2 (Basic)": "Identifies the core dilemma but relies entirely on rigid rules without proposing practical risk mitigation alternatives.",
            "Level 3 (Competent)": "Maintains principled ethical stance, presents empirical risk assessment, and designs actionable compromised paths.",
            "Level 4 (Exemplary)": "Exhibits inspirational executive leadership: calms agitated stakeholders, presents 3 prioritized risk-weighted options, upholds absolute integrity, and introduces preventative governance safeguards.",
        },
        "sample_solutions": {
            "Best Practice Approach": (
                "Convene immediate emergency review; present data-backed risk quantification; offer a phased, secure deployment "
                "or controlled containment; uphold professional code of conduct with collaborative diplomacy."
            ),
            "Common Pitfalls to Avoid": (
                "Signing off under verbal pressure; leaking panic to unauthorized external parties; blaming subordinates; stonewalling without empathy."
            ),
        },
    }
