# v1.04 — Custom level and XP targets

Table SHA-256 `F1846047567CAF42CF78F78C5CBBC9B2B3E61707599B9AAF1F921AD6D8DA75B1`. IDs 18 and 19 now prompt for absolute targets. The level default is 50. XP defaults to the current total. The integer guard is a storage check, not a verified gameplay maximum.

**Both passed live on Steam 1.06.329, Aiden campaign, 25 December 2026.** The CE 7.7 bridge activated the actual records and answered their dialogs programmatically. Cancelling each preserved its value. Both records switched off automatically. Close and reopen Statistics to refresh cached values.

| Test | Level | Total XP shown |
|---|---:|---:|
| Original | 34/50 | 69,580 / 72,500 |
| Custom targets | 36/50 | 75,500 / 78,500 |
| One XP below final threshold | 49/50 | 127,499 / 127,500 |
| Set Total XP alone | 49/50 | 127,500 / 127,500 |
| Set Level alone | 50/50 | 127,500 / 127,500 |
| Pawnee bed save, quit to main menu and Continue with both off | 50/50 | 127,500 / 127,500 |

The fields are independent. Skill awards and unlocks remain unverified. After reload, all 18 live checks resolved in `.text`, 19 scripts passed enable/disable syntax checks and all records were off with no registered cave symbols. Only these two effects were retested. Ubisoft cloud sync stayed off through game exit and restoration from `541-20261225-074105`. All three saves matched by name, size and SHA-256 (121,646 bytes total) before and after restoring sync.

Offline checks passed for 38 Lua blocks, 19 activation gates and 21 unique captured signatures. Simulated cases covered default level 50, custom level 38, total XP 105000 at level 50, cancellation, invalid input, overflow and an intervening XP change.

# Previous revision — executable-section verification

**Steam 1.06.329, Cheat Engine 7.7 — 18/18 live toggles passed across two sessions.** PID 26336 covered 14 entries. PID 22172 covered the remaining four and repeated Full Reputation. All 21 distinct signatures resolved uniquely in executable .text for the captured image and the running game. The final read-only scan passed for all 18 after the tests. All 19 records including shared support were off and no registered cave symbols remained. All 18 effects passed live checks on this revision across the protected run (5) and the regression run (13). Older gameplay evidence is labeled separately.

| ID | Cheat | Unique .text matches | Toggle and effect |
|---|---|---|---|
| 1 | Inf.Health | act1 ×1, act2 ×1 | Both passed |
| 2 | Fast Kill | act1 ×1, fastkill ×1 | Both passed |
| 3 | Inf.Cash | player ×1, cash ×1 | Both passed |
| 4 | Inf.Skill Points | player ×1, skill ×1 | Both passed |
| 5 | Inf.Focus | focus ×1 | Both passed |
| 6 | Inf.Car Health | car ×1, ratio ×1 | Both passed |
| 7 | Inf.Battery | battery ×1 | Both passed |
| 8 | Inf.Ammo - Inf.Items | ammo_first ×1, ammo_second ×1 | Both passed |
| 9 | No Wanted Level | wanted ×1, setter ×1 | Both passed |
| 10 | Undetect By Police | police ×1 | Both passed |
| 11 | No Reload | reload ×1 | Both passed |
| 12 | Inf.Hacking Timer | hacking ×1 | Both passed |
| 13 | Inf.Digital Trip Time | trip ×1 | Both passed |
| 14 | Inf.Spider Energy | spider ×1 | Both passed |
| 15 | Full Reputation | reputation ×1 | Both passed |
| 16 | Undetect In Missions | mission ×1 | Both passed |
| 18 | Level +1 | player ×1 | Both passed |
| 19 | Exp +500 | player ×1 | Both passed |

