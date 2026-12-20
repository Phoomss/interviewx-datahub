import 'reflect-metadata';
import { describe, it, expect, mock } from 'bun:test';
import { PayloadTooLargeException } from '@nestjs/common';
import { INTERCEPTORS_METADATA } from '@nestjs/common/constants';
import { Readable } from 'stream';
import { DocumentsController } from './documents.controller';

describe('DocumentsController streaming upload limits', () => {
  for (const [method, field] of [['uploadDocument', 'file'], ['uploadMultipleDocuments', 'files']]) {
    it(`${method} rejects over 25 MiB before controller/service execution`, async () => {
      const interceptorClass = Reflect.getMetadata(INTERCEPTORS_METADATA, DocumentsController.prototype[method])[0];
      const interceptor = new interceptorClass({});
      const boundary = 'stage3a-offline-boundary';
      const prefix = Buffer.from(`--${boundary}\r\nContent-Disposition: form-data; name="${field}"; filename="test.pdf"\r\nContent-Type: application/pdf\r\n\r\n`);
      const suffix = Buffer.from(`\r\n--${boundary}--\r\n`);
      const chunk = Buffer.alloc(1024 * 1024, 65);
      const req: any = Readable.from((function* () {
        yield prefix;
        for (let i = 0; i < 26; i++) yield chunk;
        yield suffix;
      })());
      req.headers = {
        'content-type': `multipart/form-data; boundary=${boundary}`,
        'content-length': String(prefix.length + 26 * chunk.length + suffix.length),
      };
      const next = { handle: mock() };
      const context: any = { switchToHttp: () => ({ getRequest: () => req, getResponse: () => ({}) }) };
      await expect(interceptor.intercept(context, next)).rejects.toThrow(PayloadTooLargeException);
      expect(next.handle).not.toHaveBeenCalled();
      expect(req.file?.buffer).toBeUndefined();
    });
  }
});
