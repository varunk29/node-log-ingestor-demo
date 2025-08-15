import fs from 'fs/promises';
import fsSync from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'logs.json');

let inMemoryLogs = [];
let pendingWrite = Promise.resolve();

async function ensureDataDir() {
  if (!fsSync.existsSync(DATA_DIR)) {
    await fs.mkdir(DATA_DIR, { recursive: true });
  }
}

async function readExistingOrInitialize() {
  await ensureDataDir();
  if (!fsSync.existsSync(DATA_FILE)) {
    await fs.writeFile(DATA_FILE, '[]', 'utf-8');
    return [];
  }
  const content = await fs.readFile(DATA_FILE, 'utf-8');
  try {
    const parsed = JSON.parse(content);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    // If file is corrupted, back it up and start fresh just in case
    const backupPath = DATA_FILE + '.bak';
    await fs.copyFile(DATA_FILE, backupPath);
    await fs.writeFile(DATA_FILE, '[]', 'utf-8');
    return [];
  }
}

async function atomicWrite(dataString) {
  const tempPath = DATA_FILE + '.tmp';
  await fs.writeFile(tempPath, dataString, 'utf-8');
  await fs.rename(tempPath, DATA_FILE);
}

export async function initializeStorage() {
  inMemoryLogs = await readExistingOrInitialize();
}

export function getLogs() {
  return inMemoryLogs.slice();
}

export function addLog(log) {
  inMemoryLogs.push(log);
  const dataString = JSON.stringify(inMemoryLogs, null, 2);
  // serializing writes to avoid race conditions just a small optimization
  pendingWrite = pendingWrite
    .then(() => atomicWrite(dataString))
    .catch((err) => {
      // eslint-disable-next-line no-console
      console.error('Failed to persist logs:', err);
    });
  return pendingWrite;
}


