export function parseCommand(userInput) {
  const [command, subcommand, ...args] = userInput.trim().split(/\s+/);
  return { command, subcommand, args };
}
