import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const envFilePath = path.join(rootDir, '.env');
const targetFilePath = path.join(rootDir, 'src', 'environments', 'environment.generated.ts');

const KEYS = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_FIREBASE_MEASUREMENT_ID',
  'VITE_FIREBASE_DATABASE_ID',
];

function parseDotEnv(content) {
  const result = {};
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    result[key] = val;
  }
  return result;
}

let fileVars = {};
if (fs.existsSync(envFilePath)) {
  fileVars = parseDotEnv(fs.readFileSync(envFilePath, 'utf8'));
}

const resolved = {};
for (const key of KEYS) {
  resolved[key] = process.env[key] || fileVars[key] || '';
}

fs.mkdirSync(path.dirname(targetFilePath), { recursive: true });

const output = `// File generato automaticamente da scripts/generate-env.mjs (non tracciato su Git)
export const firebaseEnv = {
  apiKey: ${JSON.stringify(resolved.VITE_FIREBASE_API_KEY)},
  authDomain: ${JSON.stringify(resolved.VITE_FIREBASE_AUTH_DOMAIN)},
  projectId: ${JSON.stringify(resolved.VITE_FIREBASE_PROJECT_ID)},
  storageBucket: ${JSON.stringify(resolved.VITE_FIREBASE_STORAGE_BUCKET)},
  messagingSenderId: ${JSON.stringify(resolved.VITE_FIREBASE_MESSAGING_SENDER_ID)},
  appId: ${JSON.stringify(resolved.VITE_FIREBASE_APP_ID)},
  measurementId: ${JSON.stringify(resolved.VITE_FIREBASE_MEASUREMENT_ID)},
  databaseId: ${JSON.stringify(resolved.VITE_FIREBASE_DATABASE_ID)},
};
`;

fs.writeFileSync(targetFilePath, output, 'utf8');
