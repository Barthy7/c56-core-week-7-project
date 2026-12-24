import { describe, test, expect, beforeEach, vi } from 'vitest';

const store = vi.hoisted(() => ({ trainees: [], courses: [] }));

vi.mock('../src/storage.js', () => ({
  loadTraineeData: () => structuredClone(store.trainees),
  saveTraineeData: (trainees) => {
    store.trainees = structuredClone(trainees);
  },
  loadCourseData: () => structuredClone(store.courses),
  saveCourseData: (courses) => {
    store.courses = structuredClone(courses);
  },
}));

import { handleCourseCommand } from '../src/courseCommands.js';

beforeEach(() => {
  store.trainees = [
    { id: 1, firstName: 'Ada', lastName: 'Lovelace' },
    { id: 2, firstName: 'Alan', lastName: 'Turing' },
  ];
  store.courses = [
    { id: 10, name: 'Node', startDate: '2026-03-01', participants: [1] },
    { id: 11, name: 'JS', startDate: '2026-01-15', participants: [1, 2] },
  ];
});

describe('COURSE ADD', () => {
  test('creates and saves a course with no participants', () => {
    const output = handleCourseCommand('ADD', ['React', '2026-05-01']);
    expect(output).toMatch(/^CREATED: \d+ React 2026-05-01$/);
    expect(store.courses).toHaveLength(3);
    expect(store.courses[2].participants).toEqual([]);
  });

  test('requires a name and a start date', () => {
    expect(() => handleCourseCommand('ADD', ['React'])).toThrow(
      'Must provide course name and start date'
    );
  });

  test('rejects an invalid start date', () => {
    expect(() => handleCourseCommand('ADD', ['React', '2026-02-30'])).toThrow(
      'Invalid start date. Must be in yyyy-MM-dd format'
    );
    expect(store.courses).toHaveLength(2);
  });
});

describe('COURSE UPDATE', () => {
  test('changes the name and start date', () => {
    expect(handleCourseCommand('UPDATE', ['10', 'NodeJS', '2026-04-01'])).toBe(
      'UPDATED: 10 NodeJS 2026-04-01'
    );
    expect(store.courses[0]).toMatchObject({
      name: 'NodeJS',
      startDate: '2026-04-01',
    });
  });

  test('fails for an unknown ID, missing parameters or a bad date', () => {
    expect(() =>
      handleCourseCommand('UPDATE', ['999', 'A', '2026-01-01'])
    ).toThrow('Course with ID 999 does not exist');
    expect(() => handleCourseCommand('UPDATE', ['10', 'A'])).toThrow(
      'Must provide ID, name and start date.'
    );
    expect(() => handleCourseCommand('UPDATE', ['10', 'A', 'nope'])).toThrow(
      'Invalid start date. Must be in yyyy-MM-dd format'
    );
  });
});

describe('COURSE DELETE', () => {
  test('deletes the course', () => {
    expect(handleCourseCommand('DELETE', ['10'])).toBe('DELETED: 10 Node');
    expect(store.courses.map((c) => c.id)).toEqual([11]);
  });

  test('fails for an unknown ID', () => {
    expect(() => handleCourseCommand('DELETE', ['999'])).toThrow(
      'Course with ID 999 does not exist'
    );
  });
});

describe('COURSE JOIN', () => {
  test('adds the trainee to the course', () => {
    expect(handleCourseCommand('JOIN', ['10', '2'])).toBe(
      'Alan Turing Joined Node'
    );
    expect(store.courses[0].participants).toEqual([1, 2]);
  });

  test('fails for missing parameters or unknown IDs', () => {
    expect(() => handleCourseCommand('JOIN', ['10'])).toThrow(
      'Must provide course ID and trainee ID'
    );
    expect(() => handleCourseCommand('JOIN', ['999', '2'])).toThrow(
      'Course with ID 999 does not exist'
    );
    expect(() => handleCourseCommand('JOIN', ['10', '999'])).toThrow(
      'Trainee with ID 999 does not exist'
    );
  });

  test('fails when the trainee has already joined', () => {
    expect(() => handleCourseCommand('JOIN', ['10', '1'])).toThrow(
      'The Trainee has already joined this course'
    );
  });

  test('fails when the course is full (20 participants)', () => {
    store.courses[0].participants = Array.from(
      { length: 20 },
      (_, i) => 100 + i
    );
    expect(() => handleCourseCommand('JOIN', ['10', '2'])).toThrow(
      'The course is full.'
    );
  });

  test('fails when the trainee is already in 5 courses', () => {
    store.courses = Array.from({ length: 6 }, (_, i) => ({
      id: 20 + i,
      name: `Course${i}`,
      startDate: '2026-01-01',
      participants: i < 5 ? [2] : [],
    }));
    expect(() => handleCourseCommand('JOIN', ['25', '2'])).toThrow(
      'A trainee is not allowed to join more than 5 courses.'
    );
  });
});

describe('COURSE LEAVE', () => {
  test('removes the trainee from the course', () => {
    expect(handleCourseCommand('LEAVE', ['10', '1'])).toBe(
      'Ada Lovelace Left Node'
    );
    expect(store.courses[0].participants).toEqual([]);
  });

  test('fails when the trainee did not join the course', () => {
    expect(() => handleCourseCommand('LEAVE', ['10', '2'])).toThrow(
      'The Trainee did not join the course'
    );
  });
});

describe('COURSE GET', () => {
  test('shows the course and its participants', () => {
    expect(handleCourseCommand('GET', ['11'])).toBe(
      '11 JS 2026-01-15\nParticipants (2):\n- 1 Ada Lovelace\n- 2 Alan Turing'
    );
  });

  test('fails for an unknown ID', () => {
    expect(() => handleCourseCommand('GET', ['999'])).toThrow(
      'Course with ID 999 does not exist'
    );
  });
});

describe('COURSE GETALL', () => {
  test('lists courses sorted by start date with a total', () => {
    expect(handleCourseCommand('GETALL', [])).toBe(
      'Courses:\n11 JS 2026-01-15 2\n10 Node 2026-03-01 1\n\nTotal: 2'
    );
  });

  test('marks a full course with FULL', () => {
    store.courses[0].participants = Array.from(
      { length: 20 },
      (_, i) => 100 + i
    );
    expect(handleCourseCommand('GETALL', [])).toContain(
      '10 Node 2026-03-01 20 FULL'
    );
  });
});

describe('invalid subcommands', () => {
  test('are rejected', () => {
    expect(() => handleCourseCommand('NOPE', [])).toThrow('Invalid command');
  });
});
