# ReleasePnr Test Cases (ADO)

Created 2026-12-06 · verified 2026-12-06T13:48:45.890Z

- **Endpoint:** POST api/v2/FlightBooking/ReleasePnr (Galileo / EGY)
- **Parent:** #79781 Generic Testcases - Unit C Sp2
- **Related:** #62291 Release PNR – Travelport GDS (Galileo) Integration  (Q4-CORE, INTI-WT1-T3230-035)
- **Common:** Assigned To Mostafa Madkour · Area NDCIntegrations\Integration-1 Unit 3 · Iteration NDCIntegrations\Integration-1 Unit C - Sprint 2 · State Design · Not Automated
- **Verification:** 25/25 OK; children of #79781: all; Related from #62291: all

| Draft | ADO ID | Title | P | Steps | Check |
|---|---|---|---|---|---|
| RP-01 | [#79833](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79833) | [ReleasePnr] Releasing a held Galileo PNR returns 200 with released true and the success message. | 1 | 3 | OK |
| RP-02 | [#79835](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79835) | [ReleasePnr][Retrieve] After a successful release, Retrieve shows the PNR has no active air segments. | 1 | 4 | OK |
| RP-03 | [#79836](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79836) | [ReleasePnr] Release succeeds when surName is provided and matches the lead passenger. | 1 | 3 | OK |
| RP-04 | [#79837](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79837) | [ReleasePnr] Release succeeds when surName is omitted from the request. | 1 | 3 | OK |
| RP-05 | [#79838](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79838) | [ReleasePnr] A surName that does not match the PNR passenger, or an empty surName, is handled consistently. | 2 | 4 | OK |
| RP-06 | [#79839](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79839) | [ReleasePnr] Releasing a multi-passenger, multi-segment held PNR removes every segment for every passenger. | 2 | 3 | OK |
| RP-07 | [#79840](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79840) | [ReleasePnr] Missing, null or empty supplier returns 400 and the PNR is not released. | 1 | 5 | OK |
| RP-08 | [#79841](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79841) | [ReleasePnr] Missing, null or empty credentialsSelector returns 400 and the PNR is not released. | 1 | 5 | OK |
| RP-09 | [#79842](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79842) | [ReleasePnr] Missing, null or empty gdsPNR returns 400 and the PNR is not released. | 1 | 5 | OK |
| RP-10 | [#79843](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79843) | [ReleasePnr] Missing, null or empty bookingToken returns 400 and the PNR is not released. | 1 | 5 | OK |
| RP-11 | [#79844](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79844) | [ReleasePnr] An unknown or unsupported supplier returns 400 and nothing is released. | 2 | 5 | OK |
| RP-12 | [#79845](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79845) | [ReleasePnr] An invalid credentialsSelector returns 400 and nothing is released. | 2 | 4 | OK |
| RP-13 | [#79846](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79846) | [ReleasePnr] An empty request body returns 400. | 2 | 2 | OK |
| RP-14 | [#79847](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79847) | [ReleasePnr] A malformed JSON body returns 400. | 2 | 5 | OK |
| RP-15 | [#79848](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79848) | [ReleasePnr] Fields sent with the wrong JSON type return 400. | 3 | 4 | OK |
| RP-16 | [#79849](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79849) | [ReleasePnr] A gdsPNR with an invalid format returns 400. | 3 | 3 | OK |
| RP-17 | [#79850](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79850) | [ReleasePnr] A well-formed gdsPNR that does not exist returns 404 (or 4xx) with released not true. | 1 | 1 | OK |
| RP-18 | [#79851](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79851) | [ReleasePnr] A bookingToken that belongs to another booking is rejected and neither PNR is released. | 1 | 3 | OK |
| RP-19 | [#79852](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79852) | [ReleasePnr] An expired or tampered bookingToken is rejected and the PNR is not released. | 2 | 4 | OK |
| RP-20 | [#79853](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79853) | [ReleasePnr] Releasing the same PNR twice: the second call returns a clear 4xx, not a second success. | 1 | 4 | OK |
| RP-21 | [#79854](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79854) | [ReleasePnr] A ticketed PNR cannot be released; tickets and segments stay unchanged. | 1 | 4 | OK |
| RP-22 | [#79855](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79855) | [ReleasePnr] A PNR already cancelled with CancelAfterHold cannot be released again. | 2 | 3 | OK |
| RP-23 | [#79856](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79856) | [ReleasePnr] A PNR whose tickets were voided cannot be released as if it were held. | 2 | 3 | OK |
| RP-24 | [#79858](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79858) | [ReleasePnr] A Galileo PNR sent with another supplier name is rejected and stays held. | 2 | 3 | OK |
| RP-25 | [#79859](https://dev.azure.com/tilde-technology/NDCIntegrations/_workitems/edit/79859) | [ReleasePnr] Missing or invalid x-api-key returns 401/403 and the PNR is not released. | 1 | 4 | OK |
