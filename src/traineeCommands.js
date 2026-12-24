import {
  loadTraineeData,
  saveTraineeData,
  loadCourseData,
  saveCourseData,
} from './storage.js';
import { generateId, parseId } from './utils.js';

const formatTrainee = ({ id, firstName, lastName }) =>
  `${id} ${firstName} ${lastName}`;

/** Finds a trainee by the ID the user typed, or throws the spec's error. */
export function findTrainee(trainees, rawId) {
  const id = parseId(rawId);
  const trainee = trainees.find((t) => t.id === id);
  if (!trainee) throw new Error(`Trainee with ID ${rawId} does not exist`);
  return trainee;
}

function addTrainee([firstName, lastName]) {
  if (!firstName || !lastName) {
    throw new Error('Must provide first and last name');
  }
  const trainees = loadTraineeData();
  const trainee = {
    id: generateId(trainees.map(({ id }) => id)),
    firstName,
    lastName,
  };
  saveTraineeData([...trainees, trainee]);
  return `CREATED: ${formatTrainee(trainee)}`;
}

function updateTrainee([rawId, firstName, lastName]) {
  if (!rawId || !firstName || !lastName) {
    throw new Error('Must provide ID, first name and last name');
  }
  const trainees = loadTraineeData();
  const trainee = findTrainee(trainees, rawId);
  trainee.firstName = firstName;
  trainee.lastName = lastName;
  saveTraineeData(trainees);
  return `UPDATED: ${formatTrainee(trainee)}`;
}

function deleteTrainee([rawId]) {
  if (!rawId) throw new Error('Must provide trainee ID');
  const trainees = loadTraineeData();
  const trainee = findTrainee(trainees, rawId);

  // A deleted trainee must also leave every course they were part of.
  const courses = loadCourseData().map((course) => ({
    ...course,
    participants: course.participants.filter((id) => id !== trainee.id),
  }));

  saveTraineeData(trainees.filter((t) => t.id !== trainee.id));
  saveCourseData(courses);
  return `DELETED: ${formatTrainee(trainee)}`;
}

function fetchTrainee([rawId]) {
  if (!rawId) throw new Error('Must provide trainee ID');
  const trainee = findTrainee(loadTraineeData(), rawId);
  const courseNames = loadCourseData()
    .filter((course) => course.participants.includes(trainee.id))
    .map((course) => course.name);

  const courses = courseNames.length > 0 ? courseNames.join(', ') : 'None';
  return `${formatTrainee(trainee)}\nCourses: ${courses}`;
}

function fetchAllTrainees() {
  const trainees = loadTraineeData().toSorted(
    (a, b) =>
      a.lastName.localeCompare(b.lastName) ||
      a.firstName.localeCompare(b.firstName)
  );
  return [
    'Trainees:',
    ...trainees.map(formatTrainee),
    '',
    `Total: ${trainees.length}`,
  ].join('\n');
}

/** Runs `TRAINEE <subcommand> <args>` and returns the text to display. */
export function handleTraineeCommand(subcommand, args) {
  switch (subcommand) {
    case 'ADD':
      return addTrainee(args);
    case 'UPDATE':
      return updateTrainee(args);
    case 'DELETE':
      return deleteTrainee(args);
    case 'GET':
      return fetchTrainee(args);
    case 'GETALL':
      return fetchAllTrainees();
    default:
      throw new Error('Invalid command');
  }
}
