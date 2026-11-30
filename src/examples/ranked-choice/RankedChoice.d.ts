// Runs the compiled Dafny Main method and returns everything it printed:
// one "Candidate.X n" line per active candidate per round, followed by
// "Eliminated: Candidate.X" or "Winner: Candidate.X".
export function runElection(): string;
