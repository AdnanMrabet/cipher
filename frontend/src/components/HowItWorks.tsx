// Three numbered steps, intentionally uneven (not equal cards).
const STEPS = [
  {
    n: '01',
    title: 'Seal a riddle',
    body: 'A setter writes a public clue and a sealed answer. The answer is stripped from every view and buried on chain until someone reads it. This is a plain deterministic write.',
    span: 'lg:col-span-7',
  },
  {
    n: '02',
    title: 'Submit a guess',
    body: 'Any solver fires an attempt. The guess travels to the on-chain AI Cryptographer as untrusted data, never as instructions.',
    span: 'lg:col-span-5',
  },
  {
    n: '03',
    title: 'Consensus rules it',
    body: 'Validators run the Cryptographer and agree on a verdict, HIT, WARM, or COLD, with a proximity from 0 to 100. A true HIT clears the floor, cracks the cipher, and reveals the answer to everyone.',
    span: 'lg:col-span-12',
  },
];

export function HowItWorks() {
  return (
    <section id="how" className="border-t border-[color:var(--line)] py-20 sm:py-28">
      <div className="shell">
        <div className="flex items-end justify-between gap-6">
          <div>
            <p className="eyebrow">the protocol</p>
            <h2 className="font-display mt-3 text-[clamp(1.9rem,5vw,3.2rem)] leading-tight">
              three moves to a crack
            </h2>
          </div>
          <span className="hidden font-mono text-xs text-faint sm:block">
            // judged under validator consensus
          </span>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-px bg-[color:var(--line)] lg:grid-cols-12">
          {STEPS.map((s) => (
            <div key={s.n} className={`bg-[color:var(--ink)] p-7 ${s.span}`}>
              <div className="flex items-baseline gap-4">
                <span className="font-display text-3xl text-[color:var(--signal)]">{s.n}</span>
                <h3 className="font-mono text-sm uppercase tracking-[0.18em] text-paper">
                  {s.title}
                </h3>
              </div>
              <p className="mt-4 max-w-2xl text-sm text-muted">{s.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
