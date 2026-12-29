import { execSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const schemaPath = path.resolve(process.cwd(), 'prisma', 'schema.prisma');

if (!fs.existsSync(schemaPath)) {
  console.error(
    `ERROR: Could not find ${schemaPath}. Ensure Vercel Root Directory is set to repository root (empty).`
  );
  process.exit(1);
}

const original = fs.readFileSync(schemaPath, 'utf8');
const updated = original.replace('provider = "sqlite"', 'provider = "postgresql"');
if (updated !== original) {
  fs.writeFileSync(schemaPath, updated, 'utf8');
  console.log('Switched prisma/schema.prisma datasource provider to postgresql for deployment.');
}

execSync('npx prisma generate', { stdio: 'inherit' });
execSync('npx prisma db push', { stdio: 'inherit' });
execSync('node prisma/seed.js --if-empty', { stdio: 'inherit' });
execSync('npx next build', { stdio: 'inherit' });
