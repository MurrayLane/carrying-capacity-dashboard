# Decisions for Murray (quality plan and coordinator)

Written 2026-11-07 in the format Murray's other project uses for decisions: plain language first, one numbered row each, a recommendation, a confidence, a cost and a reason. Answered 2026-11-07: **yes to all seven recommendations.** Row 1 is acted on once steps 0 and 1 are done and the first round has a measured cost.

**In plain words.** The papers must be right before they are published. The plan is for helper sessions to check the work first, and for you to check their checking. These are the choices that set how that runs. "Coordinator" means the session that plans the checks, writes instructions to the helpers and tells you what is verified. "Builder" is a helper that writes scripts. "Checker" is a helper that redoes a piece of work without seeing the first answer.

| # | Decision | Options | Recommended | Confidence | Cost | Why |
|---|---|---|---|---|---|---|
| 1 | Where the coordinator runs and on which model | Cloud session in this project on Fable / cloud on Opus / your machine on Fable / no standing coordinator (this chat does it) | Cloud session in this project, on Fable, started once the registers are built | Medium | Quick to start, reversible; weekly allowance use not yet measured, the first checking round measures it | The registers live in this project; a cloud session is disposable and keeps the work away from TenderFolio's server and secrets; Fable gives the best judgement and uses little because it reads reports, not data. Medium because I cannot yet see how fast it uses the allowance |
| 2 | Stop the coordinator editing the work itself: deny editing in the code, data, results, releases, methods and analysis folders; it may still edit the quality folder and the plan files (decisions, handoff, publication plan) | Yes / No, rely on the written rule | Yes | High | Quick, reversible; I would test that a folder-limited setting really works before relying on it | TenderFolio's coordinator broke its own "never edit" rule twice with the rule written down. The coordinator judges the work, so it must not be able to change the work. Its own reply showed that blocking all editing would stop it keeping notes and plans, so the block is by folder |
| 3 | Which model does the independent checks | Opus / Sonnet / Fable / choose after the first round | Opus for checkers, Sonnet for builders | Medium | Opus uses the shared weekly allowance several times faster than Sonnet, but checks are small jobs; reviewed after round one using the log of what each check caught | Checking is where judgement matters, and a checker from a different model than the builder is more independent. Medium because nobody has measured which model catches more here |
| 4 | Three levels of checking: headline claims by two independent routes, supporting claims by one, context read once | Three levels / everything by two routes / one route for all | Three levels | High | The headline list is probably a few dozen claims, counted when the register is built | Everything twice costs several times more for little extra protection on minor claims; one route leaves the numbers readers will quote with a single point of failure |
| 5 | Ask outside people to check before submission: the authors of the HALF and people-per-hectare methods check our reconstructions, and a land-use planning colleague reads the methods paper | Both / planning reader only / neither | Both, asked after our own checks pass so the request is short | Medium | Your time and a few emails; no spend; the authors may disagree with a reconstruction, which is the point | AI checks cannot judge whether a critique of someone's method is fair; their reaction before publication costs far less than after |
| 6 | Publish the claims and sources registers with the archive | Registers only / registers and the defect log / neither | Registers only | Medium | Quick; reversible until release | Readers can trace every number, which is part of the quality claim; the defect log is working notes, not evidence for readers |
| 7 | Go ahead with steps 0 and 1: build the two registers, a one-page card of standing decisions and never-do rules that the coordinator re-reads after every compaction, and the automatic checks that flag stale or typed numbers (no result changes); a yes leads to the first checking round on the methods paper's headline numbers | Yes / not yet | Yes | High | Step 0 session-size, step 1 small, Sonnet builders; allowance share unmeasured, the first job reports it | They change no results and every later step depends on them; stale figures and hand-typed tables are what have already cost us |

**Recommended combined action:** yes to 7 first; yes to 2, 3 and 4 so the checks start with the rules in place; 1 is settled once step 7 is done and the first round has a measured cost; 5 and 6 are needed only before submission.

*Reply "yes" to take all recommendations. A bare "yes" always means every row's Recommended option (`CARD.md`).*

## Answered 2026-11-07 (second table): yes to all three