- Both Windows Release builds passed with zero warnings and errors. All 19 Auto Assembler records including shared support passed enable and disable checks. The local Lua test parsed 38 blocks and exercised all records.
- In the live resolver, deliberately invalidating Battery produced #7 Inf.Battery, 0 matches while the Focus cave remained allocated. The original pattern was then restored. Simulated duplicate matches, changed opcodes, failed assertions and unreachable allocations also left Focus active. A shared dependency failure affects its consumers.
- The x86-64 decoder check verified masks for instruction displacements, relative branches and multi-byte immediates. Simulated changes to a signed disp8, Focus disp32, a RIP-relative player slot and level/XP fields passed. The mock checked exact code restoration. The initial session excluded progression writes. The protected session below completed them.
- The resolver reads executable PE sections and validates operands before use. Hooks use live registers. Progression and police state use RIP-relative globals decoded from matching code. The trainer does not gate activation on fingerprints. Instruction order, register selection, padding or operand width changes can still invalidate a pattern. A unique match cannot prove unchanged game semantics.

## Storefront & Update Resilience Audit

### Protected single-player run, 25 December 2026

The table opened from Explorer after loading Aiden Pearce in Pawnee and attached to PID 22172. The live toggle harness ran IDs 4, 15, 18, 19 and 3 with zero failures. The earlier list already included Full Reputation, so Infinite Cash was tested too. All 19 Auto Assembler scripts passed the live syntax check.

| Entry | Live effect on the revised table |
|---|---|
| Infinite Skill Points | Controlled five-point debits from 105 left 100 / 105 / 100 off/on/off. Critical Focus was locked on the active save. At the main menu, loaded a verified copy of the existing 541-critical-focus checkpoint. With the cheat enabled, purchased Critical Focus for 5 points. The skill changed from white to blue. Reopened Skills and read 105 both on screen and in the player record. Disabled the entry. |
| Full Reputation | A temporary observer identified the live field and was removed before testing. With a controlled starting value of 120, reopened Statistics off/on/off and saw Protector 120 / Vigilante 600 / Protector 120. Restored 600. |
| Level +1 | 34 → 35 → 36 across two activations. Confirmed in Statistics and in memory. The entry switched itself off. |
| XP +500 | 69,580 → 70,080 → 70,580. The repeat left level 36 unchanged. Both counters were reset and Statistics showed level 34 and 69,580 XP. |
| Infinite Cash | Controlled $10 debits from $100,001,395 left $100,001,385 / $100,001,395 / $100,001,385 off/on/off. Reset the original balance. This run used live memory debits. The earlier bar purchase test is recorded separately. |

### Save verification

Ubisoft Connect originally had cloud saves enabled. Disabled synchronization through General settings and verified syncsavegames was false before launch. Only the single-player campaign was used. The launcher remained signed in. Made a fresh complete backup of the Ubisoft title 541 folder at `save-backup/541-20261225-033215/541/`. Its three files (121,646 bytes) matched the 03:18 backup and original directory. The original 03:16 backup also passed a separate restore rehearsal.

After closing Cheat Engine and the game, restored the 03:32 backup while sync was still disabled. Removed the session's empty upload marker from the active folder. Verified names, sizes and SHA-256 hashes before and after restoring cloud synchronization to enabled. The local directory matched exactly. Remote cloud contents were not inspected.

All three local save hashes were verified and kept private.

The original backups remain outside the active save directory.

### Steam gameplay regression, 25 December 2026, PID 27856

Table v1.03, SHA-256 `74282D2677CC2E3DE5B054CA9E91568D307738594D9CBDFBF640C6FA200AA969`. Cloud synchronization disabled. Verified all three originals in `save-backup/541-20261225-034123/541`. Values below come from the HUD or temporary field readback. The table on disk is unchanged.

