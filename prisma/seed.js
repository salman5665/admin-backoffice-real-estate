import 'dotenv/config';
import { fileURLToPath } from 'node:url';
import { prisma as defaultPrisma } from '../src/lib/prisma.js';

const SAMPLE_PROPERTIES = [
  { code: 'PROP-101', title: 'Sea Breeze 3BHK Apartment', listingType: 'RENT', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Mumbai', locality: 'Bandra West', price: 145000, areaSqFt: 1650, bedrooms: 3, agentName: 'Riya Deshmukh', ownerName: 'Harish Kulkarni', isFeatured: true },
  { code: 'PROP-102', title: 'Emerald Courtyard 4BHK Villa', listingType: 'SALE', propertyType: 'VILLA', status: 'AVAILABLE', city: 'Pune', locality: 'Koregaon Park', price: 38500000, areaSqFt: 3400, bedrooms: 4, agentName: 'Aditya Nair', ownerName: 'Meenakshi Joshi', isFeatured: true },
  { code: 'PROP-103', title: 'CyberOne Tech Park Office Suite', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'UNDER_OFFER', city: 'Bengaluru', locality: 'Indiranagar', price: 210000, areaSqFt: 2800, bedrooms: 0, agentName: 'Karan Mehta', ownerName: 'Crestline Holdings', isFeatured: false },
  { code: 'PROP-104', title: 'Lakeview Corner 2BHK Flat', listingType: 'RENT', propertyType: 'APARTMENT', status: 'RENTED', city: 'Bengaluru', locality: 'Koramangala', price: 58000, areaSqFt: 1180, bedrooms: 2, agentName: 'Karan Mehta', ownerName: 'Suresh Iyer', isFeatured: false },
  { code: 'PROP-105', title: 'Gulmohar Heritage Bungalow', listingType: 'SALE', propertyType: 'VILLA', status: 'UNDER_OFFER', city: 'Ahmedabad', locality: 'Satellite', price: 29000000, areaSqFt: 3100, bedrooms: 4, agentName: 'Pooja Shah', ownerName: 'Nitinbhai Patel', isFeatured: true },
  { code: 'PROP-106', title: 'Worli Skyline Penthouse', listingType: 'SALE', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Mumbai', locality: 'Worli', price: 62000000, areaSqFt: 2950, bedrooms: 4, agentName: 'Riya Deshmukh', ownerName: 'Vikramaditya Rao', isFeatured: true },
  { code: 'PROP-107', title: 'High Street Retail Ground Shop', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'AVAILABLE', city: 'Delhi', locality: 'Khan Market', price: 320000, areaSqFt: 1400, bedrooms: 0, agentName: 'Simran Kaur', ownerName: 'Batra Enterprises', isFeatured: false },
  { code: 'PROP-108', title: 'Baner Hilltop 3BHK Residence', listingType: 'SALE', propertyType: 'APARTMENT', status: 'SOLD', city: 'Pune', locality: 'Baner', price: 14800000, areaSqFt: 1580, bedrooms: 3, agentName: 'Aditya Nair', ownerName: 'Prakash Gokhale', isFeatured: false },
  { code: 'PROP-109', title: 'Jubilee Enclave Residential Plot', listingType: 'SALE', propertyType: 'PLOT', status: 'AVAILABLE', city: 'Hyderabad', locality: 'Jubilee Hills', price: 45000000, areaSqFt: 4200, bedrooms: 0, agentName: 'Siddharth Reddy', ownerName: 'Anjali Verma', isFeatured: false },
  { code: 'PROP-110', title: 'Powai Lakefront Studio', listingType: 'RENT', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Mumbai', locality: 'Powai', price: 42000, areaSqFt: 620, bedrooms: 1, agentName: 'Riya Deshmukh', ownerName: 'Deepak Malhotra', isFeatured: false },
  { code: 'PROP-111', title: 'Sindhu Bhavan Boutique Office', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'AVAILABLE', city: 'Ahmedabad', locality: 'Sindhu Bhavan Road', price: 95000, areaSqFt: 1750, bedrooms: 0, agentName: 'Pooja Shah', ownerName: 'Aarav Parekh', isFeatured: false },
  { code: 'PROP-112', title: 'Whitefield Palm Meadow Villa', listingType: 'RENT', propertyType: 'VILLA', status: 'RENTED', city: 'Bengaluru', locality: 'Whitefield', price: 125000, areaSqFt: 2900, bedrooms: 4, agentName: 'Karan Mehta', ownerName: 'Gaurav Menon', isFeatured: false },
  { code: 'PROP-113', title: 'Vasant Vihar Garden Floor', listingType: 'SALE', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Delhi', locality: 'Vasant Vihar', price: 54000000, areaSqFt: 2600, bedrooms: 3, agentName: 'Simran Kaur', ownerName: 'Rajeshwar Sethi', isFeatured: true },
  { code: 'PROP-114', title: 'Hinjewadi IT Co-working Floor', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'ARCHIVED', city: 'Pune', locality: 'Hinjewadi Phase 2', price: 185000, areaSqFt: 3500, bedrooms: 0, agentName: 'Aditya Nair', ownerName: 'Nexa Spaces LLP', isFeatured: false },
  { code: 'PROP-115', title: 'Banjara Crest 3BHK Duplex', listingType: 'SALE', propertyType: 'APARTMENT', status: 'UNDER_OFFER', city: 'Hyderabad', locality: 'Banjara Hills', price: 21500000, areaSqFt: 2200, bedrooms: 3, agentName: 'Siddharth Reddy', ownerName: 'Kavitha Rao', isFeatured: false },
  { code: 'PROP-116', title: 'Andheri West Media Studio', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'AVAILABLE', city: 'Mumbai', locality: 'Andheri West', price: 115000, areaSqFt: 1500, bedrooms: 0, agentName: 'Riya Deshmukh', ownerName: 'Zoya Merchant', isFeatured: false },
  { code: 'PROP-117', title: 'Bopal Green Meadows Plot', listingType: 'SALE', propertyType: 'PLOT', status: 'AVAILABLE', city: 'Ahmedabad', locality: 'South Bopal', price: 11200000, areaSqFt: 2400, bedrooms: 0, agentName: 'Pooja Shah', ownerName: 'Kiran Desai', isFeatured: false },
  { code: 'PROP-118', title: 'HSR Layout 2BHK Balcony Flat', listingType: 'RENT', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Bengaluru', locality: 'HSR Layout', price: 48000, areaSqFt: 1120, bedrooms: 2, agentName: 'Karan Mehta', ownerName: 'Shalini Gupta', isFeatured: false },
  { code: 'PROP-119', title: 'Saket Corner Showroom Space', listingType: 'SALE', propertyType: 'COMMERCIAL', status: 'SOLD', city: 'Delhi', locality: 'Saket', price: 41000000, areaSqFt: 2100, bedrooms: 0, agentName: 'Simran Kaur', ownerName: 'Oberoi Retail Pvt Ltd', isFeatured: false },
  { code: 'PROP-120', title: 'Kalyani Nagar 3BHK Terrace Flat', listingType: 'RENT', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Pune', locality: 'Kalyani Nagar', price: 72000, areaSqFt: 1700, bedrooms: 3, agentName: 'Aditya Nair', ownerName: 'Sameer Kulkarni', isFeatured: false },
  { code: 'PROP-121', title: 'Gachibowli Skyline 2BHK', listingType: 'RENT', propertyType: 'APARTMENT', status: 'AVAILABLE', city: 'Hyderabad', locality: 'Gachibowli', price: 39000, areaSqFt: 1090, bedrooms: 2, agentName: 'Siddharth Reddy', ownerName: 'Pranav Sharma', isFeatured: false },
  { code: 'PROP-122', title: 'Juhu Tara Sea-Facing Villa', listingType: 'SALE', propertyType: 'VILLA', status: 'AVAILABLE', city: 'Mumbai', locality: 'Juhu', price: 95000000, areaSqFt: 4500, bedrooms: 5, agentName: 'Riya Deshmukh', ownerName: 'Nandini Kapoor', isFeatured: true },
  { code: 'PROP-123', title: 'Prahlad Nagar 3BHK Furnished', listingType: 'RENT', propertyType: 'APARTMENT', status: 'RENTED', city: 'Ahmedabad', locality: 'Prahlad Nagar', price: 46000, areaSqFt: 1520, bedrooms: 3, agentName: 'Pooja Shah', ownerName: 'Devang Trivedi', isFeatured: false },
  { code: 'PROP-124', title: 'Hauz Khas Courtyard Office', listingType: 'RENT', propertyType: 'COMMERCIAL', status: 'AVAILABLE', city: 'Delhi', locality: 'Hauz Khas', price: 135000, areaSqFt: 1600, bedrooms: 0, agentName: 'Simran Kaur', ownerName: 'Arjun Khanna', isFeatured: false },
];

export async function seedDatabase(prisma = defaultPrisma, options = {}) {
  if (options.ifEmpty) {
    const existingCount = await prisma.property.count();
    if (existingCount > 0) {
      return { skipped: true, existingCount };
    }
  }

  await prisma.auditLog.deleteMany();
  await prisma.property.deleteMany();

  const created = [];
  for (const item of SAMPLE_PROPERTIES) {
    const prop = await prisma.property.create({ data: item });
    created.push(prop);
  }

  // Initial realistic audit history entries
  const sampleAudits = [
    {
      entityId: created[0].id,
      propertyCode: created[0].code,
      propertyTitle: created[0].title,
      action: 'CREATE',
      actorName: 'Salman Patel',
      actorRole: 'OPS_ADMIN',
      summary: 'Created rental listing for Sea Breeze 3BHK Apartment in Bandra West',
      changesJson: JSON.stringify({ before: null, after: { status: 'AVAILABLE', price: 145000 } }),
    },
    {
      entityId: created[2].id,
      propertyCode: created[2].code,
      propertyTitle: created[2].title,
      action: 'UPDATE',
      actorName: 'Karan Mehta',
      actorRole: 'SENIOR_AGENT',
      summary: 'Status changed from AVAILABLE to UNDER_OFFER after corporate client LOI',
      changesJson: JSON.stringify({
        before: { status: 'AVAILABLE' },
        after: { status: 'UNDER_OFFER' },
      }),
    },
    {
      entityId: created[7].id,
      propertyCode: created[7].code,
      propertyTitle: created[7].title,
      action: 'UPDATE',
      actorName: 'Aditya Nair',
      actorRole: 'SENIOR_AGENT',
      summary: 'Marked property as SOLD following sale deed registration',
      changesJson: JSON.stringify({
        before: { status: 'UNDER_OFFER' },
        after: { status: 'SOLD' },
      }),
    },
    {
      entityId: created[13].id,
      propertyCode: created[13].code,
      propertyTitle: created[13].title,
      action: 'BULK_ARCHIVE',
      actorName: 'Salman Patel',
      actorRole: 'OPS_ADMIN',
      summary: 'Bulk archived expired commercial co-working listing',
      changesJson: JSON.stringify({
        before: { status: 'AVAILABLE' },
        after: { status: 'ARCHIVED' },
      }),
    },
  ];

  for (const log of sampleAudits) {
    await prisma.auditLog.create({ data: log });
  }

  return { propertiesCount: created.length, auditLogsCount: sampleAudits.length };
}

const isDirectRun =
  process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1];

if (isDirectRun) {
  const ifEmpty = process.argv.includes('--if-empty');
  seedDatabase(defaultPrisma, { ifEmpty })
    .then((summary) => {
      console.log('Real Estate database seeded:', summary);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    })
    .finally(async () => {
      await defaultPrisma.$disconnect();
    });
}
