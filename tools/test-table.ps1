param([string]$LuaDll = "$env:ProgramFiles\Cheat Engine\lua53-64.dll",
      [string]$Image = "$PSScriptRoot/../local/loaded-module.bin")
$ErrorActionPreference='Stop'
$lib=(Resolve-Path -LiteralPath $LuaDll).Path.Replace('"','""')
# Compile Lua with the installed interpreter. No game, CE process, or input events required.
Add-Type -TypeDefinition @"
using System;
using System.Runtime.InteropServices;
public static class TableLua {
    const string dll=@"$lib";
    [DllImport(dll)] static extern IntPtr luaL_newstate();
    [DllImport(dll)] static extern void luaL_openlibs(IntPtr l);
    [DllImport(dll)] static extern int luaL_loadstring(IntPtr l,string code);
    [DllImport(dll)] static extern int lua_pcallk(IntPtr l,int args,int results,int err,IntPtr ctx,IntPtr k);
    [DllImport(dll)] static extern IntPtr lua_tolstring(IntPtr l,int idx,IntPtr len);
    [DllImport(dll)] static extern void lua_close(IntPtr l);
    public static void Check(string code, bool execute) {
        IntPtr l=luaL_newstate();
        try {
            luaL_openlibs(l);
            if(luaL_loadstring(l,code)!=0 || (execute && lua_pcallk(l,0,0,0,IntPtr.Zero,IntPtr.Zero)!=0))
                throw new Exception(Marshal.PtrToStringAnsi(lua_tolstring(l,-1,IntPtr.Zero)));
        } finally { lua_close(l); }
    }
}
"@
[xml]$table=Get-Content -Raw -LiteralPath "$PSScriptRoot/../WD-Trainer v1.04.CT"
$records=$table.SelectNodes('//AssemblerScript')
if($records.Count -ne 19){throw 'Expected 18 cheats and one support record'}
$count=0
foreach($r in $records){
  $parts=[regex]::Matches($r.InnerText,'(?s)\{\$lua\}(.*?)\{\$asm\}')
  $id=$r.ParentNode.ID
  if($parts.Count -ne 2 -or !$parts[0].Value.Contains("WD2014.change($id,true)") -or !$parts[1].Value.Contains("WD2014.change($id,false)")){throw "Missing gate in $($r.ParentNode.Description)"}
  foreach($p in $parts){[TableLua]::Check($p.Groups[1].Value,$false);$count++}
}
$runtime=$table.CheatTable.LuaScript
$fixture=Get-Content -Raw -LiteralPath "$PSScriptRoot/test-attachment.lua"
$data=node "$PSScriptRoot/test-image.js" $Image
if($LASTEXITCODE){throw 'Image audit failed'}
[TableLua]::Check(($data -join "`n")+"`n"+$fixture.Replace('-- TABLE_RUNTIME_HERE',$runtime),$true)
"Passed $count Lua blocks, $($records.Count) activation gates, and simulated attachment tests"
