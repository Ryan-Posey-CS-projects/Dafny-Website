import { useState } from 'react'
import { Link } from 'react-router-dom'

const candidates = ['Cedar', 'River', 'Summit']
const ballots = [
    { voters: 4, ranking: ['Cedar', 'River', 'Summit'] },
    { voters: 3, ranking: ['River', 'Cedar', 'Summit'] },
    { voters: 2, ranking: ['Summit', 'River', 'Cedar'] },
]

export default function RankedChoice() {
    const [runoff, setRunoff] = useState(false)
    const active = runoff ? ['Cedar', 'River'] : candidates
    const counts = active.map(name => ballots.reduce((total, group) =>
        total + (group.ranking.find(choice => active.includes(choice)) === name ? group.voters : 0), 0))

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
                            {active.map((name, index) => (
                                <div key={name} className="mb-2">
                                    <div className="d-flex justify-content-between"><span>{name}</span><strong>{counts[index]} / 9</strong></div>
                                    <div className="progress" aria-hidden="true"><div className="progress-bar" style={{ width: counts[index] / 9 * 100 + '%' }} /></div>
                                </div>
                            ))}
                            <p className="mt-3">{runoff
                                ? 'Both Summit voters ranked River second. Their ballots transfer to River, which wins with 5 of 9 votes.'
                                : 'A majority takes 5 votes. Cedar leads with 4, so the count continues. Summit has the fewest votes and is eliminated.'}</p>
                            <button className="btn btn-primary" onClick={() => setRunoff(!runoff)}>
                                {runoff ? 'Back to first choices' : 'Transfer Summit’s ballots'}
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
