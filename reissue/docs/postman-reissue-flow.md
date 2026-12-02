# Reissue flow — Postman reference (`NDC Integrations - Automated Copy 2`)

Source: `reissue/postman/NDC Integrations - Automated Copy 2.postman_collection.json` (v2.1, 21 requests) and its
environment, copied 2026-11-29 from `Downloads\Postman_Collection-20261129T083341Z-1-001\`.

## Common to every request
- **Method / auth:** every call is `POST` with a raw JSON body. There is no collection-level auth, and no collection
  variables or collection scripts.
- **Headers:** `x-api-key: {{apiKey}}`, `Client-Id: {{clientId}}` (`NDC-Core`). No `CorrelationId` header is sent by
  the collection; it must be added to capture Correlation IDs for evidence.
- **Body base:** `supplier`, `credentialsSelector`.
- **Environment defaults:** `baseUrl = https://localhost:7194/` (must be replaced with the App Service URL),
  `apiKey` empty, `supplier = FlyDubai`.
- **Scripts:** every request starts with the same helper block (`env`, `flag`, `getJson`, `setJson`, `skip`,
  `stopRun`, `okJson`). `okJson` asserts HTTP 200; on any other status it fails the test and stops the run
  (`setNextRequest(null)`).

## End-to-end path to a ticketed order, then the reissue

| # | Folder / request | Endpoint | Runs when | Reads | Sets | Assertions |
|---|---|---|---|---|---|---|
| 1 | 1. Shop / Search | `api/v2/FlightSearch/Search` | always (clears all ids) | route, date and passengers are **hard-coded in the body**: DXB→MCT 2026-12-18, ADT1 + CHD1 + INF1, `isDebug: true`, `applyUpselling` | `searchResponseId`, `offerId` (`offerIndex`, or auto = first offer fitting the switches), `adtCount/chdCount/infCount` | 200, offers > 0 |
| 2 | 1. Shop / UpSelling | `api/v2/FlightSearch/UpSelling` | `useUpsell=true` | `searchResponseId`, `offerId` | `priceResponseId/OfferId`, `currentResponseId/OfferId` | 200 |
| 3 | 1. Shop / FareConfirm | `api/v2/FlightSearch/FareConfirm` | always (its upsell skip is commented out) | `searchResponseId`, `offerId` | `priceResponseId/OfferId`, `currentResponseId/OfferId` | 200, `selectedOffer.offerId` |
| 4 | 1. Shop / GetOfferBundles | `api/v2/bundles/GetOfferBundles` | `useBundle=true` | `priceResponseId/OfferId` | `selectedBundlesJson` | 200 |
| 5 | 2. Passengers / AddPassengerDetails | `api/v2/Passenger/AddPassengerDetails` | always | `priceResponseId/OfferId`, `passengersListJson`, `contactsListJson` (built in pre-request from the counts: ADT 30y, CHD 8y, INF 1y linked to an adult, passport `A<runTag>NN`) | `surName`, `currentResponseId/OfferId` | 200, `offerId` |
| 6 | 2. Passengers / GetAncillary | `api/v2/Ancillary/GetAncillary` | `useAncillary=true` (default on, Baggage) | `currentResponseId/OfferId`, `selectedBundlesJson` | `currentResponseId/OfferId`, `isFareCheckRequired`, `selectedAncillariesJson` | 200 |
| 7 | 2. Passengers / SeatMap | `api/v2/SeatMap/Seat` | `useSeatMap=true` (default on, Exit preference) | `currentResponseId/OfferId`, `selectedBundlesJson` | `selectedSeatsJson` (ids not taken from this response) | 200 |
| 8 | 2. Passengers / FareCheck | `api/v2/Ancillary/FareCheck` | `useFareCheck=true` | current ids, `selectedAncillariesJson`, `selectedSeatsJson` | `currentResponseId/OfferId` | 200, `selectedOffer.offerId` |
| 9 | 3. Order / Hold | `api/v2/FlightBooking/Hold` | `bookingMode=Hold` (default) | current ids, ancillaries, seats | `pnr`, `gdsPnr`, `bookingToken` | 200, `pnr` |
| 10 | 3. Order / PnrReprice | `api/v2/FlightBooking/PnrReprice` | Hold + `afterHold=Ticket` + `repriceBeforeTicket` | `pnr`, `gdsPnr`, `bookingToken`, `surName` | — | 200 |
| 11 | 3. Order / BookAfterHold | `api/v2/FlightBooking/BookAfterHold` | Hold + `afterHold=Ticket` | PNR fields | `pnr`, `gdsPnr`, `bookingToken`, `voidTicketsJson` | 200, tickets > 0 |
| 12 | 3. Order / CancelAfterHold | `api/v2/FlightBooking/CancelAfterHold` | Hold + `afterHold=Cancel` | PNR fields | — | 200, `cancelled === true` |
| 13 | 3. Order / Book | `api/v2/FlightBooking/Book` | **always** (its `bookingMode` skip is commented out) | current ids, `selectedBundlesJson` | `pnr`, `gdsPnr`, `bookingToken`, `voidTicketsJson` | 200, `pnr` |
| 14 | 4. After the order / Retrieve | `api/v2/FlightBooking/Retrieve` | `finalAction` Retrieve/Both | PNR fields + `surName` | `voidTicketsJson` | 200, `pnr` equals env |
| 15 | 4. After the order / Void | `api/v2/FlightBooking/Void` | `finalAction` Void/Both, non-voided tickets | PNR fields, `voidTickets` | — | 200, `voided === true` |

