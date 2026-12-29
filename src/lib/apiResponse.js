import { NextResponse } from 'next/server';
import { Prisma } from '@prisma/client';
import { ZodError } from 'zod';

export function ok(data, status = 200) {
  return NextResponse.json({ success: true, data }, { status });
}

export function fail(message, status = 400, code = 'BAD_REQUEST', details = null) {
  return NextResponse.json(
    {
      success: false,
      error: {
        code,
        message,
        ...(details ? { details } : {}),
      },
    },
    { status }
  );
}

export function handleApiError(error) {
  if (error instanceof ZodError) {
    const details = error.issues.map((issue) => ({
      path: issue.path.join('.') || 'input',
      message: issue.message,
    }));
    return fail('Validation failed', 400, 'VALIDATION_ERROR', details);
  }

  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      return fail('A property with that unique code already exists', 409, 'DUPLICATE_CODE');
    }
    if (error.code === 'P2025') {
      return fail('Requested record was not found', 404, 'NOT_FOUND');
    }
  }

  console.error('API Error:', error);
  return fail('An unexpected server error occurred', 500, 'INTERNAL_ERROR');
}
