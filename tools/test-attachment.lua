-- Simulate CE using the saved PE header, actual instruction bytes and independently scanned RVAs.
local pid,scans,opens=0,0,0
local procs={[42]='Unrelated.exe'}
local mods={{Name='Watch_Dogs.exe'}}
local engine={Name='DISRUPT_B64.DLL',Address=0,Size=0,Is64Bit=true}
local log,override,far,changed,assemblyError
local symbols,memory,records,caves={},{},{},{}
local base=0x7FF000000000
local function put(a,s)
  for i=1,#s do memory[a+i-1]=s:byte(i) end
end
local function unhex(s) return (s:gsub('..',function(c) return string.char(tonumber(c,16)) end)) end
local function at(a,n)
  local t={}
  for i=1,n do t[i]=memory[a+i-1] or 0 end
  return t
end
function getProcesslist() return procs end
function enumModules(id) assert(id==123) return mods end
function getAddressList() return {Count=0,getMemoryRecordByID=function(id)
  if not records[id] then records[id]={Description=id==0 and 'Health and Fast Kill support (automatic)' or 'test'..id} end
  return records[id]
end} end
function getOpenedProcessID() return pid end
function openProcess(id) assert(id==123) opens=opens+1 pid=id end
function getAddressSafe(name) if name=='Disrupt_b64.dll' then return engine.Address end return symbols[name] end
function getModuleSize(name) return engine.Size end
function getMainForm() return {} end
function createTimer() return {destroy=function() end} end
function print(line) log=line end
function readBytes(a,n) return at(a,n) end
function writeBytes(a,t)
  put(a,string.char(table.unpack(t)))
  caves[a]=string.char(table.unpack(t))
  return #t
