import { z } from 'zod';

export const listingTypeEnum = z.enum(['RENT', 'SALE']);
export const propertyTypeEnum = z.enum(['APARTMENT', 'VILLA', 'COMMERCIAL', 'PLOT']);
export const propertyStatusEnum = z.enum([
  'AVAILABLE',
  'UNDER_OFFER',
  'RENTED',
  'SOLD',
  'ARCHIVED',
]);
export const auditActionEnum = z.enum([
  'CREATE',
  'UPDATE',
  'BULK_STATUS_UPDATE',
  'BULK_ARCHIVE',
  'DELETE',
]);

export const listPropertiesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(8),
  search: z.string().trim().max(120).optional().default(''),
  status: propertyStatusEnum.optional(),
  listingType: listingTypeEnum.optional(),
  propertyType: propertyTypeEnum.optional(),
  city: z.string().trim().max(80).optional(),
  sortBy: z
    .enum(['createdAt', 'updatedAt', 'price', 'areaSqFt', 'code', 'title'])
    .default('createdAt'),
  sortOrder: z.enum(['asc', 'desc']).default('desc'),
});

export const createPropertySchema = z.object({
  code: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^PROP-\d{3,6}$/, 'Code must look like PROP-125')
    .optional(),
  title: z.string().trim().min(3, 'Title must be at least 3 characters').max(140),
  listingType: listingTypeEnum,
  propertyType: propertyTypeEnum,
  status: propertyStatusEnum.default('AVAILABLE'),
  city: z.string().trim().min(2).max(80),
  locality: z.string().trim().min(2).max(120),
  price: z.coerce.number().int().positive('Price must be greater than 0'),
  areaSqFt: z.coerce.number().int().positive('Area must be greater than 0'),
  bedrooms: z.coerce.number().int().min(0).max(20).default(0),
  agentName: z.string().trim().min(2).max(100),
  ownerName: z.string().trim().min(2).max(100),
  isFeatured: z.boolean().optional().default(false),
  actorName: z.string().trim().min(2).max(80).optional().default('Salman Patel'),
});

export const updatePropertySchema = z
  .object({
    title: z.string().trim().min(3).max(140).optional(),
    listingType: listingTypeEnum.optional(),
    propertyType: propertyTypeEnum.optional(),
    status: propertyStatusEnum.optional(),
    city: z.string().trim().min(2).max(80).optional(),
    locality: z.string().trim().min(2).max(120).optional(),
    price: z.coerce.number().int().positive().optional(),
    areaSqFt: z.coerce.number().int().positive().optional(),
    bedrooms: z.coerce.number().int().min(0).max(20).optional(),
    agentName: z.string().trim().min(2).max(100).optional(),
    ownerName: z.string().trim().min(2).max(100).optional(),
    isFeatured: z.boolean().optional(),
    actorName: z.string().trim().min(2).max(80).optional().default('Salman Patel'),
  })
  .refine(
    (data) => {
      const { actorName: _actor, ...rest } = data;
      return Object.keys(rest).length > 0;
    },
    { message: 'Provide at least one property field to update' }
  );

export const bulkPropertyActionSchema = z
  .object({
    ids: z.array(z.string().trim().min(1)).min(1, 'Select at least one property').max(100),
    action: z.enum(['UPDATE_STATUS', 'ARCHIVE', 'DELETE']),
    status: propertyStatusEnum.optional(),
    actorName: z.string().trim().min(2).max(80).optional().default('Salman Patel'),
  })
  .refine((data) => data.action !== 'UPDATE_STATUS' || Boolean(data.status), {
    message: 'Target status is required when action is UPDATE_STATUS',
    path: ['status'],
  });

export const listAuditLogsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(12),
  action: auditActionEnum.optional(),
  entityId: z.string().trim().min(1).optional(),
  search: z.string().trim().max(120).optional().default(''),
});