| # | Decision | Taken | Done |
|---|---|---|---|
| 8 | Freeze the six paper releases now (Gate 0) | Yes | 0ede432: 2011-fixed, 2011-improved, 2025-mirror, 2025-fixed, 2025-improved locked and frozen; 2011-corrected already was; tests 32 of 32 pass |
| 9 | Murray adds his own published papers and thesis chapters to the private archive | Yes | Murray's action; waiting on the upload |
| 10 | Keep the builder's relabelling of secondary-source figures from read to reported | Yes | kept |

## Answered 2026-11-07 (third table): yes

| # | Decision | Taken | Done |
|---|---|---|---|
| 11 | Fix the HALF implementation, state the fat treatment, reconcile with the independent rebuild to 2% | Yes | B11 running |

## Answered 2026-11-07 (fourth table): yes

| # | Decision | Taken | Done |
|---|---|---|---|
| 12 | Simpson and Cassidy rows as ranges across the two readings | Yes | B13 running |

## Answered 2026-11-07 (fifth table)

| # | Decision | Taken | Done |
|---|---|---|---|
| 13 | One reading of the weekly usage figure | Replaced by the measured rates from Murray's other coordinator (card, calibration 2026-11-07) | done |
| 14 | Inference tests on Simpson's conventions | Yes | V07 running |

## Open (2026-11-07, evening)

