import promptSync from 'prompt-sync';
import chalk from 'chalk';
import { parseCommand } from './command-parser.js';

const prompt = promptSync({ sigint: true }); // CTRL+C exits the program

while (true) {
  const input = prompt('> ');

  // null means CTRL+D. QUIT and q exit as the spec requires.
  if (input === null || input.trim() === 'QUIT' || input.trim() === 'q') break;
  if (input.trim() === '') continue;

  const { command, subcommand, args } = parseCommand(input);
  // Steps 2 and 3 will send the command to the trainee and course handlers here.
  console.log(chalk.red('ERROR: Invalid command'));
}
