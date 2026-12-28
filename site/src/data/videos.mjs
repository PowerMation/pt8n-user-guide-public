// The nine short clips in public/videos/ (each file has an .mp4 and a .jpg poster; 16:9).
// Used by the Videos page (/videos/) and the "Learn more" rail on the home page.
// length: the real duration rounded down (ffprobe). railTitle: a shorter or clearer title for the home rail.
export const videos = [
  { file: '01-power-testmation-in-30-seconds', title: 'PT8N in 30 seconds', length: '0:30', group: 'PT8N and Alicia' },
  { file: '02-alicia-writes-your-test-cases', title: 'Alicia writes your test cases', length: '0:25', group: 'PT8N and Alicia' },
  { file: '03-alicia-finds-duplicates', title: 'Alicia finds duplicates', length: '0:23', group: 'PT8N and Alicia' },
  { file: '04-alicia-from-chat-to-test-run', title: 'From chat to test run', length: '0:20', group: 'PT8N and Alicia' },
  { file: '05-sync-knowledge-in-one-click', title: 'Sync Knowledge in one click', railTitle: 'Sync Knowledge from your test plan', length: '0:31', group: 'Knowledge' },
  { file: '06-alicia-knows-your-product', title: 'Alicia knows your product', length: '0:33', group: 'Knowledge' },
  { file: '07-team-notes-teach-alicia', title: 'Team notes teach Alicia', length: '0:26', group: 'Knowledge' },
  { file: '08-why-knowledge', title: 'Why Knowledge?', length: '0:39', group: 'Knowledge' },
  { file: '09-knowledge-release-ready', title: 'Release ready with Knowledge', length: '0:57', group: 'Knowledge' },
];

/** The clip with this file name. Throws on a typo, so a renamed clip fails the build instead of a page. */
export function video(file) {
  const v = videos.find((x) => x.file === file);
  if (!v) throw new Error(`Unknown video: ${file}`);
  return v;
}
