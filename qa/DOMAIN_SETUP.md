# Putting the dashboard on dashboard.carryingcapacity.com.au

Decisions 178 and 179. The public register (checked 2026-12-21) shows carryingcapacity.com.au is registered to QUT, through QUT's registrar (Corporation Service Company), with DNS on QUT's name servers. `dashboard` points at the old QUT server 131.181.116.10; the bare domain and `www` point at Google. Only QUT can change these records.

## Murray, before writing to QUT

1. Claim the address in GitHub: at https://github.com/settings/pages choose Add a domain, enter `dashboard.carryingcapacity.com.au`, and note the TXT record name and value it shows (done 2026-12-21).
Do not set the Custom domain in the repository yet: once it is set, the github.io address forwards every visitor to the original address, which fails until QUT changes the record (found 2026-12-21, decision 180).

## QUT's changes (asked for by email; Murray sends it)

| Name | Type | Value |
|---|---|---|
| `dashboard.carryingcapacity.com.au` | CNAME | `murraylane.github.io` (replaces the A record 131.181.116.10) |
| `_github-pages-challenge-MurrayLane.dashboard.carryingcapacity.com.au` | TXT | the value from step 1 |

All other records stay as they are. The same email asks whether QUT would transfer the domain to Murray (a .com.au name needs an Australian business connection, usually an ABN, and a registrar account of his own).

## After QUT confirms

2. Tell the coordinator, who checks QUT's three name servers now give the CNAME and the TXT record.
3. At https://github.com/settings/pages press Verify next to the domain. This proves the address is yours, so no one else's GitHub site can take it.
4. At https://github.com/MurrayLane/carrying-capacity-dashboard/settings/pages enter `dashboard.carryingcapacity.com.au` under Custom domain and Save, click Check again if the DNS check has not passed, then tick Enforce HTTPS once it can be ticked.
5. The coordinator checks that https://dashboard.carryingcapacity.com.au opens the dashboard with its figures, that the github.io address forwards there, and that old QUT links land on the dashboard. QUT can then switch off the old server.

If the domain is later transferred to Murray, the records above move with it to his registrar's DNS, together with the bare domain and `www` records (A `216.239.32.21` and `216.239.34.21`, CNAME `www` to `ghs.google.com`, TXT `v=spf1 -all`) if he wants to keep them.
