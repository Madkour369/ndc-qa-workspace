# #66441 coverage map (Gulf Air ne6 run, 2026-12-14)

User Story #66441 is "Implement Oman Air Reissue". Its generic Reissue test cases were applied to Gulf Air.

CSV test cases: 158. Status: {"executed":103,"not-run":8,"partly":11,"n/a":28,"covered-other":8,"covered":122}

| ID | Scope | Category | Title | Coverage on Gulf Air |
|---|---|---|---|---|
| TC-RI-CAP-01 | RI-CAPCHECK | Positive | [Reissue][Response] Verify the four V2 Reissue endpoints are deployed on the target host and answer for the target supplier. | Executed: GF-POS-01 (FAIL) |
| TC-RI-CAP-02 | RI-CAPCHECK | Positive | [Reissue][Request] Validate which supplier enum value (OmanAirV17 or OmainAir) the Reissue endpoints accept. | Executed: GF-CAP-01 (PASS) |
| TC-RI-CAP-03 | RI-CAPCHECK | Positive | [Book]&[Retrieve]&[Void][Response] Verify ticketed Oman Air bookings can be created and voided on the target host for the reissue arrange and cleanup. | Executed: GF-CAP-02 (FAIL), GF-POS-01 (FAIL) |
| TC-RI-CAP-04 | RI-CAPCHECK | Negative | [Reissue][Response] Verify a supplier that has not implemented the common Reissue interface returns 409 OperationNotSupported. | Executed: GF-CAP-01 (PASS) |
| TC-RI-SEARCH-POS-01 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a date change on a one-way single-segment ticket returns reissue options on the new date. | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-07 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-SEARCH-POS-02 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a date change on the outbound only of a round trip returns options that keep the inbound unchanged. | Executed: GF-POS-02 (FAIL) |
| TC-RI-SEARCH-POS-03 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a date change on the inbound only of a round trip returns options that keep the outbound unchanged. | Executed: GF-POS-02 (FAIL) |
| TC-RI-SEARCH-POS-04 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a whole-itinerary date change on a round trip returns options with both directions moved. | Executed: GF-POS-02 (FAIL) |
| TC-RI-SEARCH-POS-05 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a destination change returns options to the new destination from the original origin. | Executed: GF-POS-08 (FAIL) |
| TC-RI-SEARCH-POS-06 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify an origin change returns options from the new origin to the original destination. | Executed: GF-POS-09 (FAIL) |
| TC-RI-SEARCH-POS-07 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify changing both origin and destination in one request returns options for the new city pair. | Executed: GF-POS-09 (FAIL) |
| TC-RI-SEARCH-POS-08 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify an RBD change within the same cabin returns options in the requested booking class. | Executed: GF-POS-11 (FAIL) |
| TC-RI-SEARCH-POS-09 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a cabin upgrade from Economy to Business returns Business-cabin options. | Executed: GF-POS-06 (FAIL) |
| TC-RI-SEARCH-POS-10 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a cabin downgrade from Business to Economy returns Economy-cabin options. | Executed: GF-POS-07 (BLOCKED) |
| TC-RI-SEARCH-POS-11 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a combined date, destination and booking-class change in one request returns options that satisfy all three. | Executed: GF-POS-11 (FAIL) |
| TC-RI-SEARCH-POS-12 | RI-SEARCH | Positive | [ReissueSearch][Response] Verify a date change on a connecting two-segment journey returns options with both segments re-planned consistently. | Executed: GF-POS-10 (FAIL) |
| TC-RI-SEARCH-NEG-01 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a trip-type change from one-way to round trip is rejected. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-02 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a trip-type change from round trip to one-way is rejected. | Executed: GF-VAL-02 (PASS) |
| TC-RI-SEARCH-NEG-03 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a round trip changed into an open jaw (inbound origin differs from outbound destination) is handled as a trip-type c | Executed: GF-VAL-02 (PASS) |
| TC-RI-SEARCH-NEG-04 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a request whose new itinerary equals the original is rejected or returns no options. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-05 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a request with no change criteria at all is rejected. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-06 | RI-SEARCH | Negative | [ReissueSearch][Request] Verify the response when the requested booking class is sold out on the requested date. | Not run: no sold-out booking class available on staging |
| TC-RI-SEARCH-NEG-07 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a new departure date in the past is rejected. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-08 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate origin equal to destination is rejected. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-09 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate malformed airport codes in the change request are rejected. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-NEG-10 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate an unknown pnr is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-SEARCH-NEG-11 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a valid pnr with a bookingToken from another booking is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-SEARCH-NEG-12 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a reissue request that names a passenger or ticket not on the PNR is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-SEARCH-NEG-13 | RI-SEARCH | Negative | [ReissueSearch][Request] Validate a reissue request sent with a different supplier value than the one that booked the PNR is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-SEARCH-BND-01 | RI-SEARCH | Boundary | [ReissueSearch][Request] Validate new departure date boundaries today, today+1 and the last bookable schedule date. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEARCH-BND-02 | RI-SEARCH | Boundary | [ReissueSearch][Request] Verify the reissue cut-off before the original departure (original flight at D+1 versus D+14). | Not run: original flight at D+1 not booked (reissue cut-off not configured for Gulf Air) |
| TC-RI-SEARCH-BND-03 | RI-SEARCH | Boundary | [ReissueSearch][Request] Verify an infant who turns 2 before the new travel date is rejected or re-typed as a child. | Not run: needs passengers whose age crosses the INF/CHD limit between the booked and the new date |
| TC-RI-SEARCH-BND-04 | RI-SEARCH | Boundary | [ReissueSearch][Request] Verify a child who turns 12 before the new travel date is rejected or re-typed as an adult. | Not run: needs passengers whose age crosses the INF/CHD limit between the booked and the new date |
| TC-RI-SEARCH-BND-05 | RI-SEARCH | Boundary | [ReissueSearch][Request] Verify passenger ages one day inside the INF and CHD limits on the new date keep their types. | Not run: needs passengers whose age crosses the INF/CHD limit between the booked and the new date |
| TC-RI-SEARCH-VAL-01 | RI-SEARCH | Validation | [ReissueSearch][Request] Validate each required field is rejected when missing, empty or of the wrong type. | Executed: GF-VAL-01 (FAIL), GF-NEG-01 (PASS) |
| TC-RI-SEARCH-VAL-02 | RI-SEARCH | Validation | [ReissueSearch][Response] Verify supplier, credentialsSelector, pnr and passengers in the response match the request. | Partly: Reshop response echoes supplier only (no credentialsSelector/pnr/passengers to compare) |
| TC-RI-SEARCH-VAL-03 | RI-SEARCH | Validation | [ReissueSearch][Response] Verify option ids and segment refs are unique and segment times are consistent. | Executed: GF-POS-01 (FAIL), GF-POS-02 (FAIL), GF-POS-03 (FAIL), GF-POS-04 (FAIL), GF-POS-05 (FAIL), GF-POS-06 (FAIL), GF-POS-08 (FAIL), GF-POS-09 (FAIL), GF-POS-10 (FAIL), GF-POS-11 (FAIL), GF-POS-12 (FAIL), GF-POS-15 (FAIL), GF-POS-16 (FAIL), GF-POS-17 (FAIL) |
| TC-RI-REVIEW-POS-01 | RI-REVIEW | Positive | [ReissueReview][Response] Verify Review of a selected option returns the full price breakdown and penalty text. | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-REVIEW-POS-02 | RI-REVIEW | Positive | [ReissueReview][Response] Verify Review returns a per-passenger breakdown for ADT, CHD and INF. | Executed: GF-POS-03 (FAIL), GF-POS-04 (FAIL) |
| TC-RI-REVIEW-VAL-01 | RI-REVIEW | Validation | [ReissueReview][Response] Verify Review echoes pnr, supplier, credentialsSelector and the selected option unchanged. | Executed: GF-POS-01 (PASS), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-REVIEW-VAL-02 | RI-REVIEW | Validation | [ReissueReview][Request] Validate each required Review field is rejected when missing, empty or of the wrong type. | Executed: GF-VAL-01 (PASS) |
| TC-RI-REVIEW-NEG-01 | RI-REVIEW | Negative | [ReissueReview][Request] Validate an option id from another PNR's reissue search is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-REVIEW-NEG-02 | RI-REVIEW | Negative | [ReissueReview][Request] Validate an option id from an earlier search is rejected after the search is re-run. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-REVIEW-NEG-03 | RI-REVIEW | Negative | [ReissueReview][Request] Validate an offerId from a new-booking V2 Search cannot be used for a reissue Review. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-REVIEW-BND-01 | RI-REVIEW | Boundary | [ReissueReview][Response] Verify repeated Reviews of the same option within the validity window return the same price. | Executed: GF-POS-17 (FAIL), GF-POS-01 (PASS), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS) |
| TC-RI-REVIEW-BND-02 | RI-REVIEW | Boundary | [ReissueReview][Request] Verify a Review sent after the reissue search has aged (5, 15, 30 minutes) is accepted or rejected as expired. | Not run: needs 5-30 minute waits between Reprice and Exchange |
| TC-RI-COMMIT-POS-01 | RI-COMMIT | Positive | [ReissueCommit][Response] Verify Commit with a valid review id and form of payment creates a Reissue PNR with new tickets. | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-COMMIT-POS-02 | RI-COMMIT | Positive | [ReissueCommit][Response] Verify an even exchange (amount due 0) completes without collecting payment. | Executed: GF-POS-17 (FAIL) |
| TC-RI-COMMIT-NEG-01 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate Commit without a prior Review (option id straight from Search) is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-COMMIT-NEG-02 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate a review id that belongs to another PNR is rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-COMMIT-NEG-03 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate a superseded review id is rejected after a newer Review exists for the same PNR. | Executed: GF-COM-01 (FAIL) |
| TC-RI-COMMIT-NEG-04 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate Commit after the Review validity has expired is rejected and asks for a new Review. | Not run: needs 5-30 minute waits between Reprice and Exchange |
| TC-RI-COMMIT-NEG-05 | RI-COMMIT | Negative | [ReissueCommit][Response] Verify the behaviour when the supplier price changes between Review and Commit. | N/A: needs supplier-side fault injection (price change, timeout, malformed response) |
| TC-RI-COMMIT-NEG-06 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate a duplicate Commit with the same review id does not issue a second ticket. | Executed: GF-COM-01 (FAIL) |
| TC-RI-COMMIT-NEG-07 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate two concurrent Commits with the same review id produce exactly one reissue. | Executed: GF-COM-01 (FAIL) |
| TC-RI-COMMIT-NEG-08 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate Commit is rejected when the original ticket was voided after Review. | Executed: GF-COM-02 (PASS) |
| TC-RI-COMMIT-NEG-09 | RI-COMMIT | Negative | [ReissueCommit][Request] Validate only one of two parallel reissue flows on the same PNR can be committed. | Executed: GF-COM-01 (FAIL) |
| TC-RI-COMMIT-NEG-10 | RI-COMMIT | Negative | [ReissueCommit][Response] Verify a supplier timeout during Commit returns a controlled error and leaves no half-issued state. | N/A: needs supplier-side fault injection (price change, timeout, malformed response) |
| TC-RI-COMMIT-NEG-11 | RI-COMMIT | Negative | [ReissueCommit][Response] Verify a malformed supplier response during Commit is mapped to the standard error model. | N/A: needs supplier-side fault injection (price change, timeout, malformed response) |
| TC-RI-COMMIT-NEG-12 | RI-COMMIT | Negative | [ReissueCommit][Response] Verify a declined form of payment rejects the Commit and keeps the original ticket valid. | N/A: V2 Exchange takes no form of payment in the request |
| TC-RI-COMMIT-VAL-01 | RI-COMMIT | Validation | [ReissueCommit][Request] Validate Commit with amount due > 0 and no form of payment is rejected. | N/A: V2 Exchange takes no form of payment in the request |
| TC-RI-COMMIT-VAL-02 | RI-COMMIT | Validation | [ReissueCommit][Request] Validate payment amount values that differ from the Review total are rejected. | N/A: V2 Exchange takes no form of payment in the request |
| TC-RI-COMMIT-VAL-03 | RI-COMMIT | Validation | [ReissueCommit][Request] Validate each required Commit field is rejected when missing, empty or of the wrong type. | Executed: GF-VAL-01 (PASS) |
| TC-RI-SPLIT-POS-01 | RI-SPLIT | Positive | [ReissueSplit][Response] Verify reissuing one adult of a two-adult PNR splits that adult onto a new PNR. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-POS-02 | RI-SPLIT | Positive | [ReissueSplit][Response] Verify a child can be reissued alone and is split onto a new PNR. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-POS-03 | RI-SPLIT | Positive | [ReissueSplit][Response] Verify an infant moves with its adult when the adult is reissued. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-POS-04 | RI-SPLIT | Positive | [ReissueSplit][Response] Verify reissuing the adult without an infant leaves the infant with its own adult. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-POS-05 | RI-SPLIT | Positive | [ReissueSplit][Response] Verify selecting every passenger reissues the whole PNR onto a new Reissue PNR without a split. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-NEG-01 | RI-SPLIT | Negative | [ReissueSplit][Request] Validate an infant cannot be reissued alone. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-NEG-02 | RI-SPLIT | Negative | [ReissueSplit][Response] Verify the behaviour when a split would leave a child alone on the original PNR. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-NEG-03 | RI-SPLIT | Negative | [ReissueSplit][Request] Validate a passenger selection with a duplicated passenger ref is rejected. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-NEG-04 | RI-SPLIT | Negative | [ReissueSplit][Response] Verify the recovery state when the split succeeds but the reissue on the new PNR fails. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-BND-01 | RI-SPLIT | Boundary | [ReissueSplit][Request] Validate splitting 1 and then 8 passengers out of a 9-passenger PNR. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-SPLIT-INT-01 | RI-SPLIT | Integration | [ReissueSplit][Response] Verify the original and the split PNR reference each other and stay consistent after the split. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| TC-RI-REPEAT-POS-06 | RI-REPEAT | Positive | [ReissueRepeat][Response] Verify a Reissue PNR can itself be reissued again. | Executed: GF-POS-12 (FAIL) |
| TC-RI-REPEAT-BND-02 | RI-REPEAT | Boundary | [ReissueRepeat][Request] Verify the number of repeat reissues allowed on one ticket chain. | Executed: GF-POS-12 (FAIL) |
| TC-RI-REPEAT-NEG-05 | RI-REPEAT | Negative | [ReissueRepeat][Request] Validate the original PNR's exchanged tickets cannot be reissued again. | Partly: after a reissue only the PNR is addressable (no ticket selection in Reshop); superseded-offer reuse covered by GF-COM-01 |
| TC-RI-DT-BIZ-01 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R01: Ticketed (Book) booking, Supported (date) change, Changeable with penalty fare, amount > 0, paymen | Executed: GF-BIZ-01 (FAIL), GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-07 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-13 (INFO), GF-POS-14 (INFO), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-DT-BIZ-02 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R02: Ticketed (BookAfterHold) booking, Supported (date) change, Changeable with penalty fare, amount >  | Executed: GF-POS-15 (FAIL) |
| TC-RI-DT-BIZ-03 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R03: Ticketed booking, Supported (date) change, Changeable, free fare, amount = 0, payment Absent. | Executed: GF-BIZ-01 (FAIL), GF-POS-17 (FAIL) |
| TC-RI-DT-BIZ-04 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R04: Ticketed booking, Supported (class up) change, Changeable with penalty fare, amount > 0, payment A | Executed: GF-POS-06 (FAIL) |
| TC-RI-DT-BIZ-05 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R05: Ticketed booking, Supported (date) change, Changeable with penalty fare, amount > 0, payment Decli | Executed: GF-BIZ-01 (FAIL) |
| TC-RI-DT-BIZ-06 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R06: Ticketed booking, Supported (date) change, Not changeable fare, amount n/a, payment Valid. | Executed: GF-BIZ-01 (FAIL) |
| TC-RI-DT-BIZ-07 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R07: Ticketed booking, Not supported (trip type) change, Changeable fare, amount n/a, payment Valid. | Covered: trip-type change OW->RT rejected with 409 BUSINESS_CONFLICT in GF-VAL-01 (Reshop_OW_to_RT_trip_type_change) |
| TC-RI-DT-BIZ-08 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R08: Ticketed booking, Supported (class down, new fare lower) change, Changeable fare, amount < 0 (resi | Executed: GF-POS-07 (BLOCKED) |
| TC-RI-DT-BIZ-09 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R09: Held (not ticketed) booking, Supported change, any fare, amount any, payment Valid. | Executed: GF-BIZ-02 (PASS), GF-POS-15 (FAIL) |
| TC-RI-DT-BIZ-10 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R10: Voided booking, Supported change, any fare, amount any, payment Valid. | Executed: GF-POS-01 (FAIL) |
| TC-RI-DT-BIZ-11 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R11: Cancelled (CancelHold) booking, Supported change, any fare, amount any, payment Valid. | Executed: GF-BIZ-02 (PASS) |
| TC-RI-DT-BIZ-12 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R12: Partly flown (outbound used) booking, Supported (inbound date) change, Changeable fare, amount any | N/A on staging: needs a partly flown booking (R12) or asynchronous ticketing (R13) |
| TC-RI-DT-BIZ-13 | RI-ELIGIBILITY | Business Rule | [Reissue][Response] Verify decision-table rule R13: Booked, tickets not yet issued (async) booking, Supported change, any fare, amount any, payment Va | N/A on staging: needs a partly flown booking (R12) or asynchronous ticketing (R13) |
| TC-RI-PRICING-BIZ-01 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the exchange penalty is returned in the existing rulesAndPenalties text format. | Executed: GF-POS-01 (FAIL), GF-POS-02 (FAIL), GF-POS-03 (FAIL), GF-POS-04 (FAIL), GF-POS-05 (FAIL), GF-POS-06 (FAIL), GF-POS-07 (FAIL), GF-POS-08 (FAIL), GF-POS-09 (FAIL), GF-POS-10 (FAIL), GF-POS-11 (FAIL), GF-POS-12 (FAIL), GF-POS-15 (FAIL), GF-POS-16 (FAIL), GF-POS-17 (FAIL) |
| TC-RI-PRICING-BIZ-02 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the penalty amount equals the supplier fare-rule exchange penalty for the booked fare. | Executed: GF-BIZ-01 (FAIL) |
| TC-RI-PRICING-BIZ-03 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the supplier change fee is included in the reissue total. | Executed: GF-BIZ-01 (FAIL) |
| TC-RI-PRICING-BIZ-04 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the reissue total reconciles: fare difference + tax difference + change fee + penalty = total, per passenger and over | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-07 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-PRICING-BIZ-05 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the change fee and penalty per passenger type (ADT, CHD, INF). | Executed: GF-POS-03 (FAIL), GF-POS-05 (FAIL), GF-POS-01 (PASS), GF-POS-02 (PASS), GF-POS-04 (PASS), GF-POS-06 (PASS), GF-POS-07 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-PRICING-BIZ-06 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify a cabin upgrade produces a positive fare difference. | Executed: GF-POS-06 (FAIL) |
| TC-RI-PRICING-BIZ-07 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the handling of a lower new fare (residual value) on a downgrade. | Executed: GF-POS-07 (BLOCKED) |
| TC-RI-PRICING-BIZ-08 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify taxes are recalculated for a destination change. | Executed: GF-POS-08 (FAIL) |
| TC-RI-PRICING-BIZ-09 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify no discount is applied to the reissue price. | N/A: discount business rule not defined (PO decision pending) |
| TC-RI-PRICING-BIZ-10 | RI-PRICING | Business Rule | [ReissueReview][Response] Verify the approved discount business rule is applied to the reissue price. | N/A: discount business rule not defined (PO decision pending) |
| TC-RI-PRICING-BIZ-11 | RI-PRICING | Business Rule | [ReissueCommit]&[Retrieve][Response] Verify the amount charged and the Reissue PNR price equal the Review total. | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-PRICING-BIZ-12 | RI-PRICING | Business Rule | [Reissue][Response] Verify all reissue amounts use the original booking currency with its correct decimal precision. | Executed: GF-POS-01 (FAIL), GF-POS-16 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-07 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-17 (PASS) |
| TC-RI-PRICING-BIZ-13 | RI-PRICING | Business Rule | [Reissue][Response] Verify reissue pricing for a booking made in a different currency. | Executed: GF-POS-16 (FAIL) |
| TC-RI-LOOKUP-POS-01 | RI-LOOKUP | Positive | [ReissueLookup][Response] Verify Lookup by Reissue PNR returns the reissued booking. | N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01) |
| TC-RI-LOOKUP-POS-02 | RI-LOOKUP | Positive | [ReissueLookup][Response] Verify Lookup by the original PNR shows its reissue history. | N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01) |
| TC-RI-LOOKUP-NEG-01 | RI-LOOKUP | Negative | [ReissueLookup][Request] Validate Lookup for an unknown or never-reissued PNR returns a not-found error. | N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01) |
| TC-RI-LOOKUP-VAL-01 | RI-LOOKUP | Validation | [ReissueLookup][Request] Validate each required Lookup field is rejected when missing, empty or of the wrong type. | N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01) |
| TC-RI-RETRIEVE-INT-01 | RI-RETRIEVE | Integration | [Retrieve][Response] Verify V2 Retrieve on the Reissue PNR returns the new itinerary, tickets and price. | Executed: GF-POS-01 (FAIL), GF-POS-02 (PASS), GF-POS-03 (PASS), GF-POS-04 (PASS), GF-POS-05 (PASS), GF-POS-06 (PASS), GF-POS-08 (PASS), GF-POS-09 (PASS), GF-POS-10 (PASS), GF-POS-11 (PASS), GF-POS-12 (PASS), GF-POS-15 (PASS), GF-POS-16 (PASS), GF-POS-17 (PASS) |
| TC-RI-RETRIEVE-INT-02 | RI-RETRIEVE | Integration | [Retrieve][Response] Verify V2 Retrieve on the original PNR after a whole-PNR reissue shows it as exchanged, not active. | Covered: Gulf Air reissues in place (same PNR, no separate Reissue PNR); the post-exchange Retrieve in GF-POS-01..17 shows the new tickets only |
| TC-RI-VOID-POS-01 | RI-VOID | Positive | [Void][Response] Verify a reissued ticket can be voided within the void window. | Executed: GF-POS-01 (FAIL) |
| TC-RI-VOID-BND-01 | RI-VOID | Boundary | [Void][Request] Validate voiding a reissued ticket after the void window is rejected. | Not run: needs the void window (end of day) to pass |
| TC-RI-VOID-NEG-01 | RI-VOID | Negative | [Void][Request] Validate the original, already-exchanged ticket cannot be voided after reissue. | Executed: GF-POS-01 (FAIL) |
| TC-RI-VOID-NEG-02 | RI-VOID | Negative | [CancelAfterHold][Request] Validate CancelAfterHold on a Reissue PNR is rejected. | Executed: GF-POS-01 (FAIL) |
| TC-RI-SEC-01 | RI-SECURITY | Security | [Reissue][Request] Validate each Reissue endpoint rejects a request with no x-api-key. | Executed: GF-SEC-01 (PASS) |
| TC-RI-SEC-02 | RI-SECURITY | Security | [Reissue][Request] Validate each Reissue endpoint rejects an invalid x-api-key. | Executed: GF-SEC-01 (PASS) |
| TC-RI-SEC-03 | RI-SECURITY | Security | [Reissue][Request] Validate each Reissue endpoint rejects a missing or invalid Client-Id. | Executed: GF-SEC-01 (PASS) |
| TC-RI-SEC-04 | RI-SECURITY | Security | [ReissueLookup][Response] Verify Lookup under a different credentialsSelector returns no data. | N/A: there is no Reissue Lookup endpoint in V2; the reissued booking is read with V2 Retrieve (TC-RI-RETRIEVE-INT-01) |
| TC-RI-SEC-05 | RI-SECURITY | Security | [Reissue][Request] Validate Search, Review and Commit on a PNR booked under another credentialsSelector are rejected. | Executed: GF-NEG-01 (FAIL) |
| TC-RI-SEC-06 | RI-SECURITY | Security | [ReissueCommit][Request] Validate an api-key that becomes invalid mid-flow stops the Commit. | Partly: invalid/absent x-api-key on Exchange in GF-SEC-01 (key not changed mid-flow) |
| TC-RI-SEC-07 | RI-SECURITY | Security | [Reissue][Request] Validate injection payloads in free-text fields are rejected or stored inertly. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-SEC-08 | RI-SECURITY | Security | [ReissueCommit][Response] Verify payment and passenger data are masked in responses and error bodies. | Covered by the raw-supplier-payload checks (GF-CAP-02, GF-NEG-01, GF-VAL-01) and the post-run error-body scan |
| TC-RI-SEC-09 | RI-SECURITY | Security | [Reissue][Response] Verify error bodies do not leak internal type names, stack traces or supplier credentials. | Executed: GF-CAP-02 (FAIL), GF-SEC-01 (PASS) |
| TC-RI-SEC-10 | RI-SECURITY | Security | [Reissue][Response] Verify the same invalid supplier or credentialsSelector gives the same error shape on all Reissue endpoints and Book. | Executed: GF-NEG-01 (PASS) |
| TC-RI-NFR-01 | RI-NFR | Integration | [Reissue][Response] Verify response-time baseline for each Reissue endpoint. | Covered by the per-endpoint latency table (min/avg/p95/max) in the reports |
| TC-RI-NFR-02 | RI-NFR | Integration | [Reissue][Response] Verify the response when the supplier is unreachable. | N/A: needs supplier-side fault injection (price change, timeout, malformed response) |
| TC-RI-NFR-03 | RI-NFR | Regression | [Reissue][Response] Verify each Reissue response conforms to the contract schema. | Covered by the post-run error-shape scan of all calls (TransactionId, casing, raw supplier payloads) and the response-field checks |
| TC-RI-NFR-04 | RI-NFR | Validation | [Reissue][Request] Validate malformed JSON, a wrong Content-Type and unknown fields are handled. | Executed: GF-VAL-01 (FAIL) |
| TC-RI-NFR-05 | RI-NFR | Integration | [Reissue][Response] Verify every error response carries a TransactionId for tracing. | Covered by the post-run error-shape scan of all calls (TransactionId, casing, raw supplier payloads) and the response-field checks |
| TC-RI-NFR-06 | RI-NFR | Integration | [ReissueCommit]&[Retrieve][Response] Verify the new state is visible on Retrieve and Lookup immediately after Commit. | Executed: GF-POS-01 (FAIL) |
| TC-RI-REG-01 | RI-REGRESSION | Regression | [Book]&[Retrieve][Response] Verify V2 Family A booking on Oman Air is unchanged after the Reissue release. | Covered: V2 Book + Retrieve run in every case (UAE, KSA; EGY fails, GF-BUG-13) |
| TC-RI-REG-02 | RI-REGRESSION | Regression | [Hold]&[BookAfterHold][Response] Verify V2 Family D on Oman Air is unchanged after the Reissue release. | Executed: GF-POS-15 (FAIL), GF-BIZ-02 (PASS) |
| TC-RI-REG-03 | RI-REGRESSION | Regression | [Void][Response] Verify V2 Void on a never-reissued ticket is unchanged after the Reissue release. | Covered: Void of never-reissued tickets in the probe (QQDVNT, QOIPBO) and GF-COM-02 |
| TC-RI-REG-04 | RI-REGRESSION | Regression | [Search][Response] Verify a new-booking V2 Search does not return reissue-only data. | Executed: GF-CAP-01 (PASS) |
| TC-RI-REG-05 | RI-REGRESSION | Regression | [Reissue][Request] Validate V1 has no Reissue endpoints. | Executed: GF-CAP-01 (PASS) |
| FLOW-V2-RI-01 | RI-FLOW | Integration | [Flow Reissue][Response] Verify Booked PNR -> Reissue -> Reissue PNR end to end for a date change. | Executed: GF-POS-01 (FAIL), GF-POS-13 (BLOCKED), GF-POS-14 (BLOCKED) |
| FLOW-V2-RI-02 | RI-FLOW | Integration | [Flow Reissue][Response] Verify a BookAfterHold PNR can be reissued end to end. | Executed: GF-POS-15 (FAIL) |
| FLOW-V2-RI-03 | RI-FLOW | Integration | [Flow Reissue][Response] Verify a passenger split reissue end to end on a multi-passenger PNR. | N/A: the V2 Reshop/Exchange contract has no passenger selection (whole-PNR reissue only), so split reissue cannot be requested |
| FLOW-V2-RI-04 | RI-FLOW | Integration | [Flow Reissue][Response] Verify a repeat reissue chain end to end. | Executed: GF-POS-12 (FAIL) |
| FLOW-V2-RI-05 | RI-FLOW | Integration | [Flow Reissue][Response] Verify the original ticket state after a reissued ticket is voided. | Executed: GF-POS-01 (FAIL) |
| FLOW-V2-RI-01-NEGHOP1 | RI-FLOW | Negative | [Flow Reissue][Request] Validate the flow stops at RI-Search when the pnr is stale. | Executed: GF-NEG-01 (FAIL) |
| FLOW-V2-RI-01-NEGHOP2 | RI-FLOW | Negative | [Flow Reissue][Request] Validate the flow stops at RI-Review when the option id is foreign. | Executed: GF-NEG-01 (FAIL) |
| FLOW-V2-RI-01-NEGHOP3 | RI-FLOW | Negative | [Flow Reissue][Request] Validate the flow stops at RI-Commit when the review id is foreign. | Executed: GF-NEG-01 (FAIL) |
| FLOW-V2-RI-PW-01 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 01: Date change, 1 ADT, One-way, Whole PNR. | Executed: GF-POS-01 (FAIL) |
| FLOW-V2-RI-PW-02 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 02: Date change, 1 ADT + 1 CHD, Round-trip, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-03 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 03: Date change, 1 ADT + 1 INF, One-way, Whole PNR. | Executed: GF-POS-04 (FAIL) |
| FLOW-V2-RI-PW-04 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 04: Date change, 2 ADT + 1 CHD + 1 INF, Round-trip, Single passenger (split). | Executed: GF-POS-05 (FAIL) |
| FLOW-V2-RI-PW-05 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 05: Origin/Destination change, 1 ADT, Round-trip, Whole PNR. | Executed: GF-POS-08 (FAIL) |
| FLOW-V2-RI-PW-06 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 06: Origin/Destination change, 1 ADT + 1 CHD, One-way, Single passenger (split). | Executed: GF-POS-03 (FAIL) |
| FLOW-V2-RI-PW-07 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 07: Origin/Destination change, 1 ADT + 1 INF, Round-trip, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-08 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 08: Origin/Destination change, 2 ADT + 1 CHD + 1 INF, One-way, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-09 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 09: Class upgrade (Eco->Bus) change, 1 ADT, One-way, Whole PNR. | Executed: GF-POS-06 (FAIL) |
| FLOW-V2-RI-PW-10 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 10: Class upgrade (Eco->Bus) change, 1 ADT + 1 CHD, Round-trip, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-11 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 11: Class upgrade (Eco->Bus) change, 1 ADT + 1 INF, One-way, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-12 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 12: Class upgrade (Eco->Bus) change, 2 ADT + 1 CHD + 1 INF, Round-trip, Single passenger (split). | Executed: GF-POS-05 (FAIL) |
| FLOW-V2-RI-PW-13 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 13: Class downgrade (Bus->Eco) change, 1 ADT, Round-trip, Whole PNR. | Executed: GF-POS-02 (FAIL), GF-POS-07 (BLOCKED) |
| FLOW-V2-RI-PW-14 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 14: Class downgrade (Bus->Eco) change, 1 ADT + 1 CHD, One-way, Single passenger (split). | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-15 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 15: Class downgrade (Bus->Eco) change, 1 ADT + 1 INF, Round-trip, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |
| FLOW-V2-RI-PW-16 | RI-PAIRWISE | Positive | [Flow Reissue][Response] Verify pairwise combination 16: Class downgrade (Bus->Eco) change, 2 ADT + 1 CHD + 1 INF, One-way, Whole PNR. | Partly: the pairwise factors (change type, passenger mix, trip type) are covered one by one in GF-POS-01..11; whole-PNR only (no single-passenger reissue in V2) |