| # | Decision | Status |
|---|---|---|
| 15 | Google Scholar cited-by and keyword exports | closed: the cited-by lists were obtained from OpenAlex (qa/reports/cited_by_openalex_2026-11-07.md) |
| 16 | The pasture-productivity page of Wackernagel and Rees 1996 | closed 2026-11-08 with a finding: the 1996 book names its sources (FAO for crops, agricultural handbooks for pasture) but prints no rate (B44); Wackernagel's 1994 UBC thesis, supplied by Murray, prints them (B45, `qa/reports/B45_wackernagel_thesis.md`): pasture from Ensminger 1978, 1.24 cattle/ha; sheep meat 34 kg/ha/yr (p. 285); wool 10.5 gross, 14.2 kg/ha net; FAO 1990 world crop yields (Table A2.2, pp. 295 to 296). Simpson's 1.758 ha of food pasture comes out at 1.713 (2.6% short) if all red meat is charged at the sheep rate with no dairy on pasture; his 0.312 ha of plant-food crop stays unreproduced (0.071 to 0.094 on the thesis yields); his 0.854 ha of wool pasture implies 12 kg of clean wool a person, not plausible |
| 17 | A note to Simpson and Lowe | closed 2026-11-08: Murray decided not to approach the authors; the Simpson figures are reconstructed from the published sources alone (decision 32) and reported as reproduced or not reproduced on that basis |
| 26 | The eighth method test (Khorsandi 2022): catalogue only, or run it (scope in qa/reports/B21_khorsandi_scope.md) | taken 2026-11-07: catalogue only (Murray: yes to all) |
| 27 | Monte Carlo ranges: fix the group-factor offset (X054, brief B22) and rerun the full Monte Carlo for 2025-fixed, 2025-mirror and 2025-improved (1,000 draws, all zones), replacing the committed ranges and the headline range values (A027, A028, A009) | taken 2026-11-07: yes (B22, then the rerun) |
| 28 | Drought-proofing measure (X057, X058): recompute by changing the 100-year factor (0.4558 to 0.7279) and widen the livestock rows to every animal product; the measure becomes about +60%, not +57% (A240, A241, A322) | taken 2026-11-07: yes (B25) |
| 29 | Scale curve long term (X062 to X064): evaluate each unit under its state's climate zone, regenerate results/scale_curve.csv and the README, recheck the three diagnosis scripts; the long-term shares fall (2025: 49, 23, 35, 24, 20% instead of 70, 35, 49, 36, 30; claims A079 to A083, A089 to A093) | taken 2026-11-07: yes (B26) |
| 30 | Diet C (nutrition-optimised) is stale (X082): re-optimise A, B and C on the current improved release with the repository's chain, on the corrected server (decision 31), make diet_land.py read them from the repository, regenerate the design-choice table and the README; diet C moves from 248.7 to about 384 million (factor about 7, was 4.65); Tier A B180, B182 | taken 2026-11-07: yes (B39, after the server fix) |
| 31 | Diet route (X083, X085): adopt the direct route (the meat-and-egg, red-meat and activity settings, as the thesis and workbook define a diet); fix the server's write-back (beans once into V169; Other as the mean of its sub-groups); regenerate diet_land.csv (guideline rows 103.6, 100.4, 103.3, 66.9, 58.8, 53.6, 48.3) and the Diet design choice (48.3, 103.3, 2.14); withdraw "a little meat beats none" for the improved release (comparators 2b, B216, SECTION7_DRAFT line 38), keeping it for the fixed release where it holds | taken 2026-11-07: yes (B39) |
| 32 | Add a third Simpson build on the thesis rates (all red meat at 34 kg/ha, no dairy on pasture; plant crop at the FAO 1990 world yields of Table A2.2) to simpson_food.py, regenerate the Simpson row of the cross-method table and the README, and state the reconstruction as "pasture reproduced within 3% at a sourced rate; plant crop not reproduced" (Tier A rows B033 to B046) | taken 2026-11-08: yes (B47, then V22) |
| 33 | Tone of the methods paper: no emphasis on other authors' methodological shortcomings; state the access we had and the assumptions we made, and report reproduced or not reproduced on that basis | taken 2026-11-08 (Murray's direction); recorded on the card |
| 34 | Gap attribution for each method test: vary the candidate causes of each residual one at a time, report how much each explains, change no output, state the attribution in the README and the papers | taken 2026-11-08: yes (B49, then V25) |
| 35 | Harmonised comparison for Paper B section 5: every method on one population, data year, land base and consumption data, each keeping its defining choices (productivity basis, diet treatment, exports, item reading, weather record); the authors'-own readings kept beside it; the footprint at Australian productivity shown as the one sanctioned sensitivity (Wackernagel and Rees 1996 p. 78) | taken 2026-11-09: yes (B58, then V26); Murray accepted the framing on the interim table ("equalising inputs removes the spread within each method but not the gap to the model, so the gap is the method"), figures to be quoted only after V26 |
| 36 | Literature for the reviews (B61, `qa/reports/B61_lit_review_scope.md`): Murray sources the ten priority works (list in the report, section e) and his own copy of the 2010 Land Use Policy review, which is missing from the archive | taken 2026-11-09: yes (Murray's action; the ten links are in the chat of 2026-11-09 and in the report) |
| 37 | A reading pass over the classic concept papers already in the archive but not read in this project (Hardin, Seidl and Tisdell, Sayre, Meyer and Ausubel, Price, Cohen 1995, Peters 2007, Fairlie, Rees 1992 and 1996, Hopfenberg, Gilland, Chisholm), into the register, so Paper B section 2 rests on read sources | taken 2026-11-09: yes (B62); kept short, the section leads with the post-2016 debate (recency rule) |
| 38 | After the acquisitions arrive, a second sweep for the thin points of Paper A (Australian population debate 2011 to 2025, food security in Australian planning, drought and climate effects on farming, the evidence behind each measure) with the candidate list of B61 as the start | taken 2026-11-09: yes, run now and recency-weighted (B63) |
| 39 | Gifford, Kalma, Aston and Millington 1975 (Search 6(6)) is not held by QUT: cite it second-hand through Henry and Godden 1995, saying so in the paper; no document-delivery or Trove request | Yes (Murray, 2026-11-10: "1. second hand") | register L002 noted; drafting rule for Paper B section 4 |
| 40 | Wiedemann feedlot paper (L157) cited as 2017 (volume 57) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 41 | LUTO (Gao 2017, L208) sits under optimisation models in Paper B section 4, not resource-flow models | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 42 | Paper B section 3 states the selection rule (works from 2011 by publication year; earlier works for lineage only; exclusions named) and cites Grant and Booth for the review type, Greenhalgh for the narrative style | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 43 | Paper B section 2 takes in the post-2016 planetary-boundaries and overshoot debate in one paragraph, saying 'planetary limits' where the authors do | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 44 | Waste: the 6% setting is described as halving the retail-and-consumer share (UN target scope); every tonnage carries its year (7.3 Mt 2016-17 baseline; 7.6 Mt 2018-19 update) | Yes, reworded by decision 72 (B83 found the national goal is whole-chain) | see B72 to B75 and the drafting briefs |
| 45 | Outline subsections numbered so register labels (A11.5, B8.2 and so on) resolve (B72) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 46 | Lawrence 2013's 22 million at home plus 40 million abroad quoted only in Paper A section 8, with source and a line that its basis differs from the model's | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 47 | Livestock past trend 1990 to 2010: Murray fetches Wiedemann 2015a via QUT; if not held, the trend is dropped | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 48 | Grain store sizes (one and two years) are stated as the model's own scenarios; no Australian source | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 49 | Seven rows read from open copies without pages (L144, L146, L164, L165, L182, L185, L191) get a targeted page-level read before drafting (B73) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 50 | Government documents (Intergenerational Reports, Centre for Population, 2023 food security inquiry, National Food Waste Strategy and Baseline, Future Drought Fund review) fetched from government sites, registered and read as grey literature (B74) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 51 | 'The states do not fail together' reworded at drafting to carry Anderson 2019 (bad wheat years partly correlated across the southern states) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 52 | Paper A section 1 names its three context points; drought wording says 'yield potential since 1990' (Hochman) and 'simulated profit since 2001' (Hughes), each sourced | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 53 | Farm diesel share (84%) stays a model statement, with the NFF figure cited as quoted in Soliman Hunter 2021 | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 54 | write_readme.py and summarise_mc.py strings fixed so a rerun keeps B69's wording (13.9%; thirteen choices) (B75) | Yes (Murray, 2026-11-11: "yes") | see B72 to B75 and the drafting briefs |
| 55 | Journals: Paper B to Land Use Policy, Paper A to Population and Environment (word limits to be checked by Murray) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 56 | Paper B section 2: Rockström et al. 2009 acquired by Murray via QUT for the planetary-limits paragraph | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 57 | Paper B section 4: the diet-optimisation family renamed 'optimisation models (diet and land use)' (LUTO fits); foodshed studies treated as the spatial form of resource-based land and diet | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 58 | Paper B section 5: no 2011 check column; the harmonised comparison is the check | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 59 | Paper B section 6 scale points: nation, states, SA2 sum | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 60 | Claim B243 reworded to the checklist items that moved the answer more than 1.2 times (the land base moved it 1.09) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 61 | Paper B section 7 matrix: a blind checker re-derives the 28 ratings from the tests (V28) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 62 | Paper A section 4 decomposition rerun on the corrected releases; population reported as a status change, not a cause (B76) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 63 | Stale claim rows A119, A124, A140, A225, A314, A333 re-derived from their analysis files and corrected; any Tier A value change comes back to Murray before it is made (B77) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 64 | Nine Paper B rows read from open copies without pages (L202, L207, L211 to L214, L217, L219, L220) get a page-level read (B78) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 65 | Gap-attribution figures registered as claims; L050 (Wackernagel and Rees 1996) marked read from the filed scan (B77, B78) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 66 | Paper A section questions N-A1 to N-A11 taken as the scoper recommends in papers/A_results/SECTION_SCOPE.md | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 67 | Monte Carlo method references (Latin hypercube: McKay et al. 1979 or Helton and Davis 2003; variance shares: Saltelli et al. 2008) registered (B78) | Yes (Murray, 2026-11-11: "yes") | see V28, B76 to B78 |
| 68 | Corrected-tier decomposition (B76) blind-checked by a second route (V29) before Paper A section 4's scope is rewritten to the corrected ordering (B80) | Yes (Murray, 2026-11-11: "yes") | V29, B79, B80 |
| 69 | Section 7 matrix: 'partly' for HALF and Cassidy on explaining the 9 to 100 million range and for the footprint on regional planning (V28's reasons) | Yes (Murray, 2026-11-11: "yes") | V29, B79, B80 |
| 70 | Section 7 draft's reasons: 134 to 343 million corrected to 103 to 343 (B79) | Yes (Murray, 2026-11-11: "yes") | V29, B79, B80 |
| 71 | Two stale lines logged as defects and fixed: scale-curve README line on the contiguous split; the published-tier decompose.mjs comment on land and population layers (B79) | Yes (Murray, 2026-11-11: "yes") | V29, B79, B80 |
| 72 | Waste wording (replaces decision 44): the model's 6% setting halves the model's retail-and-consumer loss share, mirroring UN Target 12.3; Australia's own goal (National Food Waste Strategy 2017, p. 8 printed) is whole-chain halving by 2030; the 2016-17 Baseline is 7.3 Mt (L231) and the later 7.6 Mt estimate is the 2021 Feasibility Study (L242), each named with year and source. Applies to `analysis/waste_2025/README.md` lines 65 to 70 and the Paper A scope A11.3 block (B84). The Baseline final report and the Feasibility Study stay optional | Yes (Murray, 2026-11-11: "Yes") | B84 |
| 73 | Provenance audit scope: the facts the two section scopes cite (476 claims, 36 data sources, 179 literature rows), not every register row | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 74 | P1 Sources: blind checkers open each of the 36 data sources behind the cited claims, confirm file, hash and origin, and check a sample of pipeline values against the source (V30a to V30c) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 75 | P2 Claims: second route for the 209 one-route cited claims, grouped by analysis folder; text facts checked against their documents (V31 series; second half) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 76 | P3 Literature: page-level reads for the 48 rows read before the page rule and reads for the 13 weak rows (B85 series) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 77 | P4 Logic: one Opus checker per paper tests that each section's evidence supports its point, with no contradiction within or between the papers (V32a, V32b; second half) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 78 | P5 Provenance map: a generated per-paper trace (fact to claim to output cell to script to data row to original source, with each link's status) and a gate 4 digest (B86 tool now; digest after P2 and P4) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 79 | Pacing: first half now (P1, P3, P5 tool); second half (P2, P4, digest) on Murray's word | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 80 | Register tidy from V30a to V30c: source statuses to verified, stale hash and row count corrected, origins recorded, defects logged (B87) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 81 | External copies: the four ABS NRM cubes stored in the archive (data/abs_cubes); FAOSTAT bulk files kept by hash and URL (B87) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 82 | Cited literature rows with no file: Murray fetches the number-bearing ones from a list with QUT links; the rest stay cited as reported | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 83 | Second half of the audit: claims second route (V31a to V31e, then merge B89), logic check per paper (V32a, V32b), gate 4 digest | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 84 | North East Victoria's 2011 population (copied from Goulburn Broken) traced to the ABS source, corrected in the baseline and logged in ERRATA; flips and shocks rerun with a blind check; Tier A rows it moves come to Murray before they change (B90, V33) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 85 | Footprint low end reworded: '146 to 343 million on current yields (103 at 1990 yields)' and 'about three to eight times' (B046, B156, B247; values unchanged) (B94) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 86 | Paper A scenarios and grain stores rerun on the corrected release; store releases frozen; the release named at every figure (B91) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 87 | Both section scopes rewritten to the V32 fixes (ratio convention, waste wording in B, corrected figures for '9 to 14', failure-probability framing, design-choice ordering, the ten cross-paper items) (B92a, B92b) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 88 | Gap-attribution rows to be quoted get a one-route check; the Cassidy test rerun with harvests matched (B93) | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 89 | Jones committee report 1994 fetched by Murray | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 90 | Gate 4 digest after decisions 84 to 86, covering A354 to A365, the footprint statements and whatever B90 moves | Yes (Murray, 2026-11-13: "Yes") | see the briefs named |
| 91 | First drafts of both papers written once the audit's current jobs complete (Murray, 2026-11-13: "when current tasks are complete, pls write a first draft of both papers"); drafters use the scopes as rewritten (B92a, B92b), take the scope's recommended option on every open question and flag it, and cite a Tier A value that awaits gate 4 at its pending value with a flag (the register value changes only on Murray's approval) | Yes (Murray) | D02 to D07, V34a, V34b |
| 92 | Both papers cut to under 8,000 words of main text (Population and Environment's stated limit; the length Land Use Policy published from the author in 2010), with a 150 to 250 word abstract each; detail moves to supplementary information rather than being lost (B98a, B98b; V35) | Yes (Murray, 2026-11-14: "Reduce to 8000 for both") | B98a, B98b |
| 93 | Paper B goes to Ecological Economics (replaces the Land Use Policy half of decision 55); the draft is reframed for that readership: the method comparison and gap attribution lead, the planning advice closes; the '2010 sequel' wording is replaced by the correct relationship (the 2010 review posed the question; this paper answers it by testing outputs, with the author's model among the methods tested) (B101, V35) | Yes (Murray, 2026-11-14: "Go with ee and make any changes to the article accordingly") | B101, V35 |
| 94 | Paper B article type: Ecological Economics 'Methodological and Ideological Options' (Analysis as fallback) | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 95 | Generative AI declaration for Paper B (and Paper A): a statement naming the tools and their roles (drafting from the registers, verification, literature reading) with the author's review and responsibility; wording settled by Murray before submission | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 96 | Research data: the Zenodo hold is lifted before submission; the public repository and the data the papers use are deposited and cited as [dataset] with the DOI (decision on what is public to come with the deposit) | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 97 | Highlights (3 to 5 bullets of at most 85 characters) and up to 7 keywords drafted from the final abstract of each paper | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 98 | Reference lists built by script from the literature register for every work the claims files cite, in Elsevier Harvard author-date form with DOIs, checked against the register | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 99 | Figures produced as separate files at the journal's resolutions by scripts, after the text is settled; the regional map with polygons and the boundaries note | Yes (Murray, 2026-11-14: "Yes") | after B101 |
| 100 | Paper A: every 2011 zone population put on the ABS footing (the like-for-like figures in analysis/population_2011), ERRATA entry, flips and shocks rerun, blind check; Tier A counts that move come to Murray (B110, V36) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 101 | Paper A: the decomposition rerun in reverse order and as an all-orderings average; land and livestock layers reported together; 'what drove the rise' rewritten to name the diet with less beef (B111, V37) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 102 | Paper A: ranges on the shocked figures (1-in-10 and 1-in-20 with the 2025 range); Monte Carlo rerun on herd-cycle windows (B112, V38) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 103 | Paper A: the drought factor's cereal basis named wherever it carries a result; a crop-only bound computed (B112) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 104 | Paper A: one yield basis in the main text with the other as a bound; the substitution rule stated beside the 37%; projections compared with capacity; Table S1, a data-source table and the failure probability derived in the paper (B117) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 105 | Paper B: the harmonised comparison reported under both classifications of the productivity basis, with the formula, three reference points and a dispersion measure; abstract and highlights rewritten to carry both (B113, V39) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 106 | Paper B: local-productivity footprint and HALF readings made primary; 'three to eight times' becomes about 1.6 to 5 (B113) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 107 | Paper B: the pasture-crop pairing tested by running the model with it relaxed, three ways (B114, V40) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 108 | Paper B: the Monte Carlo widened (waste, land source, meat calibration, energy requirement, yield trend) with total-order indices; 'defensible' and 'only' dropped; the rule separating definitions from settings stated (B115, V41) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 109 | Paper B: the model's privileged position removed: section 7 rubric published, the second rating disclosed as a blind checker session, methods counted as five plus the model read two ways, 9.5 rewritten, fidelity restated (B118) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 110 | Paper B: a table of bases and section 5.1 corrected; the factor of 10.6 dropped from the abstract (B116, B118) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 111 | Both: the literature the referees name added and read; uncited references removed; 'not seen' labels reconciled (B119; Murray fetches the closed works) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 112 | Both: a fresh referee round after the revisions, same four personas (R04a to R04d) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 113 | Outside raters for the section 7 matrix and a Global Footprint Network data licence: Murray's call; not needed to submit | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 114 | The gate 4 digest lapses; one gate 5 digest after the blind checks covers everything moved since gate 2 | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 115 | The widened Monte Carlo range (19 choices; 31.1 to 49.2 million short term, factor 1.58; 13.3 to 18.8 long term) replaces the 13-choice range in both papers; Paper A's 'the rise holds' sentence reworded to hold at the base settings and in every year's data but inside the spread of settings | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 116 | Releases 2011-fixed-3 and 2011-improved-3 become the frozen basis for Paper A (B120 freezes them) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 117 | Corrections notes to the journals for Lane, Dawes and Grace 2014 and 2015, Lane 2017 and Lane and Dawes 2013 are sent after Paper A is accepted, one letter per journal, drafted from ERRATA | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 118 | Paper B Q8: the span by definition reads 18.9 to 55.3 million on the corrected method and 62.9 with the Australian settings; Q9: 'about 90 million (around 100 in the report's words)', ratios kept on 100 with that caveat | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 119 | Gap-attribution shares printed in people rather than per cent where the residual is under 5% of the figure (was 1%) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 120 | The generative AI declaration drafted from the records for Murray's edit (B121); the Zenodo hold lifted when the revised drafts are checked | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |

## Answered 2026-11-07 (sixth table): yes to all

| # | Decision | Taken | Done |
|---|---|---|---|
| 18 | Fresh coordinator session from HANDOFF.md and the card | Yes | Murray's action; HANDOFF carries the queue |
| 19 | Generated README tables | Yes | B16 running |
| 20 | Results-paper checking wave (Opus, 4 to 6 checks, 2 to 3 points) | Yes | queued after B16 (the checkers should read generated tables); the fresh session briefs it |
| 21 | Reading list into the register | Yes | B17 running |
| 22 | Regions for section 10: Hawkesbury-Nepean-Sydney, Murray and Murrumbidgee, Avon, North Tasmania, SA Arid Lands with Eyre Peninsula | Yes | B18 running |
| 23 | Correction notes sent before the methods paper is submitted | Yes | Murray's action when ready; drafts in CORRECTION_NOTES.md |

## Answered 2026-11-07 (seventh table): yes to both

| # | Decision | Taken | Done |
|---|---|---|---|
| 24 | Khorsandi's method into the catalogue now; an eighth test scoped after the Paper A wave | Yes | outline section 4 updated; scoping queued in HANDOFF |
| 25 | Institutional copies of Giampietro and Saltelli 2014, Sobels 2010, Ridoutt 2017, Bryan 2016, Chapman and Byron 2018 to the archive | Yes | Murray's action |
| 121 | Gate 5: the 27 Tier A rows marked pending gate 5 take their new values (digest 2026-11-18 D1) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 122 | Paper B: 'by definition alone 18.9 to 55.3 million' reads 'weather and waste take the model from 18.9 to 55.3 million'; figures kept (D2; amends decision 118's wording) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 123 | Paper A 9.2: published-method 2011 counts on the one ABS population first (21 short, 37 long), the thesis's own (22, 39) in brackets (D3) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 124 | Paper B: pairing variant 3 (172.3 million) cut from the paper, kept in the README (D4) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 125 | Paper B: the widened draws rerun on the improved release so Tables 3, 4 and S3 carry one kind of range (D5; B130, V46) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 126 | Paper A: regional tipping counts stand on the 13-choice zone ranges and say so; the zone 45 stop (X140) is fixed only if a referee asks (D6) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 127 | ABS 7215.0: the meat calibration names the December 2010 issue (L253); L064 treated as that issue unless the numbers differ (D7) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 128 | Paper B: Cassidy people per hectare 'not reproduced', the delivered shares 'partly', per fidelity.csv (D8) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 129 | Paper B keywords: 'ecological footprint' and 'sensitivity analysis' replace 'resource accounting' and 'self-sufficiency' (D9) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 130 | Fresh referee round R04a to R04d on the patched drafts (D10; carries out decision 112) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 131 | Zenodo hold lifted after R04 (D11; amends decision 120) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 132 | The fourteen rows still pending gate 4 (A029, A164, A034, A036, A205, A206, A219, A220, A264, A265, A266, B084, B273, B083) take their checked values under gate 5 (digest addendum) | Yes (Murray, 2026-11-18: "Yes") | B128 follow-up |
| 133 | B159 and B114 take the improved-release widened range 37.9 to 60.0 million short term, 15.7 to 22.1 long term (round-2 digest D0; B130, V46) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 134 | Paper A: the zone 45 stop (X140) fixed; the 19-choice draws run for every region; flip tests and tipping counts redone; flips, section 10 and conclusion 4 rewritten (D1; B132) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 135 | Paper A: paired 2011 and 2025 draws on the shared choices; 2011's bad years on the 2025 weather table; the 5.8% failure probability replaced by its range across draws (D2; B133) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 136 | Paper A: land and livestock reported as one layer everywhere; the meat production-to-consumption identity stated as validation; the ABS frame changes named; feedlot sentence (D3) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 137 | Paper A: drought factor variants (from 1950-51, from 1970-71, area-weighted) and the observed livestock-output ratio; the single-year series (X118) fixed or cut (D4) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 138 | Paper A: reference-period table with ERP vintage; national projections paragraph; age-sex energy adjustment; scale section as a partition effect; diet window over the cattle cycle; 2011 window subsets (D5) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 139 | Paper A: the land layer is NOT rerun on the ABARES land-use maps (D6) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 140 | Paper A: the national 2011 row becomes the regional sum 22,336,514; one ratio, capacity over population, throughout (amends decision 87); Springer reference form (amends decision 98 for Paper A) (D7) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 141 | Paper B: the crop-only drought bound at every weather figure; S5 corrected (pasture output is drawn through the meat window and calibration); pasture output plus or minus 20% and PAL 1.2 to 2.2 one at a time (D8; B134) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 142 | Paper B: a robustness table for the shares closed, reference-free measures first, 'a third' restated as a range; line (b) presented as the footprint's own accounting with the binding-land-type reading 53.9 to 77.9 million beside the pooled one (amends decision 105's symmetry) (D9; B135) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 143 | Paper B: Table 9 as the author's judgement with one model column and no finding in the abstract; outside raters at Murray's choice (decision 113); the HALF and Cassidy authors contacted (decision 5) (D10) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 144 | Paper B: a third harmonisation line (one per-person requirement and waste); an all-orderings bridge from HALF at Australian productivity to the model; Table 8 in three panels; a ten-year production window row (D11) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 145 | Paper B: the model is NOT put on the FAOSTAT layer; a production comparison table and 'common land base and food balance' wording instead (D12) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 146 | Paper B: the weather-and-waste sentence states the two changes one at a time with the crop-only bound in brackets (amends decision 122) (D13) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 147 | Both papers: presentation and literature passes, blind reads and register jobs after the computations (D14) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 148 | Both papers: a light third referee round on the response letters and changed sections, after the blind reads (D15) | Yes (Murray, 2026-11-18: "Yes") | see the jobs named |
| 149 | Paper A: the 2025 headline stays on the 2021 to 2023 diet window (41.5 million); the ten-year window reading (39.1; 39.7 unrounded; the window worth about 2.4 million, about 30% of the rise) is stated in the abstract, Table 2 and the drivers paragraph, and the window rule is named in section 2 (B138, V52) | Yes (Murray, 2026-11-18: "Yes") | B141a |
| 150 | Paper A: the 2011 three-year subsets are described as subsets of crops and animal products; crops alone move the 2011 short-term figure by under 0.1 million (V52) | Yes (Murray, 2026-11-18: "Yes") | B141a |
| 151 | Dashboard: the "Since 2011" page is rewritten from the papers' results (then-and-now by zone on 2011-fixed-3 against 2025-fixed, the corrections record) and the site opens on the corrected 2025 release with the 2011 published method one click away (B155, V58) | Yes (Murray, 2026-12-14: "Yes") | B155 |
| 152 | Dashboard: the About page carries Murray's own contact address, not a QUT one; the address is his to supply (never inferred) | Yes (Murray, 2026-12-14: "Yes") | B155 (placeholder until supplied) |
| 153 | Dashboard hosting: Cloudflare Pages, deploying from the public repository; the headers file closes the clickjacking finding (web/HOSTING.md) | Yes (Murray, 2026-12-14: "Yes to all, go with Cloudflare Pages") | web/HOSTING.md |
| 154 | DNS: dashboard, apex and www of carryingcapacity.com.au all to the new host before the QUT break; the old Tomcat address keeps working for visitors through the switch | Yes (Murray, 2026-12-14) | Murray |
| 155 | Once the DNS has moved, Murray asks QUT to decommission the Tomcat server and archive the eresearchqut repository; he holds the complete copy (the unmodified QUT snapshot is commit 04a612e) | Yes (Murray, 2026-12-14) | Murray |
| 156 | Site hardening (headers file, content-security policy, header test) done by B156 | Yes (Murray, 2026-12-14) | B156 |
| 157 | Dashboard interface redesign: a clickable mock-up of the main screen first (dropdown with search and towns, small locator map, two answer tiles, scenario buttons, six main settings in view, live ranked chart of regions, why-charts, versions as two switches, the 2011 identity), then the full build after Murray approves it; a full map only on Since 2011 and in Explore further (B157) | Yes (Murray, 2026-12-18: "Yes") | B157 |