end
function readInteger(a) return (string.unpack('<I4',string.char(table.unpack(at(a,4))))) end
function readQword(a) return (string.unpack('<I8',string.char(table.unpack(at(a,8))))) end
function writeInteger(a,n) put(a,string.pack('<I4',n)) return true end
local function noop() end
local nextBlock=base+0x10000000
function autoAssemble(s,self,info)
  if info then symbols[info.key]=nil return true end
  local key=s:match('alloc%((%w+[_%w]*),')
  if key then
    nextBlock=nextBlock+65536
    symbols[key]=far and base+0x90000000 or nextBlock
    return true,{key=key}
  end
  if assemblyError then return false,'test assertion' end
  local n=0
  for addr,expected in s:gmatch('assert%((%x+),([%x ]+)%)') do
    local v=unhex(expected:gsub(' ',''))
    assert(string.char(table.unpack(at(tonumber(addr,16),#v)))==v,'assertion mismatch')
    n=n+1
  end
  assert(n>0)
  for addr,value in s:gmatch('(%x+):\n db ([%x ]+)') do put(tonumber(addr,16),unhex(value:gsub(' ',''))) end
  return true
end
local ranges,lookup={},{}
function createMemScan()
  local m={destroy=noop,waitTillDone=noop}
  function m.firstScan(_,_,_,pattern,_,lo,last,protection)
    assert(ranges[lo]==last and protection=='+X','unscoped scan')
    local data=assert(lookup[pattern])
    scans=scans+1
    local a=data.a
    local count=0
    if a>=lo and a<=last then
      count=data.override or 1
      if changed==data then memory[a]=0 end
    end
    m.list={initialize=noop,destroy=noop,Count=count,Address={[0]=string.format('%X',a)}}
  end
  return m
end
function createFoundList(m) return m.list end
local answer=function(_,_,default) return default end
function inputQuery(...) return answer(...) end
-- TABLE_RUNTIME_HERE
local W=WD2014
local timer=W.waiter
local function tick() timer.OnTimer(timer) end
local function rejects(id,reason)
  log=nil
  assert(not pcall(W.change,id,true),'should reject '..id)
  assert(log and log:find('#'..id..' ',1,true) and log:find(reason,1,true),log or 'missing log')
end
tick()
rejects(5,'Waiting')
procs[123]='WATCH_DOGS.EXE'
tick()
mods[2]=engine
tick()
engine.Address=base
tick()
engine.Size=capture.size
procs[42]='Watch_Dogs.exe'
tick()
rejects(5,'Multiple')
assert(opens==0 and scans==0 and W.waiter)
procs[42]=nil
tick()
assert(opens==1 and pid==123 and not W.waiter)
put(base,unhex(capture.header))
for _,r in ipairs(capture.ranges) do ranges[base+r[1]]=base+r[1]+r[2]-1 end
for k,t in pairs(capture.sites) do
  t.a=base+t.rva
  t.s=unhex(t.data)
  put(t.a,t.s)
  lookup[W.sites[k].pattern]=t
end
local sites=capture.sites
local function rip(site,i) return site.a+i+4+string.unpack('<i4',site.s,i+1) end
local user,police=0x12345000,0x45678000
put(rip(sites.player,17),string.pack('<I8',user))
put(rip(sites.wanted,9),string.pack('<I8',police))
writeInteger(user+readInteger(sites.player.a+32),10)
put(police+readInteger(sites.setter.a+2),'\1')
local function clean()
  assert(not next(symbols),'leaked allocation')
  for k,t in pairs(sites) do assert(string.char(table.unpack(at(t.a,#t.s)))==t.s,'restore '..k) end
end
for id in pairs(W.requirements) do
  if id~=0 then
    local ok,why=W.audit(id)
    assert(ok,why)
    W.change(id,true)
    W.change(id,false)
    clean()
  end
end
W.change(1,true)
W.change(2,true)
W.change(1,false)
assert(symbols.wd2014_act1 and symbols.wd2014_fastkill)
W.change(2,false)
clean()
-- Move the player slot and change its RIP references, then move both fields.
local function replaceOperand(t,i,n)
  t.s=t.s:sub(1,i)..string.pack('<i4',n)..t.s:sub(i+5)
  put(t.a,t.s)
end
local newSlot=rip(sites.player,17)+128
put(newSlot,string.pack('<I8',user))
for k,i in pairs({player=17,skill=3,cash=3}) do
  local t=sites[k]
  replaceOperand(t,i,newSlot-t.a-i-4)
end
replaceOperand(sites.player,32,0x124)
replaceOperand(sites.player,38,0x134)
replaceOperand(sites.cash,19,0x134)
writeInteger(user+0x124,7)
writeInteger(user+0x134,200)
for _,id in ipairs({3,4,18,19}) do W.change(id,true) W.change(id,false) end
local levelAddr,xpAddr=user+0x124,user+0x134
assert(readInteger(levelAddr)==50 and readInteger(xpAddr)==200)
local function submit(id,value)
  answer=function() return value end
  W.change(id,true)
  W.change(id,false)
end
submit(19,' 105000 ')
assert(readInteger(levelAddr)==50 and readInteger(xpAddr)==105000)
writeInteger(levelAddr,7)
submit(18,'38')
submit(18,nil)
submit(19,false)
for _,bad in ipairs({'-1','0','1.5','1e6',''}) do
  answer=function() return bad end
  rejects(19,'Enter a whole number')
end
answer=function() return '51' end
rejects(18,'Maximum level')
answer=function() return '2147483648' end
rejects(19,'outside supported')
assert(readInteger(levelAddr)==38 and readInteger(xpAddr)==105000)
answer=function() writeInteger(xpAddr,105001) return '120000' end
rejects(19,'progression changed')
assert(readInteger(xpAddr)==105001)
clean()
-- Negative disp8 must be sign-extended in the generated disp32 store.
local t=sites.police
t.s=t.s:sub(1,2)..string.char(0xF8)..t.s:sub(4)
put(t.a,t.s)
W.change(10,true)
assert(caves[symbols.wd2014_police]:sub(3,6)==string.pack('<i4',-8))
W.change(10,false)
clean()
-- Simulate a field move, including code generation and exact restore.
local focus=sites.focus
local old=focus.s
focus.s=old:sub(1,26)..string.pack('<i4',0x234)..old:sub(31)
put(focus.a,focus.s)
W.change(5,true)
assert(caves[symbols.wd2014_focus]:sub(3,6)==string.pack('<i4',0x234))
local gate=focus.a+W.sites.focus.at
assert(memory[gate]==0xE9)
sites.ammo_second.override=0
rejects(8,'0 matches')
sites.ammo_second.override=2
rejects(8,'multiple matches')
sites.ammo_second.override=nil
changed=sites.battery
rejects(7,'opcode mismatch')
put(changed.a,changed.s)
changed=nil
far=true
rejects(6,'reachable cave')
far=false
assemblyError=true
rejects(7,'opcode mismatch')
assemblyError=false
assert(memory[gate]==0xE9)
W.change(5,false)
clean()
mods[2]=nil
rejects(5,'Waiting')
assert(opens==1)

