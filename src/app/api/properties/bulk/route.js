import { prisma } from '@/lib/prisma';
import { fail, handleApiError, ok } from '@/lib/apiResponse';
import { bulkPropertyActionSchema } from '@/lib/validators';

export async function POST(request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body) {
      return fail('Invalid JSON body', 400, 'INVALID_JSON');
    }

    const input = bulkPropertyActionSchema.parse(body);

    const result = await prisma.$transaction(async (tx) => {
      const targets = await tx.property.findMany({
        where: { id: { in: input.ids } },
      });

      if (targets.length === 0) {
        return null;
      }

      if (input.action === 'DELETE') {
        for (const prop of targets) {
          await tx.auditLog.create({
            data: {
              entityId: prop.id,
              propertyCode: prop.code,
              propertyTitle: prop.title,
              action: 'DELETE',
              actorName: input.actorName,
              actorRole: 'OPS_ADMIN',
              summary: `Bulk deleted listing "${prop.title}" (${prop.code})`,
              changesJson: JSON.stringify({
                before: { status: prop.status, price: prop.price },
                after: null,
              }),
            },
          });
        }

        const deleted = await tx.property.deleteMany({
          where: { id: { in: targets.map((t) => t.id) } },
        });

        return { action: input.action, affectedCount: deleted.count };
      }

      const nextStatus = input.action === 'ARCHIVE' ? 'ARCHIVED' : input.status;
      const auditAction = input.action === 'ARCHIVE' ? 'BULK_ARCHIVE' : 'BULK_STATUS_UPDATE';

      const changedTargets = targets.filter((prop) => prop.status !== nextStatus);
      if (changedTargets.length > 0) {
        await tx.property.updateMany({
          where: { id: { in: changedTargets.map((t) => t.id) } },
          data: { status: nextStatus },
        });

        for (const prop of changedTargets) {
          await tx.auditLog.create({
            data: {
              entityId: prop.id,
              propertyCode: prop.code,
              propertyTitle: prop.title,
              action: auditAction,
              actorName: input.actorName,
              actorRole: 'OPS_ADMIN',
              summary:
                input.action === 'ARCHIVE'
                  ? `Bulk archived listing (was ${prop.status})`
                  : `Bulk updated status from ${prop.status} to ${nextStatus}`,
              changesJson: JSON.stringify({
                before: { status: prop.status },
                after: { status: nextStatus },
              }),
            },
          });
        }
      }

      return {
        action: input.action,
        targetStatus: nextStatus,
        selectedCount: targets.length,
        affectedCount: changedTargets.length,
      };
    });

    if (!result) {
      return fail('No matching properties found for the provided IDs', 404, 'PROPERTIES_NOT_FOUND');
    }

    return ok(result);
  } catch (error) {
    return handleApiError(error);
  }
}