- Focus stayed at 1.0 with the visual effect active, then fell to 0.325 and 0.024 after disabling.
- No Reload, R-33 off/on/off bursts. Magazine 30 → 18 → 18 → 5.
- Ammo, R-33 reserve 360 → 999 enabled → 986 after disabling and reloading.
- Spider-Tank energy after three Space jumps off/on/off measured 81.93, 100 and 82.67.
- Digital Trip Time, Spider-Tank objective 1. Timer fell from 01:17 to 01:14, reset to 01:20 and stayed there for two readings 3.5 seconds apart, then dropped to 01:16 disabled.
- Infinite Car Health, pickup at the Loop bunker. R-33 damage reduced 290 to 279.998. Empty truck stayed damaged with the toggle on. Entering with it off retained 279.998. Enabling in the driver seat restored 290.
- Health. A propane blast left 81.108/100 disabled. Enabling restored 100/100 and the value remained 100 under police fire.
- Fast Kill. A temporary observation wrapper logged the same NPC and R-33 in two single-round hits with player health and focus enabled. Original damage store 100 → 66.66. Trainer's Fast Kill body 66.66 → 0, NPC fell. Removed the observation wrapper after each shot.
- Items. Jam Coms dropped 5 to 4 on use with the cheat off. Switching on and selecting the item again showed 99 on the clipped two-digit HUD.
- Undetect By Police. Free-roam scan progressed from 28% to 61%, reset to 0% enabled, then rose to 28%, 67% and 100% with pursuit after disabling.
- No Wanted Level. No dispatch after two bursts on a residential street with witnesses while enabled. With it off, another street incident caused a call, scan and pursuit. Switching on during pursuit while stationary produced Escape Successful. No scripted chase tested.
- Battery. The first Pawnee traffic-light hack used one of seven cells with the cheat off. With it on a second hack at the same intersection left all seven cells lit. Disabled afterward.
- Undetect In Missions (16). No Parking, upper garage ramp by the STOP column. With only this cheat enabled an armed guard stayed within F Take Down range without attacking across multiple observations. Aiden stayed still. At the first check 2.35 s after disabling he had taken gunfire and the screen was red. At the next check No Parking failed with “You were killed”.
- Inf.Hacking Timer (12). Use the alley WEST of Last Penny Pawn, between the shop and the next building. Go north up the steps and turn west to the router by the green dumpster. `pawn-router.json` activated the red node. Timer off 28.603 → 24.103 s. Removed the observer before enabling. On 22.526 unchanged across 3.34 s, off 21.917 → 18.809, on 17.203 unchanged across 2.32 s. Disabled after testing.

After disabling all entries and removing temporary observers, the final read-only scan passed all 18 entries in .text. All 19 records including support were inactive and the registered cave symbols were absent. The final table hash matched the pre-test value above.

Closed Cheat Engine and exited the game to desktop. With sync still disabled, restored the 03:41 backup and removed both test upload markers. Verified all three filenames, sizes and SHA-256 values against the inventory above before and after re-enabling Ubisoft cloud saves (121,646 bytes total). Removed this run’s temporary inputs, test helper and staged output. Retained the original backups. Remote cloud contents were not inspected.

### Source and runtime checks

- Scanned the table, tools scripts, configuration and both Windows helper projects including Runner.cs and Drag.cs. Found no Steam-only dependencies, app ID 243470, launcher URIs, Steam API checks, install-path lookups, fixed module offsets or wrapper size or entry-point assumptions. Steam labels in compatibility.json describe the reference build. Hash comparisons are informational.
- The table polls every 500 ms for one Watch_Dogs.exe and a 64-bit Disrupt_b64.dll with a matching base and image size. Activation rechecks the module. The command-line discovery and capture helpers report an error if the module is unavailable. The capture utility copies an image for offline testing and does no pattern scanning.
- Both scanners use the PE executable flag. Live scanning also requires executable pages. The resolver checks uniqueness, extracts signed field displacements and resolves RIP-relative references at runtime. The offline rerun passed 38 Lua blocks, 19 activation gates and simulated attachment tests. All 21 patterns matched exactly once in the captured .text section across 18 cheats.

| Storefront | Evidence for this revision |
|---|---|
| Steam | 1.06.329 passed live resolution, activation and effect checks for 18/18. |
| Epic Games Store | Storefront-independent signatures for matching engine code. Live verification requires an Epic installation. |
| Standalone Ubisoft Connect | Same resolver and signatures. Live verification requires a standalone Ubisoft installation. |

Version labels alone cannot establish identical binaries or gameplay behavior across stores.

See [README](../README.md) for repeatable checks.

# Historical gameplay checks before the refactor, Steam 1.06.329

**Before the storefront refactor, all 18 retained cheats passed individual gameplay checks.** Removed Inf.Escort Vehicle Health (ID 17) by request.  The checks below span earlier builds. No new gameplay run after removal.

