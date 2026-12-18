import { describe, test, expect } from 'vitest';
import { parseCommand } from '../src/command-parser.js';

describe('parseCommand', () => {
  test('splits command, subcommand and arguments', () => {
    expect(parseCommand('TRAINEE ADD John Doe')).toEqual({
      command: 'TRAINEE',
      subcommand: 'ADD',
      args: ['John', 'Doe'],
    });
  });

  test('handles extra spaces and missing arguments', () => {
    expect(parseCommand('  TRAINEE   GETALL ')).toEqual({
      command: 'TRAINEE',
      subcommand: 'GETALL',
      args: [],
    });
  });
});