## ADO Test Case children (315)

Mapped at endpoint level by the tag in the title (not executed one by one; the Gulf Air cases exercise the same endpoint behaviour).

Counts: {"Reshop":124,"Exchange":55,"Flow":20,"General (Response/Request)":35,"Reprice":27,"Eligibility":36,"Retrieve after reissue":16,"Split (N/A)":1,"Void":1}

| ADO | State | Endpoint tag | Gulf Air cases | Title |
|---|---|---|---|---|
| 79675 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate selecting an infant without its adult is rejected with 409. |
| 79575 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the Exchange priceDetails reconciles: totalBaseAmount + totalTaxAmount = totalAmount and taxesAndFees add up to  |
| 79451 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an empty searchCriteria array is rejected. |
| 79547 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Request] Validate the chain stops cleanly when Reshop gets an invalid id. |
| 79642 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the ticket count is the same before and after Exchange. |
| 79443 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a V2 FlightSearch offerId (not from Reshop) is rejected. |
| 79463 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a 7-character pnr is rejected. |
| 79591 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a reissue of a booking whose flight departs within 24 hours is handled. |
| 79689 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve] Verify after a split the parent PNR keeps the other passenger and the original ticket. |
| 79583 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a connecting booking can be reissued to a direct flight and a direct booking to a connection. |
| 79505 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify priceDetails components add up to the total. |
| 79668 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an empty paxIds array is handled consistently. |
| 79572 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify every modifyPrice amount is an object with a numeric amount and a currency code. |
| 79640 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Validate after a split each PNR can be read only with its own bookingToken and never shows the other PNR's passengers. |
| 79582 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate moving the outbound leg of a round trip to a date after the return date is rejected. |
| 79482 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an invalid passengerTypeCode is rejected. |
| 79510 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a Business booking can be reshopped to Economy (downgrade). |
| 79493 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a missing "supplier" field is rejected. |
| 79473 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate an inactive credentialsSelector for the supplier is rejected. |
| 79544 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a combined date and destination change completes end to end. |
| 79692 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Verify a second Exchange of the same split offer is rejected and does not split again. |
| 79659 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Verify a Reshop without paxIds on a split-capable supplier still reissues every passenger on the same PNR. |
| 79533 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Request] Validate Retrieve of a reissued PNR without x-api-key returns 401. |
| 79631 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate the error for an unknown PNR is the same as for a real PNR with wrong credentials (no existence oracle). |
| 79593 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify abandoning a whole-booking reissue after Reprice leaves the booking unchanged. |
| 79479 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "passengers" field is rejected. |
| 79509 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify an Economy to Business upgrade is reflected in Retrieve. |
| 79501 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the pnr returned by Exchange equals the pnr in Retrieve and in the original booking. |
| 79457 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a new date beyond the supplier schedule (D+361) is handled. |
| 79627 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate extra client-supplied fields on Reprice are ignored and cannot change the quote. |
| 79691 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a split of two of three passengers moves both to one new PNR. |
| 79655 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify a split-capable supplier returns isSplitSupported = true with isChangeable = true. |
| 79470 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing "bookingToken" field is rejected. |
| 79469 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing "gdsPNR" field is rejected. |
| 79432 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a passenger type swapped (CHD sent as ADT) is rejected. |
| 79634 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate supplier names with changed case, padding or several suppliers are rejected. |
| 79519 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a request without the x-api-key header returns 401. |
| 79585 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a multi-airport city code as destination is handled. |
| 79641 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a reissue covers every passenger of the booking (no split). |
| 79596 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a retry after a client-side timeout issues one set of tickets only. |
| 79684 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify the split quote on a three-passenger booking is the selected passenger's item only. |
| 79710 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a second split from the same parent creates a second new PNR. |
| 79478 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "searchCriteria[0].date" field is rejected. |
| 79671 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an empty-string or blank paxId is rejected. |
| 79452 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate three searchCriteria entries (multi-city) are rejected. |
| 79578 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the Retrieve price breakdown reconciles after a reissue. |
| 79522 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a request without the x-api-key header returns 401. |
| 79662 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate count smaller than the number of paxIds is rejected. |
| 79622 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate the 401 for a wrong key gives no hint of how close the key is. |
| 79483 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a negative passenger count is rejected. |
| 79508 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the currency is the same in Reshop, Reprice and Exchange. |
| 79419 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify repricing the first Reshop offer returns a new responseId and the selected offer with priceDetails. |
| 79636 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Validate error bodies of every Reissue endpoint carry no raw supplier request or response. |
| 79504 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify the Reprice total equals the Reshop offer total for OmanAirV17. |
| 79440 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a bookingToken that belongs to another booking is handled. |
| 79456 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a new date of tomorrow is accepted. |
| 79693 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Verify two simultaneous Exchange calls for the same split offer produce one split only. |
| 79714 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify one of two adults moves to a new date on a new PNR end to end. |
| 79441 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate an unknown responseId is rejected. |
| 79485 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify every offer matches the requested origin, destination and date. |
| 79648 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a second reissue on an already reissued PNR succeeds. |
| 79498 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a credentialsSelector different from the one used in Reprice is rejected. |
| 79489 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a missing "credentialsSelector" field is rejected. |
| 79646 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate leaving the infant out of an ADT and INF booking is rejected. |
| 79436 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate origin equal to destination is rejected. |
| 79702 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify splitting one adult from a nine-passenger booking. |
| 79446 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a second Exchange with the same repriced offer is rejected and issues no second ticket set. |
| 79543 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a reissue followed by Void completes and leaves no active ticket. |
| 79716 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify an adult with an infant moves to a new PNR end to end. |
| 79709 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the passengers left on the parent PNR can be reissued after a split. |
| 79490 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a missing "responseId" field is rejected. |
| 79412 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify an origin and destination change together returns offers for the new route. |
| 79579 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify how paid baggage and seat amounts are treated in the reissue price. |
| 79587 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the infant stays linked to the same adult after Exchange. |
| 79415 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a booking with 1 ADT + 1 INF is reshopped when passengers lists the same types and counts. |
| 79681 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a split Reshop changes nothing on the parent PNR. |
| 79442 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate an unknown selectedOfferId is rejected. |
| 79421 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify committing a repriced date-change offer returns the pnr, selectedOffer and new tickets. |
| 79672 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxId with different letter case is handled consistently. |
| 79527 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a missing or invalid Client-Id header returns 401. |
| 79590 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify voidCapability after Exchange matches whether Void succeeds. |
| 79426 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate an unknown pnr is rejected. |
| 79520 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a request with an invalid x-api-key returns 401. |
| 79643 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify Exchange on an ADT, CHD and INF booking returns a ticket for every passenger. |
| 79620 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate duplicate JSON keys (parameter pollution) never reach another booking. |
| 79584 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a change to another flight on the same route and the same day completes. |
| 79562 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify baseDifference and taxDifference equal the new offer price minus the original booking price. |
| 79411 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify an origin change returns offers from the new origin. |
| 79690 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve] Verify whether Retrieve shows the link between the parent and the new PNR. |
| 79685 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify abandoning a split after Reprice leaves the passengers on the parent PNR. |
| 79602 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a numeric supplier value is rejected and never routes to another supplier. |
| 79433 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a trip-type change (one-way booking reshopped as a round trip) is rejected. |
| 79680 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Verify a child split together with one adult leaves the other adult on the parent PNR. |
| 79589 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify baggageDetails and the fare family after Exchange are those of the new offer. |
| 79530 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate repriced ids minted under one selector cannot be exchanged under another. |
| 79560 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify modifyPrice.taxesAndFees lists the original ticket taxes credited as negative amounts. |
| 79614 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate CR/LF header-injection payloads in string fields do not create response headers. |
| 79503 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify every Reshop offer has isRepriceRequired = true. |
| 79687 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the Exchange amount equals the split Reprice amount. |
| 79525 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a request without the x-api-key header returns 401. |
| 79448 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify Exchange is rejected when the tickets were voided after Reprice. |
| 79695 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Verify Exchange is rejected without a split when the old segments are no longer live. |
| 79623 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate repeated wrong gdsPNR or bookingToken values are rejected consistently and do not lock the owner out. |
| 79676 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate selecting an adult without the infant who travels with them is rejected with 409. |
| 79571 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the reissue amount for a 9-passenger booking adds up across all passengers. |
| 79581 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a round-trip booking reshopped for the return leg only keeps the outbound leg unchanged. |
| 79570 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify every reissue amount has at most 2 decimals and the totals have no rounding gap. |
| 79497 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate empty-string responseId and selectedOfferId are rejected. |
| 79664 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxId listed under the wrong passenger type is rejected with 409. |
| 79500 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify new ticket numbers are unique and differ from the original ticket numbers. |
| 79617 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate deeply nested JSON is rejected without a server error. |
| 79656 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify a supplier without split support returns isSplitSupported = false. |
| 79629 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate altered or swapped responseId and selectedOfferId are rejected and nothing is exchanged. |
| 79667 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate the same paxId listed under two passenger types is rejected. |
| 79423 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify the result for a held (not ticketed) booking. |
| 79465 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate Exchange after a 30-minute wait following Reprice is handled. |
| 79488 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a missing "supplier" field is rejected. |
| 79494 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a missing "credentialsSelector" field is rejected. |
| 79422 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify Retrieve after Exchange shows the reissued itinerary and the tickets returned by Exchange. |
| 79678 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify an adult and the infant who travels with them split together to a new PNR. |
| 79576 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the Exchange amount for a multi-passenger booking equals the per-passenger amounts times the count. |
| 79466 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing "supplier" field is rejected. |
| 79645 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate passengers with fewer adults than the booking is rejected. |
| 79458 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a date without the time part (YYYY-MM-DD) is handled. |
| 79608 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop]&[FlightSearch][Response] Verify Reshop returns the same flights as V2 Search for the same route, date and passengers. |
| 79549 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Request] Validate the chain stops cleanly when Exchange gets an invalid id. |
| 79705 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxId of a booking made under another credentialsSelector cannot be split. |
| 79524 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a missing or invalid Client-Id header returns 401. |
| 79559 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify modifyPrice totals reconcile: baseDifference + taxDifference + penalty = totalPayable. |
| 79417 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a booking with 2 ADT is reshopped when passengers lists the same types and counts. |
| 79717 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify a split, a second reissue of the new PNR and a Void complete end to end. |
| 79601 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][V1 Retrieve][Response] Verify V1 Retrieve of a booking reissued in V2 shows the new itinerary and tickets. |
| 79649 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the sixth exchange on one PNR is rejected after five auto-exchanges. |
| 79719 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify a whole-booking reissue without paxIds on a split-capable supplier is unchanged by the split feature. |
| 79654 | Design | Split (N/A) | N/A | [Re-Issue][Split][FlightSearch] Verify the supplier under test returns offers on the run host before any split case. |
| 79660 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a Reshop without paxIds and with fewer passengers than the booking is rejected on a split-capable supplier. |
| 79528 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a pnr booked under another credentialsSelector returns no data. |
| 79492 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate empty-string responseId and selectedOfferId are rejected. |
| 79517 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a request with an invalid x-api-key returns 401. |
| 79698 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a failed split returns the supplier error and changes nothing. |
| 79515 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a reissue on a booking with ancillaries and a seat keeps or drops them consistently. |
| 79437 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an unknown airport code is rejected. |
| 79546 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify the Ajet date change completes end to end. |
| 79606 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the response time of each Reissue step is recorded as a build baseline. |
| 79573 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify the Reprice modifyPrice equals the modifyPrice of the chosen Reshop offer. |
| 79512 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate Reshop works without a prior Eligibility call. |
| 79603 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate passenger count as a string, a decimal or an overflowing integer is rejected with 400. |
| 79416 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a booking with 1 ADT + 1 CHD + 1 INF is reshopped when passengers lists the same types and counts. |
| 79425 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify the result for a cancelled hold. |
| 79658 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Verify paxIds that cover every passenger are accepted as a whole-booking reissue. |
| 79409 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a date change on the same route returns a responseId and at least one offer. |
| 79600 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][V1 FlightBook]&[Reissue] Verify a booking made through the V1 booking chain can be reissued with the V2 Reissue endpoints. |
| 79595 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a reissue back to the original flight charges only the change penalty. |
| 79552 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][FlightBooking Void] Verify Void of a never-reissued ticket is unchanged. |
| 79499 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the Exchange selectedOffer equals the Reprice selectedOffer. |
| 79713 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a non-split Exchange on a supplier without split support returns originalPnr null. |
| 79541 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a destination change completes end to end. |
| 79484 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a lowercase airport code is handled. |
| 79477 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "searchCriteria[0].destination" field is rejected. |
| 79435 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a past travel date is rejected. |
| 79650 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a date change completes for an ADT, CHD and INF booking. |
| 79700 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a supplier without split support accepts paxIds that cover every passenger and returns originalPnr null. |
| 79418 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a date change and a destination change combined in one Reshop return offers. |
| 79703 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify splitting all but one passenger leaves exactly one passenger on the parent. |
| 79564 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a date change to an equal fare charges only the change penalty. |
| 79459 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an impossible calendar date (2026-02-30) is rejected. |
| 79474 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a malformed JSON body is rejected. |
| 79630 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate five simultaneous Exchange calls with the same ids issue one set of tickets only. |
| 79464 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify repricing the same Reshop offer twice returns the same price. |
| 79545 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify the AegeanV21 date change completes end to end. |
| 79453 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an empty passengers array is rejected. |
| 79514 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the bookingStatus and the state of the original tickets after Exchange. |
| 79657 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Verify a split Reshop with paxIds for one of two adults returns offers for one adult. |
| 79569 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the change penalty for each fare family the supplier sells. |
| 79612 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate script payloads in responseId and selectedOfferId are not echoed in the error. |
| 79610 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate script payloads in pnr, gdsPNR and bookingToken are not echoed in the error. |
| 79708 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a second reissue of the new PNR without paxIds keeps the new PNR. |
| 79480 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "pnr" field is rejected. |
| 79413 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify Reshop offers include a higher cabin for an Economy booking (upgrade). |
| 79454 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an adult count of 0 is rejected. |
| 79696 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a price change found before the split stops the Exchange without splitting. |
| 79539 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a date change completes from Book to Retrieve for 1 adult. |
| 79566 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the change penalty per passenger type for an ADT, CHD and INF booking. |
| 79639 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Validate sequential passenger ids give no way to find out which ids exist in other bookings. |
| 79532 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify error responses do not expose supplier credentials or raw supplier payloads. |
| 79468 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing "pnr" field is rejected. |
| 79553 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve] Verify Retrieve of a never-reissued booking returns the same fields as before the release. |
| 79526 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a request with an invalid x-api-key returns 401. |
| 79467 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing "credentialsSelector" field is rejected. |
| 79580 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the modifyPrice field set is unchanged between builds. |
| 79487 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a passengers entry repeated for the same type is handled. |
| 79551 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Hold]&[BookAfterHold] Verify Hold and BookAfterHold for the supplier still work. |
| 79682 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify a split Reprice changes nothing on the parent PNR and returns no PNR. |
| 79531 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate injection payloads in origin, destination and pnr are rejected safely. |
| 79404 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][OmanAirV17][FlightSearch] Verify the supplier and selector return offers on the run host before any Reissue case. |
| 79455 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a new date of today (same-day change) is handled. |
| 79669 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate paxIds = null is treated as no ids. |
| 79537 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange]&[Retrieve] Verify Retrieve with the Exchange pnr returns the reissued booking. |
| 79427 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify Reshop rejects a held booking that has no tickets. |
| 79450 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the error body shape is the same across Eligibility, Reshop, Reprice and Exchange for a missing supplier. |
| 79449 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate repriced ids from an earlier Reshop are handled after a newer Reshop on the same PNR. |
| 79513 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the ticketStatus of the new tickets after Exchange. |
| 79476 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "searchCriteria[0].origin" field is rejected. |
| 79529 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a foreign gdsPNR and bookingToken with the tester's pnr do not expose another booking. |
| 79586 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify passenger names, dates of birth, documents and contacts are unchanged after Exchange. |
| 79563 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop]&[FlightSearch][Response] Verify the Reshop offer priceDetails equals the V2 Search price for the same flight and fare family. |
| 79625 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Validate a cross-origin request gets no permissive CORS answer. |
| 79557 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify the Reprice response keeps the documented fields between builds. |
| 79619 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate other HTTP methods on the four Reissue routes return 405 and cause no side effect. |
| 79697 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a price change after the split returns 409 naming the new PNR and sends no commit. |
| 79674 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate ids on one passenger type but not on another in the same request. |
| 79511 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a lower new fare is handled (residual value). |
| 79486 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify offerId values are unique within one Reshop response. |
| 79613 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate script payloads in responseId and selectedOfferId are not echoed in the error. |
| 79688 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve] Verify after a split the new PNR holds only the moved passenger on the new flight. |
| 79718 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify abandoning the split flow after Reshop or after Reprice changes nothing. |
| 79651 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify two reissues in a row on the same PNR complete end to end. |
| 79632 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate the error for an unknown PNR is the same as for a real PNR with a wrong bookingToken. |
| 79438 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a route the supplier does not serve returns no offers without an error. |
| 79567 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify an Economy to Business upgrade offer charges the fare and tax difference. |
| 79475 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "searchCriteria" field is rejected. |
| 79535 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop]&[Reissue Reprice] Verify the Reshop responseId and offerId are accepted by Reprice. |
| 79536 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice]&[Reissue Exchange] Verify the new ids from Reprice are accepted by Exchange. |
| 79683 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify the split quote covers only the selected passenger. |
| 79694 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Verify Exchange is rejected when the selected passenger already left the parent PNR. |
| 79618 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate an XML body, an external-entity payload and other content types are rejected and nothing is expanded. |
| 79704 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a very long or special-character paxId is rejected without a server error. |
| 79665 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxId from another booking is rejected with 409. |
| 79633 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate odd credentialsSelector values never fall back to another selector. |
| 79491 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a missing "selectedOfferId" field is rejected. |
| 79556 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the Reshop response keeps the documented fields between builds. |
| 79472 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a numeric pnr (wrong type) is rejected. |
| 79431 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate passengers with an extra type not in the booking is rejected. |
| 79554 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Request] Validate the Reissue endpoints do not exist in V1. |
| 79447 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate unknown responseId and selectedOfferId are rejected. |
| 79686 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify a split Exchange returns the new PNR in pnr and the parent PNR in originalPnr. |
| 79574 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the amount charged by Exchange equals the Reprice totalPayable. |
| 79424 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify the result for a voided booking. |
| 79615 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate control, bidirectional and oversized characters in identifiers are rejected without a server error. |
| 79661 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate count greater than the number of paxIds is rejected. |
| 79604 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate field-name case and null versus missing fields give consistent results. |
| 79481 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing "gdsPNR" field is rejected. |
| 79666 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate the same paxId listed twice is rejected. |
| 79550 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][FlightSearch]&[FareConfirm]&[FlightBook] Verify the V2 booking chain for the supplier is unchanged by the Reissue release. |
| 79434 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a Reshop identical to the booked itinerary (same route and date) is handled. |
| 79462 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a pnr with leading and trailing spaces is handled. |
| 79406 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify a ticketed booked PNR returns HTTP 200 with isChangeable = true. |
| 79445 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate Exchange with Reshop ids (Reprice skipped) is rejected. |
| 79626 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Request] Validate a plain-HTTP request is redirected or refused and returns no business data. |
| 79471 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate empty-string pnr, gdsPNR and bookingToken are rejected. |
| 79542 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify an Economy to Business change completes end to end. |
| 79461 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a lowercase pnr is handled. |
| 79561 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify modifyPrice per-passenger amounts multiplied by passengerQuantity add up to the offer totals. |
| 79647 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate reissuing only the infant of an ADT and INF booking is rejected. |
| 79701 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify paxIds on a one-passenger booking is a whole-booking reissue. |
| 79548 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Request] Validate the chain stops cleanly when Reprice gets an invalid id. |
| 79507 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the exchange penalty text uses the rulesAndPenalties format. |
| 79429 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify Reshop rejects a cancelled hold. |
| 79577 | Design | Retrieve after reissue | GF-POS-01..17 | [Re-Issue][Retrieve][Response] Verify the booking price after Exchange equals the new fare of the reissued offer. |
| 79568 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify the change penalty matches the exchange penalty in the booked fare rules. |
| 79699 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a partial split on a supplier with isSplitSupported = false is rejected with 409. |
| 79444 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate an offerId from one Reshop combined with the responseId of another Reshop is handled. |
| 79711 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a split from an already split PNR names that PNR as originalPnr. |
| 79621 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate the API key is accepted only in the x-api-key header and is never echoed. |
| 79518 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a missing or invalid Client-Id header returns 401. |
| 79611 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate script payloads in pnr, gdsPNR, bookingToken, supplier and credentialsSelector are not echoed in the error. |
| 79558 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the Exchange response keeps the documented fields between builds. |
| 79565 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify no offer has a negative totalPayable or negative penalty. |
| 79502 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a reissue without a split keeps the original PNR. |
| 79597 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate two different repriced offers exchanged at the same time on one PNR give one reissue only. |
| 79599 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify a price change between Reshop and Reprice is shown and Exchange charges the Reprice price. |
| 79637 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Validate malformed bodies and wrong field types return a clean 400 with no stack trace or server detail. |
| 79712 | Design | Void | GF-POS-01, GF-COM-02 | [Re-Issue][Void] Verify voiding the reissued ticket on the new PNR leaves the parent PNR untouched. |
| 79408 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify a ticketed booking with ADT, CHD and INF returns isChangeable = true. |
| 79652 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify a passenger split creates a new PNR once the split flag exists. |
| 79644 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify the infant ticket is reissued together with the adult ticket. |
| 79538 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange]&[FlightBooking Void] Verify a reissued ticket can be voided. |
| 79592 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate Reprice after a 30-minute wait following Reshop is handled. |
| 79663 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxId that is not a passenger of the order is rejected with 409. |
| 79495 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a missing "responseId" field is rejected. |
| 79628 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate client-supplied price, penalty or payment fields on Exchange cannot lower what is charged. |
| 79516 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Request] Validate a request without the x-api-key header returns 401. |
| 79521 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a missing or invalid Client-Id header returns 401. |
| 79410 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a destination change returns offers for the new destination. |
| 79605 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Request] Validate the chain stops cleanly when Eligibility gets an invalid id. |
| 79635 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Request] Validate Void of one booking with the ticket numbers of another booking is rejected and the other tickets stay valid. |
| 79594 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a date with a time part or a time-zone offset searches the intended local day. |
| 79496 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Request] Validate a missing "selectedOfferId" field is rejected. |
| 79715 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue Split][Response] Verify two of three passengers move to a new PNR end to end. |
| 79430 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify Reshop rejects a partly flown booking. |
| 79523 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Request] Validate a request with an invalid x-api-key returns 401. |
| 79588 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange]&[Retrieve] Verify the pre-reissue gdsPNR and bookingToken still work for Retrieve, Eligibility and Void after Exchange. |
| 79653 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify no discount is applied to the reissue amount. |
| 79534 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][FlightBook]&[Reissue Eligibility] Verify pnr, gdsPNR and bookingToken from Book are accepted by Eligibility unchanged. |
| 79670 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a paxIds value that is not an array is rejected with 400. |
| 79598 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange]&[FlightBooking Void][Request] Validate Void and Exchange sent at the same time leave the booking in one consistent state. |
| 79616 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an oversized request body and oversized arrays are rejected without a server error or a hang. |
| 79407 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify a booking ticketed through Hold and BookAfterHold returns isChangeable = true. |
| 79428 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify Reshop rejects a voided booking. |
| 79540 | Design | Flow | GF-POS-01, GF-POS-12, GF-POS-15 | [Re-Issue][Flow Reissue][Response] Verify a date change completes on a booking ticketed through Hold and BookAfterHold. |
| 79439 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate an invalid supplier value is rejected. |
| 79609 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate script, HTML-attribute and URL-scheme payloads in paxIds are not echoed in the error. |
| 79414 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate a booking with 1 ADT + 1 CHD is reshopped when passengers lists the same types and counts. |
| 79707 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify the new PNR from a split is eligible for a further reissue. |
| 79679 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Verify whether a child can be split from the adult. |
| 79420 | Design | Reprice | GF-POS-01..17, GF-NEG-01, GF-COM-01 | [Re-Issue][Reprice][Response] Verify repricing a non-first Reshop offer returns that offer. |
| 79460 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Verify a 9-passenger booking (maximum) is reshopped and exchanged for all 9 passengers. |
| 79706 | Design | Exchange | GF-POS-01..17, GF-COM-01, GF-COM-02, GF-NEG-01 | [Re-Issue][Exchange][Response] Verify errors after a split name the new PNR and no secrets. |
| 79638 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Response] Validate the error for a wrong paxId does not reveal the booking's real passenger ids, names or types. |
| 79506 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify the supplier change fee or penalty is returned in the reissue pricing. |
| 79555 | Design | Eligibility | GF-POS-01, GF-BIZ-01, GF-NEG-01 | [Re-Issue][Eligibility][Response] Verify the Eligibility response keeps the documented fields between builds. |
| 79607 | Design | General (Response/Request) | GF-POS-01, GF-VAL-01 | [Re-Issue][Response] Verify every Reissue response, success or error, carries a unique correlation id. |
| 79677 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate selecting an infant with the wrong adult is rejected with 409. |
| 79624 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate hostile Client-Id values are rejected and not echoed. |
| 79673 | Design | Reshop | GF-POS-01..17, GF-VAL-01, GF-VAL-02, GF-NEG-01 | [Re-Issue][Reshop][Request] Validate passengers is still required when paxIds would be used. |
