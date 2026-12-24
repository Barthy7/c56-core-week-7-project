import { loadCourseData, saveCourseData, loadTraineeData } from './storage.js';
import { generateId, isValidDate, parseId } from './utils.js';
import { findTrainee } from './traineeCommands.js';

const MAX_PARTICIPANTS = 20;
const MAX_COURSES_PER_TRAINEE = 5;
const INVALID_DATE_MESSAGE = 'Invalid start date. Must be in yyyy-MM-dd format';

const formatCourse = ({ id, name, startDate }) => `${id} ${name} ${startDate}`;

/** Finds a course by the ID the user typed, or throws the spec's error. */
function findCourse(courses, rawId) {
  const id = parseId(rawId);
  const course = courses.find((c) => c.id === id);
  if (!course) throw new Error(`Course with ID ${rawId} does not exist`);
  return course;
}

function addCourse([name, startDate]) {
  if (!name || !startDate) {
    throw new Error('Must provide course name and start date');
  }
  if (!isValidDate(startDate)) throw new Error(INVALID_DATE_MESSAGE);

  const courses = loadCourseData();
  const course = {
    id: generateId(courses.map(({ id }) => id)),
    name,
    startDate,
    participants: [],
  };
  saveCourseData([...courses, course]);
  return `CREATED: ${formatCourse(course)}`;
}

function updateCourse([rawId, name, startDate]) {
  if (!rawId || !name || !startDate) {
    throw new Error('Must provide ID, name and start date.');
  }
  const courses = loadCourseData();
  const course = findCourse(courses, rawId);
  if (!isValidDate(startDate)) throw new Error(INVALID_DATE_MESSAGE);

  course.name = name;
  course.startDate = startDate;
  saveCourseData(courses);
  return `UPDATED: ${formatCourse(course)}`;
}

function deleteCourse([rawId]) {
  if (!rawId) throw new Error('Must provide course ID');
  const courses = loadCourseData();
  const course = findCourse(courses, rawId);

  saveCourseData(courses.filter((c) => c.id !== course.id));
  return `DELETED: ${course.id} ${course.name}`;
}

function joinCourse([rawCourseId, rawTraineeId]) {
  if (!rawCourseId || !rawTraineeId) {
    throw new Error('Must provide course ID and trainee ID');
  }
  const courses = loadCourseData();
  const course = findCourse(courses, rawCourseId);
  const trainee = findTrainee(loadTraineeData(), rawTraineeId);

  if (course.participants.includes(trainee.id)) {
    throw new Error('The Trainee has already joined this course');
  }
  if (course.participants.length >= MAX_PARTICIPANTS) {
    throw new Error('The course is full.');
  }
  const enrolments = courses.filter((c) =>
    c.participants.includes(trainee.id)
  ).length;
  if (enrolments >= MAX_COURSES_PER_TRAINEE) {
    throw new Error('A trainee is not allowed to join more than 5 courses.');
  }

  course.participants.push(trainee.id);
  saveCourseData(courses);
  return `${trainee.firstName} ${trainee.lastName} Joined ${course.name}`;
}

function leaveCourse([rawCourseId, rawTraineeId]) {
  if (!rawCourseId || !rawTraineeId) {
    throw new Error('Must provide course ID and trainee ID');
  }
  const courses = loadCourseData();
  const course = findCourse(courses, rawCourseId);
  const trainee = findTrainee(loadTraineeData(), rawTraineeId);

  if (!course.participants.includes(trainee.id)) {
    throw new Error('The Trainee did not join the course');
  }

  course.participants = course.participants.filter((id) => id !== trainee.id);
  saveCourseData(courses);
  return `${trainee.firstName} ${trainee.lastName} Left ${course.name}`;
}

function getCourse([rawId]) {
  if (!rawId) throw new Error('Must provide course ID');
  const course = findCourse(loadCourseData(), rawId);
  const trainees = loadTraineeData();

  const participantLines = course.participants
    .map((id) => trainees.find((t) => t.id === id))
    .filter(Boolean)
    .map(({ id, firstName, lastName }) => `- ${id} ${firstName} ${lastName}`);

  return [
    formatCourse(course),
    `Participants (${participantLines.length}):`,
    ...participantLines,
  ].join('\n');
}

function getAllCourses() {
  const courses = loadCourseData().toSorted((a, b) =>
    a.startDate.localeCompare(b.startDate)
  );
  const lines = courses.map((course) => {
    const line = `${formatCourse(course)} ${course.participants.length}`;
    return course.participants.length >= MAX_PARTICIPANTS
      ? `${line} FULL`
      : line;
  });
  return ['Courses:', ...lines, '', `Total: ${courses.length}`].join('\n');
}

/** Runs `COURSE <subcommand> <args>` and returns the text to display. */
export function handleCourseCommand(subcommand, args) {
  switch (subcommand) {
    case 'ADD':
      return addCourse(args);
    case 'UPDATE':
      return updateCourse(args);
    case 'DELETE':
      return deleteCourse(args);
    case 'JOIN':
      return joinCourse(args);
    case 'LEAVE':
      return leaveCourse(args);
    case 'GET':
      return getCourse(args);
    case 'GETALL':
      return getAllCourses();
    default:
      throw new Error('Invalid command');
  }
}
