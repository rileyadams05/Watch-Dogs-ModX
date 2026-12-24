const fs = require('node:fs');
const path = require('node:path');
const {execFileSync} = require('node:child_process');

// The live check uses the actual module path, even when it differs from the executable directory.
function locate(input) {
  if (input) {
    let dir = path.resolve(input);
    if (fs.statSync(dir).isFile()) dir = path.dirname(dir);
    if (!fs.existsSync(path.join(dir,'Disrupt_b64.dll'))) dir = path.join(dir,'bin');
    return {exe:path.join(dir,'Watch_Dogs.exe'),dll:path.join(dir,'Disrupt_b64.dll')};
  }
  const query = `
    $ErrorActionPreference='Stop'
    [Console]::OutputEncoding=[Text.UTF8Encoding]::new($false)
    $games=@(Get-Process -Name Watch_Dogs -ErrorAction SilentlyContinue)
    if($games.Count -ne 1){throw 'Run exactly one Watch_Dogs.exe or pass a game folder.'}
    $game=$games[0]
    $engine=@($game.Modules | Where-Object ModuleName -eq 'Disrupt_b64.dll')
    if($engine.Count -ne 1 -or $engine[0].BaseAddress -eq [IntPtr]::Zero -or $engine[0].ModuleMemorySize -le 0){throw 'Wait until Disrupt_b64.dll loads.'}
    @{exe=$game.Path;dll=$engine[0].FileName}|ConvertTo-Json -Compress`;
  try {
    return JSON.parse(execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',query],{encoding:'utf8',stdio:'pipe'}));
  } catch (e) {
    throw Error(e.stderr?.toString().split(/\r?\n/)[0] || e.message);
  }
}
module.exports = locate;
