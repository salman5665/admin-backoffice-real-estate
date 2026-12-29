import { prisma } from '@/lib/prisma';
import { handleApiError, ok } from '@/lib/apiResponse';
import { listAuditLogsQuerySchema } from '@/lib/validators';

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = Object.fromEntries(searchParams.entries());
    for (const key of Object.keys(rawParams)) {
      if (rawParams[key] === '') delete rawParams[key];
    }

    const query = listAuditLogsQuerySchema.parse(rawParams);

    const isSqlite = process.env.DATABASE_URL?.startsWith('file:');
    const textContains = (value) =>
      isSqlite ? { contains: value } : { contains: value, mode: 'insensitive' };

    const where = {
      ...(query.action ? { action: query.action } : {}),
      ...(query.entityId ? { entityId: query.entityId } : {}),
      ...(query.search
        ? {
            OR: [
              { propertyCode: textContains(query.search) },
              { propertyTitle: textContains(query.search) },
              { actorName: textContains(query.search) },
              { summary: textContains(query.search) },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.pageSize;

    const [rows, totalItems] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: query.pageSize,
      }),
      prisma.auditLog.count({ where }),
    ]);

    const items = rows.map((row) => ({
      ...row,
      changes: row.changesJson ? JSON.parse(row.changesJson) : null,
    }));

    const totalPages = Math.max(1, Math.ceil(totalItems / query.pageSize));

    return ok({
      items,
      pagination: {
        page: query.page,
        pageSize: query.pageSize,
        totalItems,
        totalPages,
        hasNextPage: query.page < totalPages,
        hasPrevPage: query.page > 1,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}
