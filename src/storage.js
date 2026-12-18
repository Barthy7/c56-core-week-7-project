import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Build the paths from this file's location, so the app works from any folder.
const DATA_DIR = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'data'
);
const TRAINEE_DATA_FILE_PATH = path.join(DATA_DIR, 'trainees.json');
const COURSE_DATA_FILE_PATH = path.join(DATA_DIR, 'courses.json');

function readJson(file) {
  try {
    const text = fs.readFileSync(file, 'utf8').trim();
    return text === '' ? [] : JSON.parse(text);
  } catch (err) {
    if (err.code === 'ENOENT') return []; // missing file = empty list
    if (err instanceof SyntaxError) {
      throw new Error(`Could not read ${path.basename(file)}: invalid JSON`);
    }
    throw err;
  }
}

function writeJson(file, data) {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, JSON.stringify(data, null, 2));
}

export function loadTraineeData() {
  return readJson(TRAINEE_DATA_FILE_PATH);
}

export function saveTraineeData(trainees) {
  writeJson(TRAINEE_DATA_FILE_PATH, trainees);
}

export function loadCourseData() {
  // Make sure every course has a participants list.
  return readJson(COURSE_DATA_FILE_PATH).map((course) => ({
    ...course,
    participants: course.participants ?? [],
  }));
}

export function saveCourseData(courses) {
  writeJson(COURSE_DATA_FILE_PATH, courses);
}
