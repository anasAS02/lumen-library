import { BadRequestException, createParamDecorator, ExecutionContext } from '@nestjs/common';
import { isUUID } from 'class-validator';
import type { Request } from 'express';

/** Reads the anonymous visitor id from the `x-visitor-id` header and requires it to be a UUID. */
export const VisitorId = createParamDecorator((_data: unknown, ctx: ExecutionContext): string => {
  const req = ctx.switchToHttp().getRequest<Request>();
  const id = req.headers['x-visitor-id'];
  if (typeof id !== 'string' || !isUUID(id)) {
    throw new BadRequestException('x-visitor-id header must be a UUID');
  }
  return id;
});
