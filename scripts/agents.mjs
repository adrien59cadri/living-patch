// Who works on each pull request and who reviews it, read from marked lines. The rules are in docs/tasks.md.
export const REPO = 'adrien59cadri/living-patch';
export const NAMES = ['Laptop', 'Claude Cloud', 'Copilot Cloud'];
/** Copilot on GitHub writes as a bot, not as the owner */
const BOTS = ['Copilot', 'copilot-swe-agent[bot]'];

/** Anyone can comment on a public repository */
export const trusted = user => user?.login === REPO.split('/')[0] || (user?.type === 'Bot' && BOTS.includes(user.login));

const NAME = NAMES.join('|');

export const workerOf = body => new RegExp(`^\\*\\*Worker:\\*\\* (${NAME})`, 'm').exec(body ?? '')?.[1];

/** The newest "**Review by Name:** taken", "passed <commit>" or "changes" */
export function reviewOf(comments) {
  const mark = new RegExp(`^\\*\\*Review by (${NAME}):\\*\\* (taken|passed ([0-9a-f]{7,40})|changes)`);
  return comments
    .filter(c => trusted(c.user) && mark.test(c.body))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(c => {
      const [, by, verdict, commit] = mark.exec(c.body);
      return { by, verdict: commit ? 'passed' : verdict, commit };
    })
    .at(-1);
}

/** Nothing to review in words under docs/, such as marking a task done */
export const needsReview = files => files.some(f => !/^docs\/.*\.md$/.test(f));

/** Why it may not be merged yet, or nothing */
export function reviewProblem(pull, comments, files) {
  if (!needsReview(files)) return;
  const worker = workerOf(pull.body);
  if (!worker) return 'The description needs a line "**Worker:** <name>"';
  const review = reviewOf(comments);
  if (review?.verdict !== 'passed') return 'No passed review yet';
  const allowedReviewers = worker === 'Claude Cloud'
    ? ['Laptop', 'Copilot Cloud']
    : [worker === 'Laptop' ? 'Copilot Cloud' : 'Laptop'];
  if (!allowedReviewers.includes(review.by)) {
    return `${review.by} cannot review ${worker}'s work`;
  }
  if (!pull.head.sha.startsWith(review.commit)) return `The review passed ${review.commit}, and the branch has moved on`;
}
