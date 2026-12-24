// Imported first by every test: no real AI, no real Moodle, and a throwaway data folder.
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.AI_API_KEY = '';
process.env.MOODLE_TOKEN = '';
process.env.MOODLE_URL = '';
process.env.TEDDY_DATA_DIR = mkdtempSync(join(tmpdir(), 'teddy-test-'));
