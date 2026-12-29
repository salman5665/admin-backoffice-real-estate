import { prisma } from '@/lib/prisma';
import { fail, handleApiError, ok } from '@/lib/apiResponse';
import { updatePropertySchema } from '@/lib/validators';

const TRACKED_FIELDS = [
  'title',
  'listingType',
  'propertyType',
  'status',
  'city',
  'locality',
  'price',
  'areaSqFt',
  'bedrooms',
  'agentName',
  'ownerName',
  'isFeatured',
];

export async function GET(_request, context) {
  try {
    const { id } = await context.params;
    const property = await prisma.property.findUnique({
      where: { id },
      include: {
        auditLogs: {
          orderBy: { createdAt: 'desc' },
          take: 25,
        },
      },
    });

    if (!property) {
      return fail('Property not found', 404, 'PROPERTY_NOT_FOUND');
    }

    const formattedLogs = property.auditLogs.map((log) => ({
      ...log,
      changes: log.changesJson ? JSON.parse(log.changesJson) : null,
    }));

    return ok({
      property: {
        ...property,
        auditLogs: formattedLogs,
      },
    });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => null);
    if (!body) {
      return fail('Invalid JSON body', 400, 'INVALID_JSON');
    }

    const input = updatePropertySchema.parse(body);
    const { actorName, ...updates } = input;

    const updated = await prisma.$transaction(async (tx) => {
      const existing = await tx.property.findUnique({ where: { id } });
      if (!existing) {
        return null;
      }

      const before = {};
      const after = {};
      const changedKeys = [];

      for (const field of TRACKED_FIELDS) {
        if (updates[field] !== undefined && updates[field] !== existing[field]) {
          before[field] = existing[field];
          after[field] = updates[field];
          changedKeys.push(field);
        }
      }

      const property = await tx.property.update({
        where: { id },
        data: updates,
      });

      if (changedKeys.length > 0) {
        const summary =
          changedKeys.length === 1 && changedKeys[0] === 'status'
            ? `Status changed from ${before.status} to ${after.status}`
            : `Updated ${changedKeys.join(', ')}`;

        await tx.auditLog.create({
          data: {
            entityId: property.id,
            propertyCode: property.code,
            propertyTitle: property.title,
            action: 'UPDATE',
            actorName,
            actorRole: 'OPS_ADMIN',
            summary,
            changesJson: JSON.stringify({ before, after }),
          },
        });
      }

      return property;
    });

    if (!updated) {
      return fail('Property not found', 404, 'PROPERTY_NOT_FOUND');
    }

    return ok({ property: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request, context) {
  try {
    const { id } = await context.params;
    const body = await request.json().catch(() => ({}));
    const actorName = typeof body?.actorName === 'string' && body.actorName.trim()
      ? body.actorName.trim()
      : 'Salman Patel';

    const deleted = await prisma.$transaction(async (tx) => {
      const existing = await tx.property.findUnique({ where: { id } });
      if (!existing) return null;

      await tx.auditLog.create({
        data: {
          entityId: existing.id,
          propertyCode: existing.code,
          propertyTitle: existing.title,
          action: 'DELETE',
          actorName,
          actorRole: 'OPS_ADMIN',
          summary: `Deleted listing "${existing.title}" (${existing.code})`,
          changesJson: JSON.stringify({
            before: { status: existing.status, price: existing.price },
            after: null,
          }),
        },
      });

      await tx.property.delete({ where: { id } });
      return existing;
    });

    if (!deleted) {
      return fail('Property not found', 404, 'PROPERTY_NOT_FOUND');
    }

    return ok({ deletedId: id, code: deleted.code });
  } catch (error) {
    return handleApiError(error);
  }
}
