import { describe, expect, it } from 'bun:test';
import { renderToStaticMarkup } from 'react-dom/server';
import { evidenceBadgeMeta, formatOptionalValue } from './stage5-showcase';
import { TrainingLossChart } from '../components/showcase/TrainingLossChart';
import { DatasetSplitChart } from '../components/showcase/DatasetSplitChart';
import { CommitteeDemoMode } from '../components/showcase/CommitteeDemoMode';

describe('Stage 5 Research Showcase & Committee Demo frontend components', () => {
  it('classifies mock, verified real, unverified real, and failed evidence distinctly', () => {
    expect(evidenceBadgeMeta('VERIFIED_REAL_EVIDENCE', false).label).toBe('VERIFIED REAL EVIDENCE');
    expect(evidenceBadgeMeta('MOCK_UNVERIFIED', true).label).toBe('MOCK / UNVERIFIED');
    expect(evidenceBadgeMeta('REAL_UNVERIFIED', false).label).toContain('INCOMPLETE');
    expect(evidenceBadgeMeta('FAILED_OR_INVALID', false).label).toContain('FAILED');
    expect(formatOptionalValue(null, 'ms')).toBe('UNAVAILABLE');
    expect(formatOptionalValue(42, 'ms')).toBe('42 ms');
  });

  it('renders honest empty state and recorded raw steps in TrainingLossChart without fabricating data', () => {
    const emptyHtml = renderToStaticMarkup(<TrainingLossChart title="Dry Run" steps={[]} isMock={true} />);
    expect(emptyHtml).toContain('UNAVAILABLE');
    expect(emptyHtml).toContain('never fabricated');

    const curveHtml = renderToStaticMarkup(
      <TrainingLossChart
        title="QLoRA Run"
        steps={[
          { step: 1, epoch: 1, train_loss: 0.72, eval_loss: 0.68 },
          { step: 2, epoch: 2, train_loss: 0.45, eval_loss: 0.41 },
        ]}
        isMock={false}
      />,
    );
    expect(curveHtml).toContain('<svg');
    expect(curveHtml).toContain('n=2 logged step(s)');
    expect(curveHtml).toContain('diagnostic only');
  });

  it('displays actual frozen split ratios in DatasetSplitChart (never hardcodes 80/10/10)', () => {
    const html = renderToStaticMarkup(
      <DatasetSplitChart
        exportName="custom-60-20-20"
        datasetVersion="v2"
        freezeStatus="FROZEN"
        train={6}
        val={2}
        test={2}
        syntheticRecords={8}
        authenticRecords={2}
      />,
    );
    expect(html).toContain('60%');
    expect(html).toContain('20%');
    expect(html).toContain('n=10');
  });

  it('keeps persistent mode banner visible in CommitteeDemoMode for both real and demonstration modes', () => {
    const demoHtml = renderToStaticMarkup(
      <CommitteeDemoMode
        mode="demo"
        demoData={{ contract_version: '1.0.0', retrieved_at: '2026-12-20T00:00:00Z', sections: { overview: { summary: {} } } }}
        onExit={() => {}}
      />,
    );
    expect(demoHtml).toContain('DEMONSTRATION FIXTURE MODE');
    expect(demoHtml).toContain('NOT VERIFIED SCIENTIFIC RESULTS');
    expect(demoHtml).toContain('Section 1 of 14');

    const realHtml = renderToStaticMarkup(
      <CommitteeDemoMode
        mode="real"
        demoData={{ contract_version: '1.0.0', retrieved_at: '2026-12-20T00:00:00Z', sections: { overview: { summary: {} } } }}
        onExit={() => {}}
      />,
    );
    expect(realHtml).toContain('REAL EVIDENCE MODE');
    expect(realHtml).toContain('MOCK RESULTS EXCLUDED');
  });
});
