# Design system and responsive specification

Reuse current Figma brand and final shared foundations registry. Actual metadata shows 32 direct section groups. The following component and token contract is approved design direction, not audited values or complete library. No new color/font values asserted.

| Foundation | Specification | Validation |
| --- | --- | --- |
| Color/theme | Semantic surface, text, muted, border, primary, danger, warning, success, focus; light/dark candidate; solid fallback to glass | Check actual token values/contrast against current registry; AA contrast |
| Typography | Thai-first readable hierarchy with technical English, support mixed scripts, labels and long feedback wrap | Verify actual fonts/styles/line heights in Figma and 200% zoom |
| Space/layout | Responsive web: 360–767 mobile, 768–1279 tablet, ≥1280 desktop; reflow tables/cards/nav | 360/390/768/1024/1280/1440 review; no horizontal overflow except valid scoped table |
| Motion | Restrained transitions, reduced-motion alternative, no motion-only status | Verify pause/keyboard/reduced motion |
| Form controls | Default/hover/focus/disabled/error/success/loading; visible label, hint, error association | Keyboard, focus and screen-reader behavior; no color-only cue |
| Buttons | Primary/secondary/destructive/quiet, disabled vs pending; no duplicate action | Prevent repeat; server idempotency |
| Feedback | Inline status, toast, banner, empty, loading, error, denied, retry, offline | Accessible announcement; server-confirmed states |
| Data display | Rubric dimension card, evidence quote, version, null/N/A vs 0, history table and filters | No fake data or progress; label sample fixtures |
| Nav/dialog | Role-scoped nav, account/privacy, dialog focus return and cancel, safe route fallback | Keyboard/escape, restore focus, no permission by hiding |
| Admin | Read-only audit, permissions, approval status, safe redaction, quota edit confirmation | No full CMS R1; actual mobile and delegated scope pending |