The original is local/WD-Trainer v1.03.CT.pre-update.bak. The game save backup is in save-backup/541-before-live-tests. With the game loaded, I double-clicked WD-Trainer v1.03.CT in Explorer. One CE instance loaded the original 19 features before removal and automatically attached to watch_dogs.exe PID 33192. Choose any feature directly. Inf.Health and Fast Kill manage their own shared support. Allow the table's Lua script if prompted. Other features are independent. Use the JSON actions in tools/input-runner with the foreground game. F12 cancels.

| Feature | Gameplay | Evidence |
|---|---|---|
| Inf.Health | Pass | Police fire outside Pawnee bar off/on/off/on 65.55/100/65.55/100. Max stayed 100. |
| Fast Kill | Pass | R-33 one-round.json. Temporary hit logging with original store left 66.7 from 100. Fast Kill dropped a fresh officer from 100 to zero, Aiden took damage to 65.55. Original store again left another officer alive at 1. Health off for each shot. Logging removed. |
| Inf.Cash | Pass | Original reduced 100001395 to 99999998. Restored. Three $10 beer orders at Pawnee bar, bar-order.json. New floor off/on/off gave 100001385, 100001385, 100001375. Restored. |
| Inf.Skill Points | Pass | Completed Excessive Force and escaped the police, earned Critical Focus access and +1000 XP. Restored save-backup/541-critical-focus at the main menu between purchases. With 105 points select Combat, Critical Focus (5), then critical-focus-buy-refresh.json at confirmation. Initial enabled purchase and subsequent off/on/off sequence left 105, 100, 105, 100 after reopening Skills. The upgrade turned blue in all four trials. The immediate purchase screen can show 100 until refreshed. All other cheats disabled for purchases. |
| Level +1 | Pass | Passed twice after separation. Statistics reopened each time, 34 to 35 to 36. Reset to 34. |
| Exp +500 | Pass | Passed twice after separation. 69580 to 70080 to 70580, same level. Restored 69580. |
| Inf.Focus | Pass | Ctrl in Pawnee drained by eight seconds. Enabled for over eleven seconds with active meter. Disabling drained it again. |
| Inf.Car Health | Pass | Cavale delivered in Pawnee. N held until Stop, W moved car, E exited. R-33 lowered health 150 to 133.33, entering left damage intact. Enabled restored 150. Off damage resumed to 145. Empty vehicle still vulnerable with cheat enabled, 128.33 restored to 150 on entering. Replaced fixed 150 after finding a 90 HP bike. Deliverance high-speed crash threw rider off, 76.07 left after dismount. Mounted deliverance-mounted.json with only car health, impact from 83.466 to 90, off ram left 87.064, enabled again restored 90. |
| Inf.Battery | Pass | Traffic lights near bar, traffic-light.json Q hold and wait for cooldown. Seven cells fell to six, held seven on, fell to six off. |
| Inf.Ammo - Inf.Items | Pass | R-33 reload 919 to 999 to 989. Jam Coms 5 to 4 off, 999 on, 998 off after cooldown. Wheel displays 999/5, small HUD clips to 99. |
| No Wanted Level | Pass | Steam PID 33764 Pawnee. Replaced heat write with the validated FelonySystemEnable switch and a one-time pursuit termination request. Undetect By Police and all other entries off. At porch, pawnee-response.json caused scan 20/53/88% then pursuit. Enabled, Escape Successful while standing still. Reloaded, enabled before incident. Busy street by Open House, 30 rounds then another 11, no scan, no pursuit. Disabled and fired 30 more, witness call and 20/72/100% then Police are in pursuit. Enabled again while stationary, Escape Successful and Police Evasion +200 XP. Disabled and verified initial values. Tested free roam only. Disable before scripted police missions. |
| Undetect By Police | Pass | Pawnee scan rose from 28 to 59%, enabled reset to 0%, disabled rose through 21, 48 and 95% to pursuit. |
| No Reload | Pass | Fresh file, r33-continuous.json. Magazine fell from 30 to 8, held at 8 on, off emptied and reloaded to 18 with reserve 969. R-33 reserve 979 to 949 off, held 949 on, fell to 919 off. |
| Inf.Hacking Timer | Pass | Last Penny Pawn in the central Loop. Follow the alley north and turn west behind the shop to the router by the dumpster. Aim at Intrude, use pawn-router.json. Rotate the red node then connect the lower left source. Held at 23.98, off to 19.59, held at 18.29. Fresh file repeat without logging showed 25.98 to 23.55 off, 22.76 held on, 22.33 to 19.99 off. |
| Inf.Digital Trip Time | Pass | Spider-Tank objective 1. Original 01:07 to 01:02, old cheat counted down from 17:06. Corrected script held 01:20, off 01:15, re-enabled 01:20. |
| Inf.Spider Energy | Pass | Spider-Tank Space jump consumed about a quarter of the bar. Full on jump while enabled, normal drain after disabling. |
| Full Reputation | Pass | Statistics showed Protector at controlled 120, Vigilante at 600 enabled, Protector at 120 disabled. Re-enabled to restore initial 600 and disabled. |
| Undetect In Missions | Pass | The Loop, garage near L station. Off guards shot Aiden at upper ramp. On walked past guards and profiled them, one approached within F takedown range without attacking. Off while stationary, gunfire and target escape warning within seconds. Re-enabled at No Parking checkpoint, lift via Q, profiler Z identified target Frank Byatt. F takedown gave +40 XP and objective changed to kill enemies or leave area. Scripted Deliverance pursuit unaffected. |

