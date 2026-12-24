param(
  [int]$ProcessId,
  [string]$OutputPath = (Join-Path $PSScriptRoot '../local/loaded-module.bin')
)

Add-Type @'
using System;
using System.Runtime.InteropServices;
public static class ModuleReader {
  [DllImport("kernel32.dll", SetLastError=true)] public static extern IntPtr OpenProcess(uint access, bool inherit, int processId);
  [DllImport("kernel32.dll", SetLastError=true)] public static extern bool ReadProcessMemory(IntPtr process, IntPtr address, byte[] buffer, int length, out IntPtr read);
  [DllImport("kernel32.dll")] public static extern bool CloseHandle(IntPtr handle);
}
'@

$game = Get-Process -Id $ProcessId -ErrorAction Stop
if ($game.ProcessName -ne 'Watch_Dogs') { throw 'Expected the running Watch_Dogs.exe process' }
$engines = @($game.Modules | Where-Object ModuleName -eq 'Disrupt_b64.dll')
if ($engines.Count -ne 1 -or $engines[0].BaseAddress -eq [IntPtr]::Zero -or $engines[0].ModuleMemorySize -le 0) {
  throw 'Wait for a single initialized Disrupt_b64.dll'
}
$module = $engines[0]
[void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName([IO.Path]::GetFullPath($OutputPath)))
$handle = [ModuleReader]::OpenProcess(0x410, $false, $ProcessId)
if ($handle -eq [IntPtr]::Zero) { throw "OpenProcess failed: $([Runtime.InteropServices.Marshal]::GetLastWin32Error())" }
$output = [IO.File]::Open($OutputPath, [IO.FileMode]::Create, [IO.FileAccess]::Write)
$buffer = [byte[]]::new(4096)
$failed = 0
try {
  $base = $module.BaseAddress.ToInt64()
  $size = $module.ModuleMemorySize
  for ($offset = 0; $offset -lt $size; $offset += $buffer.Length) {
    $count = [Math]::Min($buffer.Length, $size - $offset)
    [Array]::Clear($buffer)
    $read = [IntPtr]::Zero
    if (-not [ModuleReader]::ReadProcessMemory($handle, [IntPtr]($base + $offset), $buffer, $count, [ref]$read)) { $failed++ }
    $output.Write($buffer, 0, $count)
  }
} finally {
  $output.Dispose()
  [void][ModuleReader]::CloseHandle($handle)
}
"Base: 0x$($base.ToString('X')); size: $size; unreadable pages: $failed"
