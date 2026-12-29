import { prisma } from '@/lib/prisma';
import { fail, handleApiError, ok } from '@/lib/apiResponse';
import { createPropertySchema, listPropertiesQuerySchema } from '@/lib/validators';

async function generateNextPropertyCode(tx) {
  const existing = await tx.property.findMany({
    select: { code: true },
  });

  let maxNum = 100;
  for (const row of existing) {
    const match = /^PROP-(\d+)$/.exec(row.code);
    if (match) {
      const num = Number(match[1]);
      if (num > maxNum) maxNum = num;
    }
  }
  return `PROP-${maxNum + 1}`;
}

export async function GET(request) {
  try {
    const { searchParams } = new URL(request.url);
    const rawParams = Object.fromEntries(searchParams.entries());
    // Strip empty strings so optional filters behave cleanly
    for (const key of Object.keys(rawParams)) {
      if (rawParams[key] === '') delete rawParams[key];
    }

    const query = listPropertiesQuerySchema.parse(rawParams);

    const where = {
      ...(query.status ? { status: query.status } : {}),
      ...(query.listingType ? { listingType: query.listingType } : {}),
      ...(query.propertyType ? { propertyType: query.propertyType } : {}),
      ...(query.city ? { city: query.city } : {}),
      ...(query.search
        ? {
            OR: [
              { code: { contains: query.search, mode: 'insensitive' } },
              { title: { contains: query.search, mode: 'insensitive' } },
              { city: { contains: query.search, mode: 'insensitive' } },
              { locality: { contains: query.search, mode: 'insensitive' } },
              { agentName: { contains: query.search, mode: 'insensitive' } },
              { ownerName: { contains: query.search, mode: 'insensitive' } },
            ],
          }
        : {}),
    };

    const skip = (query.page - 1) * query.pageSize;

    const [items, totalItems, statusGroups, allCities] = await Promise.all([
      prisma.property.findMany({
        where,
        orderBy: [{ [query.sortBy]: query.sortOrder }, { code: 'asc' }],
        skip,
        take: query.pageSize,
      }),
      prisma.property.count({ where }),
      prisma.property.groupBy({
        by: ['status'],
        _count: { status: true },
      }),
      prisma.property.findMany({
        select: { city: true },
        distinct: ['city'],
        orderBy: { city: 'asc' },
      }),
    ]);

    const statusSummary = statusGroups.reduce((acc, row) => {
      acc[row.status] = row._count.status;
      return acc;
    }, {});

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
      meta: {
        cities: allCities.map((c) => c.city),
        statusSummary,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return fail('Invalid JSON body', 400, 'INVALID_JSON');
    }

    const input = createPropertySchema.parse(body);
    const { actorName, ...propertyData } = input;

    const created = await prisma.$transaction(async (tx) => {
      const code = propertyData.code || (await generateNextPropertyCode(tx));

      const property = await tx.property.create({
        data: {
          ...propertyData,
          code,
        },
      });

      await tx.auditLog.create({
        data: {
          entityId: property.id,
          propertyCode: property.code,
          propertyTitle: property.title,
          action: 'CREATE',
          actorName,
          actorRole: 'OPS_ADMIN',
          summary: `Created ${property.listingType.toLowerCase()} listing "${property.title}" (${property.city})`,
          changesJson: JSON.stringify({
            before: null,
            after: {
              status: property.status,
              price: property.price,
              listingType: property.listingType,
              city: property.city,
            },
          }),
        },
      });

      return property;
    });

    return ok({ property: created }, 201);
  } catch (error) {
    return handleApiError(error);
  }
}