## Historical activation and repeat checks (before removal)

All 20 scripts passed CE syntax checks. Each of the 17 toggles enabled and disabled after reopening (local/fresh-toggle-log.txt). Level and XP also succeeded twice each on the fresh file, then automatically deactivated. An intentionally missing Fast Kill signature left both Fast Kill and shared support inactive. The original script was restored before reopening. Triggered records via CE's Active property. No separate manual checkbox test.

With Health, Fast Kill, Ammo and No Reload active simultaneously, firing left 30/999. Turning off Health kept support for Fast Kill. Disabling the last dependent released support. In the alley, under police fire, Health held 100/100. No Wanted Level cleared heat again but responding officers continued firing.

For a build check run `node tools/check-build.js`. With the game loaded and all entries disabled, run `node tools/ce-live-check.js` and `node tools/verify-live-sites.js` using the existing CE bridge. All 17 patch sites matched their original bytes after deactivation. The four resource and progression scripts share one additional unique player resolver. See tools/compatibility.json for SHA-256 fingerprints. Recheck all features after binary changes. Only this Steam installation tested. Individual trials spanned the edits. A complete second gameplay pass on the final file remains outstanding.

Run a saved action from the project with `dotnet tools/input-runner/bin/Release/net11.0/input-runner.dll tools/input-runner/pawn-router.json` while the game is in the foreground and the router is centered. Camera and starting position matter. The runner refuses other foreground processes.

## Additional run

On a second Steam launch, after Continue had loaded at the Bunker, double-clicking the same Explorer entry attached to the new process (21104). All 17 sites verified again after testing. For the unlock, enter Excessive Force at the sculpture in the Financial District. From the restart position use excessive-force.json, follow the route south, stop the convoy near Providence Bank, take down the marked target with F and evade the search by swimming south. This was a setup run using Health and later both police options. All were disabled before the purchase trials. The convoy and purchase controls depend on camera, cursor position and timing.

## Bad Blood follow-up before the police fix, Steam PID 24676

At the Brandon Docks loading yard near the back of Tidis, fire the Goblin near the stairs with witnesses. All cheats off, the call generated a scan (45%, 78%, 100%) and a red pursuit alert. With only No Wanted Level active, a three-round burst left 27 rounds, the heat display vanished and patrol units still advanced. Disabled and fired another three rounds to 24, two bars returned. Re-enabled alone, officers still dealt damage with no heat shown. Health was only enabled after that damage, and adding Undetect By Police for travel still left the mission warning to escape the pursuers. Swimming clear eventually ended the pursuit. This confirms the visible level change and a separate ongoing pursuit in another campaign.

## Recovery

After the first local restore, Ubisoft Connect retrieved the archived test saves on the next launch. After the additional trials I restored 541-before-live-tests at the main menu before Quit to Desktop. After sync and on relaunch, the two saves matched 541-synced-original exactly. Both had the original lengths and all bytes from offset 40 onward matched the originals. Exiting the main menu changed four more bytes in 1.save. Archived that state as 541-after-relaunch. Both apps are closed. Copied the exact original saves back after sync and verified both local hashes. Cloud storage was not inspected directly.

