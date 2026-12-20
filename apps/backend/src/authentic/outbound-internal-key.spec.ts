import { describe, it, expect, mock } from 'bun:test';
import { AuthenticDiversityService } from './authentic-diversity.service';
import { AuthenticLanguageQualityService } from './authentic-language-quality.service';
import { AuthenticSemanticQualityService } from './authentic-semantic-quality.service';
import { AuthenticSimilarityService } from './authentic-similarity.service';
import { AuthenticSyncWorkerService } from './authentic-sync-worker.service';
import { DocumentsService } from '../documents/documents.service';
import { SyntheticService } from '../synthetic/synthetic.service';

describe('outbound internal authentication', () => {
  for (const Service of [AuthenticDiversityService, AuthenticLanguageQualityService,
    AuthenticSemanticQualityService, AuthenticSimilarityService, AuthenticSyncWorkerService,
    DocumentsService, SyntheticService]) {
    for (const value of [undefined, '', ' \t\n']) {
      it(`${Service.name} rejects ${JSON.stringify(value)} without transport`, () => {
        const service = Object.create(Service.prototype);
        service.config = { get: mock(() => value) };
        expect(() => service.getInternalServiceKey()).toThrow('must be configured');
      });
    }
    it(`${Service.name} retains the explicit configured key`, () => {
      const service = Object.create(Service.prototype);
      service.config = { get: mock(() => 'stage3b-outbound-test-only') };
      expect(service.getInternalServiceKey()).toBe('stage3b-outbound-test-only');
    });
  }
  it('places the explicit credential in the outbound header', async () => {
    const service = Object.create(AuthenticDiversityService.prototype);
    service.config = { get: (key: string, fallback: string) => key === 'INTERNAL_SERVICE_KEY' ? 'stage3b-outbound-test-only' : fallback };
    const original = globalThis.fetch;
    const transport = mock(async (_url: any, options: any) => {
      expect(options.headers['x-internal-service-key']).toBe('stage3b-outbound-test-only');
      return { ok: true, text: async () => '{}', json: async () => ({}) } as any;
    });
    globalThis.fetch = transport as any;
    try { await service.getFastApiClient().analyzeDiversity({}); }
    finally { globalThis.fetch = original; }
    expect(transport).toHaveBeenCalledTimes(1);
  });
});
