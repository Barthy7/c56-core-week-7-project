# School Management CLI

A command-line application for managing a school's trainees and courses, built with Node.js. You can create, update, delete and view trainees and courses, and enrol trainees in courses. All data is saved in JSON files, so it is still there the next time you start the app.

## Requirements

- Node.js 20 or newer

## Setup

```bash
npm install
npm start
```

You will see a `>` prompt. Type a command and press Enter. To exit, type `q` or `QUIT`, or press CTRL+C.

## Tests

```bash
npx vitest run
```

This runs all the tests once. `npm test` does the same but keeps running and re-runs the tests whenever you save a file.

## Commands

Commands are case sensitive. Parameters are separated by a space and cannot contain spaces.

### Trainees

| Command                                      | What it does                                                   |
| -------------------------------------------- | -------------------------------------------------------------- |
| `TRAINEE ADD <firstName> <lastName>`         | Creates a trainee with a random ID                             |
| `TRAINEE UPDATE <ID> <firstName> <lastName>` | Changes a trainee's name                                       |
| `TRAINEE DELETE <ID>`                        | Deletes a trainee and removes them from all courses            |
| `TRAINEE GET <ID>`                           | Shows a trainee and the courses they are in                    |
| `TRAINEE GETALL`                             | Lists all trainees, sorted by last name, with the total number |

### Courses

| Command                                 | What it does                                                                                |
| --------------------------------------- | ------------------------------------------------------------------------------------------- |
| `COURSE ADD <name> <startDate>`         | Creates a course (date format: `yyyy-MM-dd`)                                                |
| `COURSE UPDATE <ID> <name> <startDate>` | Changes a course's name and start date                                                      |
| `COURSE DELETE <ID>`                    | Deletes a course                                                                            |
| `COURSE JOIN <courseID> <traineeID>`    | Adds a trainee to a course                                                                  |
| `COURSE LEAVE <courseID> <traineeID>`   | Removes a trainee from a course                                                             |
| `COURSE GET <ID>`                       | Shows a course and its participants                                                         |
| `COURSE GETALL`                         | Lists all courses, sorted by start date, with the number of participants and a `FULL` label |

## Rules

- A trainee cannot join more than 5 courses.
- A course can have at most 20 participants.
- IDs are random numbers between 0 and 99999.
- Deleting a trainee also removes them from every course they joined.
- Errors are printed in red, for example `ERROR: Trainee with ID 42 does not exist`.

## Example

```
> TRAINEE ADD Ada Lovelace
CREATED: 48213 Ada Lovelace
> COURSE ADD Node 2026-09-01
CREATED: 7730 Node 2026-09-01
> COURSE JOIN 7730 48213
Ada Lovelace Joined Node
> TRAINEE GET 48213
48213 Ada Lovelace
Courses: Node
> COURSE GETALL
Courses:
7730 Node 2026-09-01 1

Total: 1
```

## Data

Data is saved after every change in the `data` folder:

- `data/trainees.json`
- `data/courses.json`

## Project structure

```
src/
  index.js              Prompt loop: reads input, runs the command, prints the result or error
  command-parser.js     Splits input into command, subcommand and arguments
  traineeCommands.js    TRAINEE commands
  courseCommands.js     COURSE commands and the enrolment rules
  storage.js            Loads and saves the JSON files
  utils.js              ID generation and validation, date validation
tests/                  Unit tests (Vitest)
data/                   JSON data files
```

## Notes

- The bonus commands (`TRAINEE SEARCH` and `EXPORT HTML`) are not implemented, because the specification requires them only for pairs.
- The specification does not define a message for `GET` and `DELETE` commands that are given no ID. The app prints `ERROR: Must provide trainee ID` or `ERROR: Must provide course ID`.
