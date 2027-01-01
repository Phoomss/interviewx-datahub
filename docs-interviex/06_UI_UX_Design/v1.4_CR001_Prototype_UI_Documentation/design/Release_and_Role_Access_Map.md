## 2. ขอบเขต release และบทบาท

| Release | Requirement | Design disposition (approved intent; actual prototype unverified) |
|---|---|---|
| R1 Core | 17 FR | High-fidelity + clickable core และ minimum governance ตามสิทธิ์ + responsive + error/empty/denied; prototype review ไม่ใช่ runtime acceptance |
| R2 Planned | 5 FR + extension จาก R1 | Concept + IA + interaction spec / future frame map; แยกออกจาก R1 starting points |
| R2 Conditional Voice | 4 FR (FR05-V, FR05.1, FR10, FR16 เฉพาะ Voice/Mixed) + NFR18 | Concept only, gated development + separate release acceptance; Text portion ของ FR16 อยู่ใน R1 ตาม FR05 |
| R3 Planned | 16 FR | Commercial Sandbox + Research portal concept/spec, แยก role และ gate; ไม่มีธุรกรรมเงินจริงหรือ raw data |
| Stretch | FR15-M | Native Mobile future only; mobile web R1 ไม่ใช่ native app |

38 FR ตามแผนหลัก + 4 conditional + 1 stretch = 43; R1 17 + R2 5 + R3 16 = 38. 24 NFR, 33 RBAC, RTM 100 PLANNED. 11 active catalog UCs (UC12 legacy retained reference). Research validation remains open. Research recruitment/real data ใช้ institutional/IRB and consent gate.

| Actor | R1 | R2 | R3 |
|---|---|---|---|
| Guest | Landing/auth; no guest trial | UC01 limited trial after Cloud, no voice | plan info |
| Registered User | own profile, text, evidence, history, rights/appeal | difficulty, timing, examples, English feedback, radar; voice only if gate | own sandbox billing + contact opt-in |
| System Admin | minimum scoped audit, content via seed/Git PR, quota/DSR/appeal; raw answer only authorized case | full CMS, auto DSR + appeal queue UI; cloud budget with permissions split | not Finance/Research by default |
| Finance Admin | deny | deny | finance sandbox versioning/refund approval/KPI |
| Researcher | portal locked; assigned deidentified review offline separately | portal locked | scoped export, audit; no raw voice |
| DataHub | offline internal; no user production DB/API | same | same |

All actions: server-authoritative role + ownership + release + purpose/consent + entitlement where applicable. Deny-by-default; UI hidden/disabled is not an authorization guarantee.



**Critical precedence:** FR07 basic R1 even if RBAC/RTM metadata R2; advanced R2. FR16 Text per FR05 R1; block Voice/Mixed at both UI and server until separate authorization and release acceptance. TC-004 remains negative; R2-01 positive not activated. No role inherits another role. See 33 original role rows in register.
