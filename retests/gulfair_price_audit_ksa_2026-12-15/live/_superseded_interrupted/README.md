# Superseded booking chain (run 1, PNR RWWVZN)

The first live run kept running while its Book call took 49 s. The folder was moved here by mistake while that run was still writing.
Files 01–05 of run 1 are here. Its 06_Reshop, 07_Reprice, 08_Void and 09_Retrieve_AfterVoid files were overwritten in `../B01_.../` by run 2 (PNR RZFYGT).
The run 1 calls are still in `../_calls.jsonl`, with these Correlation IDs:
- 06 Reshop: c3d66e58-5484-4e33-9f3b-f79de75b4c76
- 07 Reprice: 5e715791-072b-439c-98a8-894fe03bda23
- 08 Void: 7d22e2fb-90c4-4a04-b02f-635f0774c0bc
- 09 Retrieve_AfterVoid: ff4b4856-cbce-4c4b-96a2-cfdc0ac3584e

The Void call returned `voided: true`, and the Retrieve after it returned 409 "RESERVATION PREVIOUSLY CANCELLED". RWWVZN is voided.
The price audit uses the run 2 chain only, in `../B01_2ADT1CHD1INF_DXB-BAH_RT_BookChain/`.
