# ADO #81030 - [Reshop] modifyPrice.taxesAndFees is empty while taxDifference > 0

- Retest date: 2026-12-13, environment ne6 (https://ndc-integration-stg-ne-6.calmplant-96dd21b3.northeurope.azurecontainerapps.io/), supplier EgyptAir, selector EGY
- **Verdict: FAIL (partially fixed)**
- Reshop modifyPrice.taxesAndFees is no longer empty and its sum equals taxDifference (13 EGP), but all 16 Reshop offers list one aggregate code TAX=13 instead of the real tax codes. Reprice for the same offer (cid 27da4cd1-cef4-4e92-aff5-91d4bf99275c) lists Q7=2 + XL=11. The bug expects Reshop to list the taxes the same as Reprice.
- PNRs: Z8I4KJ (voided)

## Chain

| # | Step | Endpoint | HTTP | Correlation ID | File |
|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 391c1c5b-fc5c-4cf4-96e5-9a35ddb24c06 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | ec972f42-7b6f-4a2a-8366-89f4ce8ef3bb | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | c5e5a577-e4c4-4f5a-b8a9-a88ec85d8953 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | bf57128d-3537-4214-91ba-c8bf3a34c47b | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | fdd35ab7-2ce7-4bf4-9d5e-dc656fd100ea | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | be16d03f-4f48-433d-9a09-57a4e2f7d7de | 06_Eligibility_req_res.json |
| 7 | Reshop | POST api/v2/Reissue/Reshop | 200 | 9bd0d4c2-fa39-4499-b370-613975e6fe2f | 07_Reshop_req_res.json |
| 8 | Reprice | POST api/v2/Reissue/Reprice | 200 | 27da4cd1-cef4-4e92-aff5-91d4bf99275c | 08_Reprice_req_res.json |

## Observations

- Regraded by QC: the automatic check only tested empty list / sum; the codes are a generic TAX, so the caller still cannot see which taxes make up taxDifference.
- booked offer 11369 EGP: MS905 CAI-DXB 2027-01-12T13:45:00
- PNR Z8I4KJ / gdsPNR 
- Reshop: 16 offers, 16 with taxDifference > 0; defects: none
- Reshop offer0 modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"TAX","amount":{"amount":13,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"TAX","amount":{"amount":13,"currency":"EGP"}}]}]}
- Reprice modifyPrice: {"totalPayableWithoutPenalty":{"amount":13,"currency":"EGP"},"taxDifference":{"amount":13,"currency":"EGP"},"baseDifference":{"amount":0,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"totalPayable":{"amount":1513,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP"}},{"code":"XL","amount":{"amount":11,"currency":"EGP"}}],"passengerFareBreakdown":[{"passengerTypeCode":"ADT","passengerQuantity":1,"paxTotalAmount":{"amount":1513,"currency":"EGP"},"paxBaseAmount":{"amount":0,"currency":"EGP"},"paxTotalTaxAmount":{"amount":13,"currency":"EGP"},"penalty":{"amount":1500,"currency":"EGP"},"taxesAndFees":[{"code":"Q7","amount":{"amount":2,"currency":"EGP
- Chain stops after Reprice on purpose (no Exchange) so the PNR can be voided; the bug is in the Reshop response.
- cleanup Z8I4KJ: Void 200 cid 63b09dfe-22ad-46e2-bcac-0dbd47c2517f; tickets after: none; bookingStatus undefined => VOIDED
