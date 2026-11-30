import { useState } from 'react'
import { Link } from 'react-router-dom'
import { runElection } from '../examples/ranked-choice/RankedChoice.js'

const ballots = [
    { voters: 4, ranking: ['Cedar', 'River', 'Summit'] },
    { voters: 3, ranking: ['River', 'Cedar', 'Summit'] },
    { voters: 2, ranking: ['Summit', 'River', 'Cedar'] },
]

type Round = {
    counts: { name: string; votes: number }[]
    eliminated?: string
    winner?: string
}

// The compiled Main method prints one line per active candidate and then
// either "Eliminated: Candidate.X" or "Winner: Candidate.X". Constructors are
// printed with their datatype name, so "Candidate.Cedar" becomes "Cedar".
function parseElection(transcript: string): Round[] {
    const rounds: Round[] = []
    for (const line of transcript.split('\n')) {
        if (line === '') continue
        const count = /^Candidate\.(\w+) (\d+)$/.exec(line)
        if (count) {
            const last = rounds[rounds.length - 1]
            if (!last || last.eliminated || last.winner) rounds.push({ counts: [] })
            rounds[rounds.length - 1].counts.push({ name: count[1], votes: Number(count[2]) })
            continue
        }
        const result = /^(Eliminated|Winner): Candidate\.(\w+)$/.exec(line)
        const round = rounds[rounds.length - 1]
        if (!result || !round) {
            throw new Error(`Unexpected line in the RankedChoice transcript: "${line}"`)
        }
        if (result[1] === 'Winner') round.winner = result[2]
        else round.eliminated = result[2]
    }
    if (rounds.length === 0) {
        throw new Error('The RankedChoice transcript was empty.')
    }
    return rounds
}

const rounds = parseElection(runElection())
const total = rounds[0].counts.reduce((sum, { votes }) => sum + votes, 0)
const majority = Math.floor(total / 2) + 1
const leader = rounds[0].counts.reduce((best, candidate) =>
    candidate.votes > best.votes ? candidate : best)
const eliminated = rounds[0].eliminated ?? ''
const finalRound = rounds[rounds.length - 1]
const winner = finalRound.winner ?? ''
const winnerVotes = finalRound.counts.find(({ name }) => name === winner)?.votes ?? 0

export default function RankedChoice() {
    const [runoff, setRunoff] = useState(false)
    const round = rounds[runoff ? 1 : 0]

    return (
        <article className="card text-start">
            <div className="card-body p-3 p-md-4">
                <h1>Ranked-choice voting</h1>
                <p className="lead">Nine hikers rank three trails. Which trail has a majority once every ballot counts for its highest-ranked remaining choice?</p>
                <div className="row g-4 mt-1">
                    <section className="col-lg-6">
                        <h2 className="h4">The ballots</h2>
                        <table className="table">
                            <caption>Each row groups hikers who submitted the same ranking.</caption>
                            <thead><tr>{['Voters', '1st', '2nd', '3rd'].map(label =>
                                <th key={label} scope="col">{label}</th>)}</tr></thead>
                            <tbody>{ballots.map(({ voters, ranking }) =>
                                <tr key={ranking[0]}><th scope="row">{voters}</th>
                                    {ranking.map(name => <td key={name}>{name}</td>)}</tr>)}</tbody>
                        </table>
                    </section>
                    <section className="col-lg-6">
                        <div className="border rounded p-3" aria-live="polite">
                            <h2 className="h4">{runoff ? 'Round 2 · After the transfer' : 'Round 1 · First choices'}</h2>
                            {round.counts.map(({ name, votes }) => (
                                <div key={name} className="mb-2">
                                    <div className="d-flex justify-content-between"><span>{name}</span><strong>{votes} / {total}</strong></div>
                                    <div className="progress" aria-hidden="true"><div className="progress-bar" style={{ width: votes / total * 100 + '%' }} /></div>
                                </div>
                            ))}
                            <p className="mt-3">{runoff
                                ? `Both ${eliminated} voters ranked ${winner} second. Their ballots transfer to ${winner}, which wins with ${winnerVotes} of ${total} votes.`
                                : `A majority takes ${majority} votes. ${leader.name} leads with ${leader.votes}, so the count continues. ${eliminated} has the fewest votes and is eliminated.`}</p>
                            <button className="btn btn-primary" onClick={() => setRunoff(!runoff)}>
                                {runoff ? 'Back to first choices' : `Transfer ${eliminated}’s ballots`}
                            </button>
                        </div>
                    </section>
                </div>
                <section className="mt-4">
                    <h2 className="h4">How Dafny counts a ballot</h2>
                    <p><code>FirstActive</code> reads a ranking from left to right and skips eliminated candidates.
                        Its <code>requires</code> clause says the ballot must contain a remaining candidate.
                        Every hiker ranked all three trails, so this holds while any trail remains.
                        The <code>decreases</code> clause tracks the shrinking ballot as the function searches.</p>
                    <Link to="/code?project=ranked-choice&file=RankedChoice.dfy">Explore the Dafny source and run the example</Link>
                </section>
            </div>
        </article>
    )
}
