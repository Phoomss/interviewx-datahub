import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import {
  formatImprovementDelta,
  formatMetricValue,
  formatRatePercent,
} from './stage4-evaluation';
import { MetricComparisonChart } from '../components/evaluation/MetricComparisonChart';

describe('Stage 4 Evaluation & Benchmark frontend helpers and charts', () => {
  it('never substitutes 0 for unavailable metrics or zero-denominator percentages', () => {
    expect(formatMetricValue(null, 'ms')).toBe('UNAVAILABLE');
    expect(formatMetricValue(undefined, 'tok/s')).toBe('UNAVAILABLE');
    expect(formatMetricValue(Number.NaN, 'ms')).toBe('UNAVAILABLE');
    expect(formatMetricValue(123.456, 'ms', 1)).toBe('123.5 ms');
    expect(formatRatePercent(null)).toBe('UNAVAILABLE');
    expect(formatRatePercent(0.85)).toBe('85.0%');

    expect(
      formatImprovementDelta({
        status: 'COMPUTED',
        improvement: 0.5,
        percentage_point_change: 50,
        percentage_change: null,
        unit: 'rate',
      }),
    ).toBe('+50.0 pp (pct N/A: base=0)');
    expect(
      formatImprovementDelta({ status: 'UNAVAILABLE', reason: 'Missing base value' }),
    ).toContain('UNAVAILABLE');
  });

  it('renders empty state when no benchmark items are provided', () => {
    const html = renderToStaticMarkup(<MetricComparisonChart items={[]} />);
    expect(html).toContain('No benchmark model results available');
  });

  it('distinguishes MOCK execution, renders sample counts, units, and base vs fine-tuned deltas', () => {
    const html = renderToStaticMarkup(
      <MetricComparisonChart
        items={[
          {
            label: 'Base Typhoon',
            modelId: 'scb10x/llama3.1-typhoon2-8b-instruct',
            variant: 'base',
            status: 'MOCK_COMPLETED',
            isMock: true,
            sampleCount: 5,
            meanRubricScore: 7.4,
            jsonValidityRate: 0.8,
            successRate: 1.0,
            meanLatencyMs: 140,
            p95LatencyMs: 180,
            tokensPerSecond: 120,
          },
          {
            label: 'FT Typhoon',
            modelId: 'scb10x/llama3.1-typhoon2-8b-instruct',
            variant: 'fine_tuned',
            status: 'MOCK_COMPLETED',
            isMock: true,
            sampleCount: 5,
            meanRubricScore: 8.6,
            jsonValidityRate: 1.0,
            successRate: 1.0,
            meanLatencyMs: 95,
            p95LatencyMs: 110,
            tokensPerSecond: 180,
          },
        ]}
        baseVsFineTuned={{
          comparable_conditions: false,
          comparability_warnings: ['Quantization differs'],
          quality_deltas: [
            {
              metric: 'mean_rubric_score',
              status: 'COMPUTED',
              base_value: 7.4,
              fine_tuned_value: 8.6,
              improvement: 1.2,
              percentage_change: 16.2,
              unit: 'score',
            },
          ],
          performance_deltas: [],
          training_diagnostics_note: 'Training loss is diagnostic only.',
        }}
      />,
    );
    expect(html).toContain('MOCK EXECUTION');
    expect(html).toContain('n=5');
    expect(html).toContain('Quantization differs');
    expect(html).toContain('Base vs Fine-Tuned Improvement Summary');
    expect(html).toContain('Training loss is diagnostic only.');
  });
});
