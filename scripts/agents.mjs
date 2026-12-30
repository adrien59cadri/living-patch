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
  const mark = new RegExp(`^\\*\\*Review by (${NAME}):\\*\\* (taken|passed ([0-9a-f]{7,40})|changes)`, 'm');
  const read = body => {
    let fence;
    const lines = (body ?? '').split(/\r?\n/).map(line => {
      if (fence) {
        const close = /^ {0,3}(`+|~+)[ \t]*$/.exec(line);
        if (close && close[1][0] === fence[0] && close[1].length >= fence.length) fence = undefined;
        return '';
      }
      if (/^( {0,3}>| {4}|\t)/.test(line)) return '';
      const open = /^ {0,3}(`{3,}|~{3,})(.*)$/.exec(line);
      if (open && (open[1][0] !== '`' || !open[2].includes('`'))) {
        fence = open[1];
        return '';
      }
      return line;
    });
    for (const paragraph of lines.join('\n').split(/\n[ \t]*\n/)) {
      const withoutCode = paragraph.replace(/(?<!`)(`+)(?!`)[\s\S]*?(?<!`)\1(?!`)/g,
        code => code.replace(/[^\n]/g, ' '));
      const match = mark.exec(withoutCode);
      if (match) return match;
    }
  };
  return comments
    .filter(c => trusted(c.user))
    .sort((a, b) => a.created_at.localeCompare(b.created_at))
    .map(c => read(c.body))
    .filter(Boolean)
    .map(([, by, verdict, commit]) => {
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
