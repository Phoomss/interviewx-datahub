import { describe, expect, it } from "bun:test";
import {
  INTERVIEW_12_QUALITY_DIMENSIONS,
  EXPERT_REVIEW_7_CRITERIA,
  classifyRoleScope,
  passesNfr02Gate,
} from "../domain-scope";

describe("Single Job Domain Scope & NFR02 Helpers", () => {
  it("classifies Wave 1, Wave 1.5, Future, and Deferred roles accurately", () => {
    expect(classifyRoleScope("frontend_developer")).toBe("ACTIVE_MVP_WAVE_1");
    expect(classifyRoleScope("backend_developer")).toBe("ACTIVE_MVP_WAVE_1");
    expect(classifyRoleScope("qa_software_tester")).toBe("WAVE_1_5_PLANNED");
    expect(classifyRoleScope("it_support")).toBe("FUTURE_DOMAIN");
    expect(classifyRoleScope("physician")).toBe("DEFERRED_NON_IT");
  });

  it("defines all 12 quality dimensions and 7 expert review criteria", () => {
    expect(INTERVIEW_12_QUALITY_DIMENSIONS).toHaveLength(12);
    expect(EXPERT_REVIEW_7_CRITERIA).toHaveLength(7);
  });

  it("enforces NFR02 minimum correlation >= 0.70 and MAE <= 15", () => {
    expect(passesNfr02Gate(0.72, 10)).toBe(true);
    expect(passesNfr02Gate(0.68, 10)).toBe(false);
    expect(passesNfr02Gate(0.85, 18)).toBe(false);
    expect(passesNfr02Gate(null, 5)).toBe(false);
  });
});
