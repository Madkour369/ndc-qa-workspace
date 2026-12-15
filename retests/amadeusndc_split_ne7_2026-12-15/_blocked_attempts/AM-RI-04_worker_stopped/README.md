# AM-RI-04: worker stopped by QC during Book (2026-12-15 ~14:12 UTC)

Worker w7 was stopped (process kill) to reduce load on ne7 after repeated Book 409 "119" errors.
The kill landed after AddPassengerDetails (cid 5181e1e7-0ea8-4588-b1d9-9a219ac3f982) returned 200, so the Book
request had probably been sent already. No Book response was received, so no PNR and no bookingToken were captured.

If Amadeus created the order, it is an untracked booking on SM CAI-JED (2027-01-19, AM_DOFF=5), 1 ADT, AddPassengerDetails at 14:12:02 UTC, with passengers
of surname "Automation"; it cannot be retrieved or voided through the V2 API without the bookingToken.
Treat it as a possible orphan, together with the Book-409 orphan order IDs listed in FINDINGS.md.
AM-RI-04 is re-run in a later batch with a fresh PNR.