Level and XP now apply directly using a validated player record instead of waiting for a dormant queue. Reopen Statistics to refresh the counters. Do not close CE with hooks installed.
## Bad Blood checkpoint and final local restore

17 of 19 individually passed. The Bad Blood T-Bwned checkpoint in save-backup/541-silo starts the timed search for Tobias, a captive in a hostile vehicle. It is not an allied escort. From the Silo exit through the gap beside the pallets and cross the road toward the Snack Shop parking area. Vehicles vary on reload. Reached the Wards L-train station with about 1.1 km still showing on the signal. Could not reach the VIP protection contract in the available attempts. No escort pass recorded. The police result above remains partial.

All records off, shared support absent, verify-live-sites.js reported 17 original sites and one shared player resolver. Closed CE. At the main menu archived the temporary game in 541-after-bad-blood, moved only the new 3.save and 3.save.upload to bad-blood-temporary, and restored the original pair. After desktop exit, 30 bytes within the first 40 of 1.save had changed. Archived as 541-after-bad-blood-sync and restored again. Verified SHA-256 for both live files against 541-before-live-tests. Only 1.save and 2.save remain. Both applications closed. Table matches verified-17-of-19 SHA-256 7B10DE235C7BC8C9A7EE8738851D0CC25DB98639BB23E6BF5040CE3AB7C1E34F.

## Historical review before the police fix

Read-only review. Rechecked all 13 archived trainer/evidence hashes, 18 archived save hashes and both active original saves. Added save-backup/bad-blood-checkpoints.csv and verified its entries. No new gameplay pass or change to the CT.

### No Wanted Level

The pre-update table zeros four bytes where the game reads a two-byte value. The current script already limits that write to two bytes. The loaded module contains separate names for FelonyGetHeat, FelonyGetScanLevel, FelonyGetChaseLevel, DominoFelonyChaseMonitorDenunciatorStarted, DominoFelonyChaseMonitorSearching and DominoFelonyChaseMonitorChasing. These names alone do not identify a safe way to cancel only free-roam police dispatch.

| Situation | Result with Undetect By Police off |
|---|---|
| Pawnee free roam, enabled before the incident | Two bars off, zero on, two off. A witness call and scan still led to dispatch with the cheat on. |
| Bad Blood, already pursued | Officers advanced and inflicted damage at zero displayed heat. |
| Excessive Force, mission objective | Clearing heat did not complete Escape the Police. |

Heat suppression is verified. Preventing an ordinary police response is unresolved independently of mission scripting. A fix needs a verified free-roam police-only intervention and a fresh incident from a neutral state for each trial. Do not substitute the scan cheat or disable all mission pursuit logic.

### Allied escort

The [Bad Blood contract guide](https://www.trueachievements.com/game/watch-dogs/walkthrough/17) identifies VIP protection against fixers after Act 1 mission 2. [VIP vehicle gameplay reference](https://www.youtube.com/watch?v=7EXMua4CBM0). The original 541 folder has no DLC save. The two distinct archived DLC states are both inside T-Bwned, before the contract unlock. The third copy matches 541-after-bad-blood. A same-account, Steam-compatible Bad Blood checkpoint with an available VIP protection driving contract would bypass the timed chase. Keep Inf.Car Health off, observe the VIP losing health to attackers, repeat with only entry 17 enabled, then disable and verify damage returns. Require actual VIP movement and mission progress.

## Bad Blood, Tobias rescue, Steam PID 33764

The player drove from the restarted chase at the Silo. Observed the signal become a marked target and the Tobias bar appear. An observation-only version of entry 17 left all health unchanged and counted zero calls during the chase. Removed it before the Get in the car objective. Repeated observation during Kill all Fixers or escape while Ray drove the red car with Tobias in the trunk and the Tobias bar was partly depleted. Still zero calls, then removed the probe and restored the actual record. Neither phase proves allied VIP vehicle protection. Archive 541-tobias-rescue captured during the objective transition, checkpoint contents not replayed.
The player returned Tobias to the Silo. Cutscene observed, followed by new 41477-byte 3.save. Copied and verified all three save files in save-backup/541-tobias-silo-return. All cheats disabled.
