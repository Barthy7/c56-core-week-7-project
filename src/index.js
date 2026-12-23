import promptSync from 'prompt-sync';
import chalk from 'chalk';
import { parseCommand } from './command-parser.js';
import { handleTraineeCommand } from './traineeCommands.js';

const prompt = promptSync({ sigint: true }); // CTRL+C exits the program

/** Parses one line of input and returns the text to display. */
function runCommand(input) {
  const { command, subcommand, args } = parseCommand(input);

  switch (command) {
    case 'TRAINEE':
      return handleTraineeCommand(subcommand, args);
    // Step 3 will add case 'COURSE' here.
    default:
      throw new Error('Invalid command');
  }
}

while (true) {
  const input = prompt('> ');

  // null means CTRL+D. QUIT and q exit as the spec requires.
  if (input === null || input.trim() === 'QUIT' || input.trim() === 'q') break;
  if (input.trim() === '') continue;

  try {
    console.log(runCommand(input));
  } catch (error) {
    console.log(chalk.red(`ERROR: ${error.message}`));
  }
}
