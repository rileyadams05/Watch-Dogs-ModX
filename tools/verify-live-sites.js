const {spawnSync}=require('node:child_process');
const path=require('node:path');
const code=`
assert(WD2014 and WD2014.audit,'Open the updated table and allow its Lua script')
local l=getAddressList()
for i=0,l.Count-1 do assert(not l[i].Active,'Disable '..l[i].Description) end
local report={}
for id=1,19 do
  if WD2014.requirements[id] then
    local ok,msg=WD2014.audit(id)
    if ok then
      for section in msg:gmatch('=([^, ]+)') do
        if section~='.text' then ok=false end
      end
    end
    report[#report+1]=(ok and 'PASS ' or 'FAIL ')..msg
  end
end
return table.concat(report,'\\n')
`;
const result=spawnSync(process.execPath,[path.join(__dirname,'ce-bridge-client.js'),'evaluate_lua',JSON.stringify({code})],{encoding:'utf8',timeout:120000});
if(result.error)throw result.error;
const response=JSON.parse(result.stdout||'{}').result;
if(!response?.success)throw Error(response?.error||result.stderr||'No response from CE');
console.log(response.result);
if(response.result.split('\n').filter(line=>line.startsWith('PASS ')).length!==18)process.exitCode=1;
