// The examples index (/examples/, from examples/README.md) on the site: its table becomes a list of cards (T12, fix 21;
// src/components/captures/examples-index.ts). The Markdown keeps its table, readable in the repository and in the page's
// Markdown copy. Each card may show a small piece of one of the example's own captures, where it reads at that size:
// `x`, `y` are the top-left of the piece in the capture's pixels (the captures are 2x: the piece shows at 1x).
export const exampleThumbs = {
  '01-set-up-the-project': { img: '01i-create-knowledge-repo.jpg', x: 0, y: 40, why: 'the Create a repository panel' },
  '02-create-the-plans': { img: '02a-new-plan-dialog.jpg', x: 0, y: 40, why: 'the New Power test plan dialog' },
  '03-test-cases-from-a-user-story': { img: '03e-created-and-linked.jpg', x: 0, y: 1230, why: 'Completed: both test cases created' },
  '09-agent-run-website': { img: '09d-passed.jpg', x: 0, y: 140, why: 'Verdict: PASSED in the live dock' },
  '11-playwright-export': { img: '11b-download-dialog.jpg', x: 0, y: 0, why: 'the Download pt8n-website-tests.zip dialog' },
};
