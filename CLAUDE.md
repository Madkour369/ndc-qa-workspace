# NDC Integration QA workspace — Reissue phase

## Layout
- `availability/` — closed Availability audit (read-only; see its README). Do not edit.
- `reissue/` — current module: test cases, evidence, reports and bug drafts for the Reissue flow.
- `reissue/docs/postman-reissue-flow.md` — endpoint/variable reference for `NDC Integrations - Automated Copy 2`.

## Bug-reporting rules for Reissue testing (set by the QC owner, 2026-11-29; mandatory)

1. **No Azure DevOps write without explicit approval.**
   Never create, update, comment on, attach to or change the state of any ADO work item (API, scripts such as
   `create_azure_bugs*.js`, or any other means) until the QC owner has approved that specific bug in chat.
   First present every candidate bug as:
   - a review table: draft ID, title, severity, endpoint, failing test case, proposed action (create / edit / drop);
   - a detailed draft per bug: Title, Severity, flow steps, Expected vs Actual (quoting the real supplier
     response: exact fields, error codes and messages), Correlation IDs, and the list of proposed attachments.
   Then wait. Push only the bugs approved, exactly as approved (including the owner's edits); drop the rest.

2. **Minimal single-chain evidence.**
   Evidence comes from ONE clean reproduction chain. For each distinct endpoint in that chain, attach exactly one
   request JSON and one response JSON, plus its Correlation ID. Never attach files from retries or redundant
   attempts. If the chain needed retries, run one clean chain again before drafting the bug.

3. **Authentic, supplier-backed content, sensitive data masked.**
   Every description and every PNG screenshot must show the actual response returned by the supplier (exact JSON
   fields, error codes/messages). No fabricated, generic or placeholder content. Mask API keys (`x-api-key`),
   PATs, tokens, raw PCCs and any other credential in every description, JSON attachment and screenshot.
