import { BadRequestException } from '@nestjs/common';
import { ROUTE_ARGS_METADATA } from '@nestjs/common/constants';
import { VisitorId } from './visitor-id.decorator';

class Probe {
  handler(@VisitorId() _id: string) {}
}

function run(header: unknown): string {
  const meta = Reflect.getMetadata(ROUTE_ARGS_METADATA, Probe, 'handler');
  const factory = Object.values<{ factory: (d: unknown, ctx: unknown) => string }>(meta)[0].factory;
  const ctx = { switchToHttp: () => ({ getRequest: () => ({ headers: { 'x-visitor-id': header } }) }) };
  return factory(undefined, ctx);
}

describe('VisitorId decorator', () => {
  it('returns a valid UUID', () => {
    const id = '5f0c2a52-1d0e-4b50-9f58-6a3c9b0f1a11';
    expect(run(id)).toBe(id);
  });
  it('rejects a missing or malformed id', () => {
    expect(() => run(undefined)).toThrow(BadRequestException);
    expect(() => run('not-a-uuid')).toThrow(BadRequestException);
  });
});
