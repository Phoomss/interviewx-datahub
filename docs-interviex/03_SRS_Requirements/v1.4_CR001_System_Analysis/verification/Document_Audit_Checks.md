# Independent document checks — 2027-01-01

These are document-level computations, not product test results.

| Check | Actual | Result |
| --- | --- | --- |
| FR rows | 43 | MATCH |
| NFR rows | 24 | MATCH |
| RBAC rows | 33 | MATCH |
| RTM rows | 100 | MATCH |
| FR/NFR/RBAC IDs unique within each register | 43/24/33 | MATCH |
| RTM ID multiset equals FR+NFR+RBAC labeled keys | 100/100 | MATCH |
| Execution column PLANNED | 100/100 | MATCH |
| Source blob hashes | 31/31 | MATCH |
| Release inventory | 17+5+4+16+1=43 | MATCH |

## Raw RTM applicability labels

| Source label (unchanged) | Count |
| --- | --- |
| APPLICABLE IN R1 (Core Committed) | 48 |
| APPLICABLE IN R2 (Post Gate R1) | 12 |
| NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08) | 5 |
| APPLICABLE IN R3 (Post Gate R2) | 30 |
| NOT ACTIVATED — STRETCH BONUS | 1 |
| TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED | 4 |

Split labels represent distinct positive and negative checks; do not interpret 48 R1-labeled rows as all R1 coverage.

## FR07 and FR16 — actual source rows

- REVISED_FR_V1_4 row 27: FR07 | delivery: Core Committed (R1) + Planned Enhancement (R2) | activation/applicability: Always Active in R1; R2 Expansion after Gate R1
- REVISED_FR_V1_4 row 32: FR16 | delivery: Conditional Enhancement (R2 Voice) | activation/applicability: Voice Readiness Gate (VG-01..VG-08) & Formal Approval
- REVISED_RBAC_V1_4 row 17: FR07 | delivery: Planned Enhancement (R2) | activation/applicability: Gate R1 Passed (Deny in R1)
- REVISED_RBAC_V1_4 row 26: FR16 | delivery: Conditional Enhancement (R2 Voice) | activation/applicability: Voice Readiness Gate (VG-01..VG-08) & Approval (Deny-by-Default when Inactive)
- REVISED_RTM_V1_4 row 27: FR07 | delivery: Planned Enhancement (R2) | activation/applicability: APPLICABLE IN R2 (Post Gate R1)
- REVISED_RTM_V1_4 row 32: FR16 | delivery: Conditional Enhancement (R2 Voice) | activation/applicability: NOT ACTIVATED (Subject to Voice Readiness Gate VG-01..VG-08)
- REVISED_RTM_V1_4 row 84: FR07 (RBAC) | delivery: Planned Enhancement (R2) | activation/applicability: APPLICABLE IN R2 (Post Gate R1)
- REVISED_RTM_V1_4 row 93: FR16 (RBAC) | delivery: Conditional Enhancement (R2 Voice) | activation/applicability: TC-004 Deny Check: ACTIVE / R2-01 Positive: NOT ACTIVATED

Source inspection confirms source labels are preserved; see Findings register for proposed corrections. No comparison of actual runtime, Git code, or tests was made.
