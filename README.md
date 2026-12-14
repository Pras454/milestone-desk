# MilestoneDesk

A complete web app for freelance milestone payment disputes on
GenLayer, submitted under Builder > Projects. The milestone terms
(statement of work: deliverables, acceptance criteria, deadline, and
full/partial/withhold payment rules) are published as a public page;
a dispute is opened with the project, the terms URL, and a dispute
type; a delivery report page is attached; GenLayer validators fetch
both pages, judge them with an LLM under consensus, and record
`release_full`, `release_partial`, `withhold`, or an honest
`inconclusive` on-chain — one agreed record the freelancer, the
client, and any marketplace can all cite before escrowed milestone
money moves.

Live app: https://pras454.github.io/milestone-desk/

The app explains the workflow, reads the live dispute list directly
from Studionet in the browser (genlayer-js via CDN), and generates a
delivery-report evidence JSON plus the exact `create_dispute`
arguments for a new dispute. It never asks for keys or funds; writes
are submitted in GenLayer Studio (linked from the app).

## What is new here

This is a new product in a new domain (freelance milestone payments),
distinct from our WarrantyDesk project and our standalone Intelligent
Contract submissions (DeliveryProofJudge, PriceGuard,
AllergenMenuJudge, RentalDepositJudge, WarrantyClaimJudge): a new
backend contract (`MilestoneDisputeJudge`) plus a user-facing web
frontend with a real dispute workflow. No earlier submission is
reused.

## Deployed (Studionet, chain 61999)

- Contract: `0xC59df3c5A6551DdC4f4283f6C8cdE8034DE73Ce6`
- Deploy tx: `0xbccd194ddb7d70db638e76b1956894a07383c024485b48dd95630dafd8cf60cb`
- Explorer: https://explorer-studio.genlayer.com/address/0xC59df3c5A6551DdC4f4283f6C8cdE8034DE73Ce6
- Studio: https://studio.genlayer.com/?import-contract=0xC59df3c5A6551DdC4f4283f6C8cdE8034DE73Ce6
- Agent wallet: `0x7938801e593FFfab846179728591fcaaAE546fc6`

## Verified live (15 Dec 2026, Studionet)

Test evidence: small public JSON documents in `evidence/` (milestone
terms with deliverables, acceptance criteria, deadline, and
full/partial/withhold payment rules; delivery reports stating what
was handed over and when). Full output in `test-output.txt`;
`total_disputes()` returned 5.

| Dispute | Type / evidence | Result | Resolve/cancel tx |
|---|---|---|---|
| 0 | `work_delivered`, all criteria met before deadline | `resolved` / `release_full` | `0x511ae4498ad7fc6457dc8612a9312b800d4df7f13b11bddea1f2952fb3597359` |
| 1 | `partial_delivery`, core delivered, confirmation email missing | `resolved` / `release_partial` | `0x865f6bc7e92a1a6c50d6cb63752e420080f227a9f2c722d0609006638513cc4a` |
| 2 | `no_delivery`, nothing delivered 4 days past deadline | `resolved` / `withhold` | `0x023148f044c8599d30e3264453e9b0cd1c2763e5ab091d6a3b03922f99fb9bc9` |
| 3 | `quality`, terms only, no delivery evidence | `resolved` / `inconclusive` | `0xfc3f5da50596abfa6350e7e5dca341fdb0682ba01ba31f5629bba3e75b8f675d` |
| 4 | `late_delivery` | `cancelled` by creator | `0x19c302c43833f244eecc84a6c4862d3c9eb1e074a935c6b3cbdfc5be8303db1a` |

## API

- `create_dispute(project_label, terms_url, dispute_type) -> dispute_id`
  (dispute types: `work_delivered`, `partial_delivery`,
  `late_delivery`, `quality`, `no_delivery`)
- `add_evidence(dispute_id, evidence_url)` — once, while open
- `resolve_dispute(dispute_id) -> release_full | release_partial | withhold | inconclusive`
- `cancel_dispute(dispute_id)` — creator only, unresolved disputes only
- `get_dispute(dispute_id)`, `total_disputes()`

Lifecycle: `open -> evidence_added -> resolved | cancelled`. Input
guards: label 3–120 chars, https pages only, fixed dispute types,
unknown/closed disputes rejected. Fetched pages are untrusted data;
instructions inside them are ignored, and validators independently
re-judge before agreeing.

## Run

```bash
npm install
node deploy.mjs   # deploys contracts/milestone_dispute_judge.py
node test.mjs     # live lifecycle test (all four verdicts + cancel)
```

Scripts read the agent key from `~/workspace/genlayer/agent-wallet.key`
(outside this repo, never committed). The frontend is `index.html`
(static, no build step).

AI assistance was used to build this app and contract. Studionet is a
test network; verdicts are a shared record, not a court decision.
