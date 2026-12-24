# Watch Dogs Trainer v1.04

By BUDM4N · Watch Dogs (2014) · 18 single-player cheats

Keep `modx.json` and `WD-Trainer v1.04.CT` together. The Mod X layout has 16 toggles and two Apply buttons. The table prompts for level and total XP. Direct one-click execution through Mod X remains unverified.

Cheat Engine 7.7 table for offline single-player. The [Steam live checks](docs/TEST-STATUS.md) include the new level and XP prompts on 1.06.329. Epic Games Store and standalone Ubisoft Connect remain untested.

Back up your save first. **Set Level** defaults to 50. **Set Total XP** defaults to your current total. Neither action reduces progress. Cancel leaves the value unchanged. For maximum Aiden campaign progress on the XP bar, set both level 50 and 127,500 total XP. XP alone left the level unchanged. Reopen Statistics to refresh. Both values survived saving and reloading. Unlocks and skill awards remain unverified.

## Run

1. Start the game from your launcher and load a single-player save.
2. Double-click **WD-Trainer v1.04.CT**. Allow the table's Lua script if prompted so it can attach automatically.
3. Select cheats directly. Disable them before closing Cheat Engine or changing game sessions.

The table waits for one Watch_Dogs.exe and an initialized 64-bit Disrupt_b64.dll. If you click a cheat too early, retry after the game loads. A failed scan is logged to the Cheat Engine Lua output. No cheats are enabled automatically.

## Maintenance

See the [gameplay results and test procedures](docs/TEST-STATUS.md). Run these checks from the project root with Node.js.

```powershell
node tools/check-build.js
./tools/test-table.ps1
node tools/audit-trainer.js "WD-Trainer v1.04.CT" local/loaded-module.bin
```

The build check locates the running engine or accepts a game folder as its first argument. The executable hash is informational. The [reference profile](tools/compatibility.json) identifies the engine used in prior testing. The PowerShell test uses the installed Lua 5.3 DLL and simulated process data. The audit checks a previously captured module and cannot verify a newer game build.

With a loaded save, the CE bridge running and all entries disabled, run `node tools/ce-live-check.js` for syntax and `node tools/verify-live-sites.js` for read-only live resolution. In paused free roam, `node tools/ce-toggle-test.js` writes and restores patches. Its default list excludes cash, skill points, level and XP. Run the read-only check again once all entries are off.

The table reads field displacements and relative references from matched instructions. It checks uniqueness across executable sections and reports failures by record. A compiler change can still affect the code or its meaning. Recheck gameplay after updates.

The `tools` folder contains the checks and gameplay helpers. The local-only folders `save-backup` and `local` hold private saves, test archives, logs and the original table. Avoid running the old conversion scripts in `local/legacy` against the current trainer.
