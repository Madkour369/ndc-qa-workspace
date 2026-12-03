# TC-REISSUE-BIZ-10 (INFERRED)

Unblocked by TC-LIFE-05 (PNR V5X9YS, seat 14A + baggage C0CU + meal CHML bought before Book). Meal CHML and baggage C0CU are kept and moved to the new flight (EMDs still Booked). The seat is not kept consistently: seat 14A leaves passengersSelectedSeats and is kept only as a "Seat" ancillary I053 (1437.5 SAR) with no seat number; its EMD refund rules change to 0% refund. No ancillary is charged twice: Exchange modifyPrice base 0, tax 0, penalty 115, totalPayable 114.88 SAR (Correlation ID 9ca4feec-c58b-4053-8b0c-c6a6159bf5ed). Evidence: reissue/evidence/riyadhair-ne7/TC-LIFE-05/.

- 01_Ancillary_GetAncillary: HTTP 200, CorrelationId f631554b-3a09-4894-b0c3-c2455fda08d7
- 02_SeatMap_Seat: HTTP 200, CorrelationId ec529162-1d74-4fd7-98a9-85cc050b731b
- 03_Ancillary_FareCheck: HTTP 200, CorrelationId 64298b76-798f-4d6a-8374-c9725dd12ca2
- 04_FlightBooking_Book: HTTP 200, CorrelationId c4775b91-8dd2-46cc-951c-45e0d43908a1
- 05_FlightBooking_Retrieve: HTTP 200, CorrelationId 302ff29a-58f1-4bdb-b537-5d48083d0796
- 06_Reissue_Eligibility: HTTP 200, CorrelationId e3f6ae35-6689-46a2-b998-32ef533950f9
- 07_Reissue_Reshop: HTTP 200, CorrelationId 7ddba8a1-a146-4f9a-88e6-b2da12e657dd
- 08_Reissue_Reprice: HTTP 200, CorrelationId df79af81-95c0-4017-9dba-ca40ae3db9aa
- 09_Reissue_Exchange: HTTP 200, CorrelationId 9ca4feec-c58b-4053-8b0c-c6a6159bf5ed