**Reissue lifecycle (`5. Reissue`):**

| # | Request | Endpoint | Body | Sets | Assertions |
|---|---|---|---|---|---|
| R1 | Eligibility | `api/v2/Reissue/Eligibility` | `pnr`, `gdsPNR`, `bookingToken` | clears `reissueResponseId/OfferId` | 200, `isChangeable` is boolean (a `false` value does **not** stop the run) |
| R2 | Reshop | `api/v2/Reissue/Reshop` | PNR fields + `searchCriteria` + `passengers` (**hard-coded**: DXB→MCT 2026-12-18, ADT1 + CHD1 + INF1) | `reissueResponseId` = `responseId`, `reissueOfferId` = `offers[0].offerId` | 200, `responseId`, offers ≥ 1, `offerId` |
| R3 | Reprice | `api/v2/Reissue/Reprice` | `responseId`, `selectedOfferId` (= Reshop ids) | replaces both with `responseId` + `selectedOffer.offerId` | 200, new `responseId`, `selectedOffer.offerId` |
| R4 | Exchange | `api/v2/Reissue/Exchange` | `responseId`, `selectedOfferId` (= Reprice ids) | clears both ids (only after a 200) | 200, `pnr` string, `selectedOffer` object; logs `tickets{ticketNumber,ticketStatus}` |
| R5 | Retrieve | `api/v2/FlightBooking/Retrieve` | PNR fields + `surName` | `voidTicketsJson` | 200, `pnr` equals env |

**ID chain:** `pnr` / `gdsPnr` / `bookingToken` (from Book or BookAfterHold) → Eligibility, Reshop and Retrieve.
`reissueResponseId` / `reissueOfferId`: Reshop → Reprice (replaced) → Exchange (cleared). Ticket numbers are
kept only inside `voidTicketsJson`; there is no `ticketNumber` variable.

## Collection behaviours to account for before testing
1. **Book always runs.** Its `bookingMode` skip is commented out, so a full folder run with `bookingMode=Hold`
   does Hold → PnrReprice → BookAfterHold and then **Book again**, creating a second ticketed order and
   overwriting `pnr`.
2. **`1. Shop / New Request`** is an empty `GET /` placeholder. It fails in a collection run.
3. **Reshop searchCriteria and passengers are fixed in the body**, on the same date as the original Search. They
   must be edited per test case to match the original order's passengers and the requested change.
4. **Exchange does not update `pnr`.** If the supplier returns a different PNR, the R5 Retrieve still uses the
   original one.
5. **Eligibility logs `reissuePnr`**, a variable that does not exist (the log line prints an empty PNR). The
   `reissuePnr` check in Reshop is commented out.
6. **No `CorrelationId` header** is sent anywhere. It must be added for evidence capture.
7. **Ticketing calls are irreversible on the supplier side:** Book, BookAfterHold and Exchange issue real
   tickets; Void voids them.
