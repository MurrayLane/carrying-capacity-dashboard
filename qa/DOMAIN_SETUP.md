# Putting the dashboard on dashboard.carryingcapacity.com.au

Decision 178. Checked against the public DNS on 2026-12-21: the domain's name servers are QUT's (ns1.qut.edu.au, ns2.qut.edu.au, ns3a.qut.edu.au); `dashboard` points at the old QUT server 131.181.116.10; the bare domain and `www` point at Google; the register lists the registrar as Corporation Service Company.

1. Claim the address in GitHub. At https://github.com/settings/pages choose Add a domain, enter `dashboard.carryingcapacity.com.au`, and copy the TXT record name and value it shows. Leave that page open.
2. Point the dashboard at the address. At https://github.com/MurrayLane/carrying-capacity-dashboard/settings/pages enter `dashboard.carryingcapacity.com.au` under Custom domain and Save. A failed DNS check here is expected until step 4 is done.
3. Move the DNS to your registrar. Log in where you bought the domain, open its name server setting, and change it from the three QUT name servers to the registrar's own DNS (often called default or registrar name servers).
4. Add these records in the registrar's DNS:

   | Name | Type | Value | Why |
   |---|---|---|---|
   | `dashboard` | CNAME | `murraylane.github.io` | the dashboard |
   | the name from step 1 | TXT | the value from step 1 | proves the address is yours |
   | `@` (the bare domain) | A | `216.239.32.21` | keeps the existing Google page |
   | `@` (the bare domain) | A | `216.239.34.21` | keeps the existing Google page |
   | `www` | CNAME | `ghs.google.com` | keeps the existing Google page |
   | `@` (the bare domain) | TXT | `v=spf1 -all` | says the domain sends no email |

5. Finish the claim. Back at https://github.com/settings/pages press Verify next to the domain.
6. Turn on HTTPS. At https://github.com/MurrayLane/carrying-capacity-dashboard/settings/pages tick Enforce HTTPS once it can be ticked.
7. Tell the coordinator, who checks https://dashboard.carryingcapacity.com.au works and that the github.io address forwards to it.

If the domain is not in your registrar account, or its name servers cannot be changed there, the registration is held elsewhere: ask QUT either to move the registration to you or to make the `dashboard` CNAME and TXT changes in their DNS.

Use a CNAME record, not the registrar's web forwarding: forwarding would show visitors the github.io address instead of this one.
