```
C I P H E R
// a sealed answer. warmer, warmer, cold. crack it first.
```

Someone hides a word. You cannot see it, but an on-chain AI can, and it will tell you only how close you are getting. Guess by guess, the field narrows, until one solver lands the HIT and the secret decrypts in front of everyone. Built on GenLayer.

## The loop

A setter poses a riddle: a clue everyone can read and an answer nobody can. You read the clue and submit a guess. An AI Cryptographer compares your guess to the sealed answer and rules one of three things.

- HIT, you named the thing. The riddle cracks, the answer is revealed, and you are recorded as the one who broke it.
- WARM, you are close, related, or in the right family. The proximity gauge heats up.
- COLD, you are nowhere near.

It also returns a proximity from 0 to 100. The first true HIT ends the race.

## Why a chain has to hold the secret

Judging whether a guess means the same thing as a hidden answer is a judgement of meaning, the kind only a language model can make, allowing synonyms, plurals, and near-misses. But a model is opaque, and its phrasing wanders between runs, so a chain cannot settle on its words. Cipher splits it:

- The Cryptographer returns a VERDICT (HIT, WARM, or COLD) and a proximity number. Validators independently re-run the call and must agree on the verdict exactly and the proximity within a tolerance. The hint it writes is never compared and never contains the answer.
- The answer lives sealed in contract storage, stripped from every view while the riddle is open, and a true HIT (verdict plus a deterministic proximity floor) is what flips it to solved and reveals it. Every validator computes the identical resolution.

The agreement rule is a custom validator passed to `gl.vm.run_nondet_unsafe`, never `strict_eq`. On a public testnet a determined actor can read raw state; treat the seal as the game, not as cryptographic custody.

## Calls

`pose_riddle(clue, answer)` seals a new riddle. `guess(riddle_id, attempt)` is the consensus move that rules a guess and may crack the riddle. Reads: `get_riddles(start)`, `get_riddle(id)`, `get_guesses(riddle_id, start)`, `get_stats()`. No backend, no database, no stake.

## Look and feel

A scrolling page in a cryptic monochrome terminal: a split two-row header, a glitching hero of redaction bars, the open riddles each with a warm/cold gauge and a guess log, and a footer built around a single big CRACKED versus SEALED counter. A custom crosshair cursor tracks the screen. Built with Next.js (static export), framer-motion, and hand-drawn SVG; type in Major Mono Display, Chivo, and Chivo Mono. No images.

## Where

Live at https://adnanmrabet.github.io/cipher/ , contract `0xb83Bcb47D046e1367CFdb6319337b60c66C9c65c` (verify on the explorer at https://explorer-bradbury.genlayer.com/address/0xb83Bcb47D046e1367CFdb6319337b60c66C9c65c ), first sealed in transaction `0x8e23d69825559ee1bea7455a82905c0fdf99407cd5f3f1953a13144a2b7e104f` , and you can claim test GEN for fees at https://testnet-faucet.genlayer.foundation/ .

## Run it

```bash
genvm-lint lint contracts/contract.py
gltest tests/integration/ -v -s --network studionet
cd frontend && npm install && npm run dev
```

A browser wallet on GenLayer Bradbury Testnet and a little faucet GEN cover the fees. Nothing is staked. Pose a riddle, or start guessing. Warmer.
