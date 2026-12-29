/** Persist completed changes periodically and once more at the end of a run. */
export function createCheckpoint(save: () => void, interval = 10) {
  let pending = 0;
  return {
    changed() {
      pending++;
      if (pending >= interval) {
        save();
        pending = 0;
      }
    },
    flush() {
      if (pending > 0) {
        save();
        pending = 0;
      }
    },
  };
}
