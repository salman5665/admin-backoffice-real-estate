import { execSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '../..');
const testDbPath = path.join(rootDir, 'prisma', 'test-e2e.db');

for (const suffix of ['', '-journal', '-wal', '-shm']) {
  const candidate = `${testDbPath}${suffix}`;
  if (fs.existsSync(candidate)) {
    fs.unlinkSync(candidate);
  }
}

process.env.DATABASE_URL = 'file:./test-e2e.db';
process.env.PORT = '4020';

execSync('npx prisma migrate deploy', {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});

const { prisma } = await import('../../src/lib/prisma.js');
const { seedDatabase } = await import('../../prisma/seed.js');

await seedDatabase(prisma);
await prisma.$disconnect();

const nextBin = path.join(rootDir, 'node_modules', 'next', 'dist', 'bin', 'next');

if (!fs.existsSync(path.join(rootDir, '.next', 'BUILD_ID'))) {
  execSync(`node "${nextBin}" build`, {
    cwd: rootDir,
    stdio: 'inherit',
    env: process.env,
  });
}

const child = spawn('node', [nextBin, 'start', '-p', '4020', '-H', '127.0.0.1'], {
  cwd: rootDir,
  stdio: 'inherit',
  env: process.env,
});

function shutdown() {
  child.kill('SIGTERM');
  process.exit(0);
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
