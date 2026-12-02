# PNR cleanup summary: OmanAirV17 Reissue run (UAT, 2026-11-29)

Host: ndc-supplier-integration-uat.azurewebsites.net  |  supplier OmanAirV17, selector EGY

**11 PNRs created. 11 of 11 are voided or cancelled. 0 PNRs left with an active ticket.**

| Key | PNR | gdsPNR | Purpose | Pax | Tickets (all) | Final status | Void/cancel CorrelationId |
|---|---|---|---|---|---|---|---|
| A | IJWLGD | 2P3MYZ | Date-change chain, then 2nd consecutive exchange (1 ADT DXB-MCT) | 1 ADT | 91022013784273(Voided), 91022013784494(Voided), 91022013784505(Voided) | **Voided** | 02cc1ceb-1101-414c-bd0a-514dd485833e |
| B | IJCGSW | O2TBW1 | Exchange validations, stale ids, destination change MCT->DOH (1 ADT MCT-DXB) | 1 ADT | 91022013784284(Voided), 91022013784516(Voided), 91022013784520(Voided) | **Voided (only with voidTickets omitted; voiding "all current tickets" returned 400)** | 3276a342-6fb2-4bb0-9dbe-b92183092724 |
| C | ICFDAU | 2LL7UZ | Read-only: ADT+CHD+INF Eligibility, Reshop, breakdown | 1 ADT + 1 CHD + 1 INF | 91022013784295(Voided), 91022013784306(Voided), 91022013784310(Voided) | **Voided** | 100003b2-e1a4-4847-aa5b-b3465e1a3b18 |
| D | IFXSCV | O4TBW1 | Combined date+destination exchange with 2-minute gap (ADT+CHD) | 1 ADT + 1 CHD | 91022013784321(Voided), 91022013784332(Voided), 91022013784531(Voided), 91022013784542(Voided) | **Voided** | 34751c76-aa6a-491f-942a-0975f0a25fd3 |
| E | IDABWR | 2QL7UZ | Read-only ADT+INF and fault-injection flows | 1 ADT + 1 INF | 91022013784343(Voided), 91022013784354(Voided) | **Voided** | dfd09204-d2c6-4754-8583-c51afe25cc5c |
| F | IFSZNP | O6TBW1 | Economy->Business upgrade exchange (2 ADT) | 2 ADT | 91022013784365(Voided), 91022013784376(Voided), 91022013784553(Voided), 91022013784564(Voided) | **Voided** | e79b27f3-5acd-4bd8-9a92-af64d98d7db4 |
| G | IAXBLN | 2TL7UZ | 9 passengers (5 ADT, 2 CHD, 2 INF) exchange | 5 ADT + 2 CHD + 2 INF | 91022013784380(Voided), 91022013784391(Voided), 91022013784402(Voided), 91022013784413(Voided), 91022013784424(Voided), 91022013784435(Voided), 91022013784446(Voided), 91022013784450(Voided), 91022013784461(Voided), 91022013784575(Voided), 91022013784586(Voided), 91022013784590(Voided), 91022013784601(Voided), 91022013784612(Voided), 91022013784623(Voided), 91022013784634(Voided), 91022013784645(Voided), 91022013784656(Voided) | **Voided** | 29a15102-175e-42d3-a7e4-f63e54504ad9 |
| H | IFEIPH | O8TBW1 | Business booking (downgrade Reshop) | 1 ADT | 91022013784472(Voided) | **Voided** | 2edc1248-0df9-4588-a47c-ed9df6f8d6a2 |
| HOLD1 | IJJLKG | OYSBW1 | Held booking (never ticketed); then CancelAfterHold | 1 ADT | none (hold) | **Hold cancelled via CancelAfterHold (bookingStatus undefined)** |  |
| HOLD2 | IHLGNP | OEUBW1 | Hold -> PnrReprice -> BookAfterHold -> reissue | 1 ADT | 91022013784660(Voided), 91022013784671(Voided) | **Voided** | 7cd5656b-b401-4f2e-9370-14d671ef8da6 |
| V | IBQCXA | 2WL7UZ | Never-reissued: Void regression and voided-booking negatives | 1 ADT | 91022013784483(Voided) | **Voided (Void 200 voided:true; Retrieve now returns 409 Order Canceled)** | 68546b11-4dfd-40ba-ae71-ab4d3f9add41 |

## How the voids were done

- Never-reissued PNRs: V2 Void returned 200 `{"voided":true}`.
- Reissued PNRs (A, B, D, F, G, HOLD2): V2 Void with `voidTickets` = the tickets Retrieve lists returned **HTTP 400** (see BUG-01). Void with `voidTickets` **omitted** returned 200 and voided every ticket in the order history (original, superseded and current), which is why the ticket lists above are longer than Retrieve showed.
- After a successful Void, V2 Retrieve of the PNR returns HTTP 409 "The order has been canceled." That 409 is how the final state was confirmed.
- HOLD1 was never ticketed. It was released with CancelAfterHold (HTTP 200).
