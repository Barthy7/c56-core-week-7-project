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

import { handleTraineeCommand } from '../src/traineeCommands.js';

beforeEach(() => {
  store.trainees = [
    { id: 2, firstName: 'Alan', lastName: 'Turing' },
    { id: 1, firstName: 'Ada', lastName: 'Lovelace' },
  ];
  store.courses = [
    { id: 10, name: 'Node', startDate: '2026-01-15', participants: [1] },
    { id: 11, name: 'JS', startDate: '2026-02-01', participants: [1, 2] },
  ];
});

describe('TRAINEE ADD', () => {
  test('creates and saves a trainee', () => {
    const output = handleTraineeCommand('ADD', ['Grace', 'Hopper']);
    expect(output).toMatch(/^CREATED: \d+ Grace Hopper$/);
    expect(store.trainees).toHaveLength(3);
  });

  test('requires a first and last name', () => {
    expect(() => handleTraineeCommand('ADD', ['Grace'])).toThrow(
      'Must provide first and last name'
    );
    expect(store.trainees).toHaveLength(2);
  });
});

describe('TRAINEE UPDATE', () => {
  test('changes the name and saves it', () => {
    const output = handleTraineeCommand('UPDATE', ['1', 'Augusta', 'King']);
    expect(output).toBe('UPDATED: 1 Augusta King');
    expect(store.trainees.find((t) => t.id === 1).lastName).toBe('King');
  });

  test('fails for an unknown ID or missing parameters', () => {
    expect(() => handleTraineeCommand('UPDATE', ['999', 'A', 'B'])).toThrow(
      'Trainee with ID 999 does not exist'
    );
    expect(() => handleTraineeCommand('UPDATE', ['1', 'A'])).toThrow(
      'Must provide ID, first name and last name'
    );
  });
});

describe('TRAINEE DELETE', () => {
  test('removes the trainee and removes them from every course', () => {
    expect(handleTraineeCommand('DELETE', ['1'])).toBe(
      'DELETED: 1 Ada Lovelace'
    );
    expect(store.trainees).toHaveLength(1);
    expect(store.courses.map((c) => c.participants)).toEqual([[], [2]]);
  });

  test('fails for an unknown ID', () => {
    expect(() => handleTraineeCommand('DELETE', ['999'])).toThrow(
      'Trainee with ID 999 does not exist'
    );
  });
});

describe('TRAINEE GET', () => {
  test('shows the trainee and their course names', () => {
    expect(handleTraineeCommand('GET', ['1'])).toBe(
      '1 Ada Lovelace\nCourses: Node, JS'
    );
  });

  test('shows None when the trainee has no courses', () => {
    store.courses = [];
    expect(handleTraineeCommand('GET', ['2'])).toBe(
      '2 Alan Turing\nCourses: None'
    );
  });

  test('fails for an unknown ID', () => {
    expect(() => handleTraineeCommand('GET', ['abc'])).toThrow(
      'Trainee with ID abc does not exist'
    );
  });
});

describe('TRAINEE GETALL', () => {
  test('lists trainees sorted by last name with a total', () => {
    expect(handleTraineeCommand('GETALL', [])).toBe(
      'Trainees:\n1 Ada Lovelace\n2 Alan Turing\n\nTotal: 2'
    );
  });
});

describe('invalid subcommands', () => {
  test('are rejected', () => {
    expect(() => handleTraineeCommand('NOPE', [])).toThrow('Invalid command');
    expect(() => handleTraineeCommand(undefined, [])).toThrow(
      'Invalid command'
    );
  });
});
