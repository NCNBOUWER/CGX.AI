# S8–S9: signed offline handoff reference

A peer review receipt can be verified offline without joining a network. The issuer signs one typed Five-Trit challenge for a named peer and an exact SHA-256 payload. The peer explicitly confirms the observed digest and signs a response bound to that challenge. The local verifier checks separately supplied Ed25519 public-key pins, scope, expiry, peer identity, and revocation before recording the first claim. The same issuer and nonce cannot be claimed twice in that SQLite ledger.

Run the completely synthetic fixture with any small, non-sensitive local test file:

```sh
node tools/offline-handoff.mjs fixture INPUT local-claims.db synthetic-handoff.ft5
node tools/templates.mjs inspect synthetic-handoff.ft5
```

The two demonstration keys are ephemeral and generated in memory. Only public trust records, messages and the receipt enter the export. The test does not enroll an independent node. In a future integration, trust pins, revocation state, observed bytes, and time must come from the authorized host rather than the incoming packet. The replay ledger applies to the selected local database. This reference does not implement cross-node consensus, policy authority, an execution lease, network transport, native admission, or H6. Authentic signatures under selected keys are not proof of those things.

The sample tests cover wrong identities and bytes, invalid signatures, revoked peers, expiry, and repeat claims after the database reopens. S8 and S9 enumerate this fixture separately from their unbound live capabilities.
