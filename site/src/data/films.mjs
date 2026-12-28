// The four house films (web copies in public/media/films/: H.264 1080p, AAC 128k, +faststart; posters from a landed
// frame that shows product UI). Titles and lines describe only what the guide supports (see the guide lines).
export const films = [
  {
    file: 'meet-alicia',
    title: 'Meet Alicia',
    length: '0:25',
    // guide 3.2 (3.2:33-34: a user story, requirement or document), 4.3 (the live run dock), 1.2 (no Test Plans licence)
    line: 'Alicia drafts test cases from a user story, a requirement or a PDF, and agents run them, inside Azure DevOps.',
  },
  {
    file: 'watch-every-run',
    title: 'Watch every test run, live',
    length: '1:01',
    // guide 4.3 (live run dock: each step as the agent takes it) and 4.4 (results: verdict, steps, final screenshot)
    line: 'Follow a run in the live dock step by step, then open its result: the verdict, the steps and a screenshot.',
  },
  {
    file: 'record-once',
    title: 'Record once, replay it',
    length: '0:45',
    // guide 4.5 (steer turn by turn; save as a test case with its replay) and 4.2 (Hybrid Replay replays a recorded path)
    line: 'Steer an agent in a supervised session, save it as a test case with its replay, and let agents run it again.',
  },
  {
    file: 'knowledge-sync',
    title: 'Knowledge, synced to your own repository',
    length: '0:59',
    // guide 5.3-5.7: authorize Code, create pt8n-alicia-knowledge, Sync knowledge, Alicia checks before she creates
    line: 'Create the repository, press Sync knowledge, and Alicia checks it before she creates a test case.',
  },
];
