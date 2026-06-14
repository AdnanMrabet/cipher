// The protocol decoded as a terminal transmission: a compact monospace readout
// of the three moves, not a row of equal marketing cards. Placed high, right
// under the featured case, so the rules arrive before the full archive.
const LINES = [
  {
    n: '01',
    op: 'SEAL',
    text: 'setter buries an answer behind a public clue, stripped from every view on chain',
  },
  {
    n: '02',
    op: 'GUESS',
    text: 'any solver fires an attempt, passed to the AI Cryptographer as untrusted data',
  },
  {
    n: '03',
    op: 'CRACK',
    text: 'validators rule HIT / WARM / COLD with a proximity, a true HIT reveals the answer',
  },
];

export function TransmissionExplainer() {
  return (
    <section id="how" className="border-b border-[color:var(--line)] py-14 sm:py-20">
      <div className="shell">
        <div className="flex items-center justify-between gap-4">
          <p className="eyebrow">incoming transmission // protocol</p>
          <span className="hidden font-mono text-xs text-faint sm:block">
            decoded under validator consensus
          </span>
        </div>

        <div className="panel relative mt-6 overflow-hidden">
          <div className="scanlines" />
          <div className="relative p-6 font-mono text-sm sm:p-8">
            <div className="flex items-center gap-2 text-faint">
              <span className="dot dot-pulse" aria-hidden="true" />
              <span className="text-xs tracking-[0.14em]">cipher://protocol &gt; decode</span>
            </div>

            <div className="mt-5 flex flex-col gap-3">
              {LINES.map((l) => (
                <div key={l.n} className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                  <span className="text-[color:var(--signal)]">&gt;</span>
                  <span className="text-faint">{l.n}</span>
                  <span className="tracking-[0.18em] text-paper">{l.op}</span>
                  <span className="text-muted">{l.text}</span>
                </div>
              ))}
            </div>

            <p className="mt-6 text-xs text-faint">
              &gt; end transmission. the vault never forgets a sealed answer.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
