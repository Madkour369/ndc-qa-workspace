# MS-SPL-POS-07 - Abandoning a split after Reshop/Reprice changes nothing on the parent PNR

- Run: 2026-12-15T12:15:14.154Z -> 2026-12-15T12:16:31.087Z, environment https://ndc-integration-stg-ne-5.calmplant-96dd21b3.northeurope.azurecontainerapps.io/, supplier EgyptAir, selector EGY
- Area: Split abandon; type: Positive
- **Verdict: PASS**
- split Reshop 200
- PNRs: ZJFF7X (voided/cancelled)

## Checks

| # | Check | Verdict | Detail | Correlation ID |
|---|---|---|---|---|
| 1 | split Reprice returns no PNR (79682) | PASS | HTTP 200; pnr  | de763faf-b06f-400a-8398-d181d79a9f69 |
| 2 | abandoned split changes nothing on the PNR (passengers, tickets, segments, status) | PASS | before {"pax":["PAX2","PAX3"],"tk":{"PAX2":"772453758688(Booked)","PAX3":"772453758689(Booked)"},"seg":["905@2027-01-14T13:45:00"],"st":"Booked"} / after {"pax":["PAX2","PAX3"],"tk":{"PAX2":"772453758688(Booked)","PAX3":"772453758689(Booked)"},"seg":["905@2027-01-14T13:45:00"],"st":"Booked"} | 358df8a9-8dc2-409c-a216-d40c8d3f85e6 |

## Chain

| # | Step | Endpoint | HTTP | ms | Correlation ID | File |
|---|---|---|---|---|---|---|
| 1 | Search | POST api/v2/FlightSearch/Search | 200 | 1380 | 11424c46-66fe-484a-81e7-558e67ba1015 | 01_Search_req_res.json |
| 2 | FareConfirm | POST api/v2/FlightSearch/FareConfirm | 200 | 1049 | 17f5e5c0-bb67-4097-b1f7-7a9a04205663 | 02_FareConfirm_req_res.json |
| 3 | AddPassengerDetails | POST api/v2/Passenger/AddPassengerDetails | 200 | 218 | 76a2bc03-4de8-4380-b459-43ac6c9e1df9 | 03_AddPassengerDetails_req_res.json |
| 4 | Book | POST api/v2/FlightBooking/Book | 200 | 21683 | 02d92c62-2a62-4b2e-a742-a92595e0ef65 | 04_Book_req_res.json |
| 5 | Retrieve | POST api/v2/FlightBooking/Retrieve | 200 | 7951 | 9dec1051-59d1-4c77-b10a-1ee66097c3fc | 05_Retrieve_req_res.json |
| 6 | Eligibility | POST api/v2/Reissue/Eligibility | 200 | 4802 | 0b26bba9-55a6-423b-9ca3-45f5c49af845 | 06_Eligibility_req_res.json |
| 7 | Reshop_Split | POST api/v2/Reissue/Reshop | 200 | 10050 | 3380e983-ccc9-440d-8c7b-1796834baa8c | 07_Reshop_Split_req_res.json |
| 8 | Reprice_Split | POST api/v2/Reissue/Reprice | 200 | 2854 | de763faf-b06f-400a-8398-d181d79a9f69 | 08_Reprice_Split_req_res.json |
| 9 | Retrieve_AfterAbandon | POST api/v2/FlightBooking/Retrieve | 200 | 8149 | 358df8a9-8dc2-409c-a216-d40c8d3f85e6 | 09_Retrieve_AfterAbandon_req_res.json |

## Observations

- offer 22666 EGP canBeHeld true: MS905 CAI-DXB 2027-01-14T13:45:00
- PNR ZJFF7X gdsPNR ; passengers ["PAX2:ADT","PAX3:ADT"]; isSplitPnrSupported false; voidCapability FullVoidOnlyAllowed; tickets {"PAX2":"772453758688(Booked)","PAX3":"772453758689(Booked)"}
- advertised split capability: Retrieve.isSplitPnrSupported=false, Eligibility.isSplitSupported= (isChangeable true) -> graded as NO split support
- cleanup ZJFF7X: Void 200 cid a23a808d-432c-405e-a1a8-eff348ec265d ; after: Retrieve 409 => VOIDED/CANCELLED
