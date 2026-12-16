import { describe, expect, it } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import React from "react";
import { BaseModelSelector } from "../components/training/BaseModelSelector";
import { modelRegistrySchema } from "./supported-models";

const model = {
  id: "scb10x/llama3.1-typhoon2-8b-instruct",
  label: "Typhoon 2 (8B) - แนะนำสำหรับภาษาไทย",
  tag: "ภาษาไทยธรรมชาติ ไม่ปนภาษาจีน",
  min_vram: "16GB (T4 / L4)",
  provider: "gpu" as const,
  method: "QLORA" as const,
};

describe("Base model selector", () => {
  it("renders registry names and the selected Thai and GPU badges", () => {
    const registry = modelRegistrySchema.parse({ default_base_model: model.id, models: [model] });
    const html = renderToStaticMarkup(React.createElement(BaseModelSelector, {
      value: registry.default_base_model, models: registry.models, cloudModels: [],
      onChange: () => {}, onRetry: () => {}, error: null,
    }));
    expect(html).toContain(model.label);
    expect(html).toContain(model.tag);
    expect(html).toContain(model.min_vram);
    expect(html).toContain(`value="${model.id}" selected=""`);
  });

  it("shows load failures and disables an empty selector", () => {
    const html = renderToStaticMarkup(React.createElement(BaseModelSelector, {
      value: "", models: [], cloudModels: [], onChange: () => {}, onRetry: () => {}, error: "โหลดไม่สำเร็จ",
    }));
    expect(html).toContain('disabled=""');
    expect(html).toContain('role="alert"');
    expect(html).toContain("ลองใหม่");
  });

  it("rejects registry responses whose default is missing", () => {
    expect(modelRegistrySchema.safeParse({ default_base_model: "missing", models: [model] }).success).toBe(false);
  });
});
