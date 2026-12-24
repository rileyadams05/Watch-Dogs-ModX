const fs = require('node:fs');
const path = require('node:path');
function sections(b, mapped) {
  const u=i=>b.readUInt32LE(i), w=i=>b.readUInt16LE(i);
  const pe=u(60), opt=pe+24, start=opt+w(pe+20);
  if(w(0)!==0x5a4d || u(pe)!==0x4550 || w(pe+4)!==0x8664 || w(opt)!==0x20b ||
     w(pe+6)>96 || (mapped && b.length!==u(opt+56))) throw Error('Expected a complete AMD64 engine image');
  const result=[];
  for(let i=0;i<w(pe+6);i++){
    const s=start+i*40;
    if(!(u(s+36)&0x20000000))continue;
    const name=b.toString('ascii',s,s+8).split('\0')[0],rva=u(s+12);
    const offset=mapped?rva:u(s+20), size=mapped?u(s+8):Math.min(u(s+8),u(s+16));
    if(offset+size>b.length || rva+size>u(opt+56))throw Error('Invalid section '+name);
    if(size)result.push({name,rva,bytes:b.subarray(offset,offset+size)});
  }
  if(!result.length)throw Error('No executable sections');
  return result;
}

function search(ranges,pattern){
  if(!/^[A-F0-9]{2}(?: (?:[A-F0-9]{2}|\?\?))* [A-F0-9]{2}$/.test(pattern))throw Error('Invalid mask: '+pattern);
  const tokens=pattern.split(' '), mask=tokens.map(t=>parseInt(t,16));
  const anchor=pattern.split(/(?: \?\?)+ /).sort((a,b)=>b.length-a.length)[0];
  const fixed=Buffer.from(anchor.replaceAll(' ',''),'hex'), skip=pattern.indexOf(anchor)/3;
  const hits=[];
  for(const {name,rva,bytes} of ranges){
    for(let pos=bytes.indexOf(fixed);pos!==-1;pos=bytes.indexOf(fixed,pos+1)){
      const i=pos-skip;
      if(i>=0 && i+mask.length<=bytes.length && mask.every((v,j)=>Number.isNaN(v)||bytes[i+j]===v)){
        hits.push({name,rva:rva+i,raw:bytes.subarray(i,i+mask.length)});
      }
    }
  }
  return hits;
}

function audit(table,b,mapped=true){
  const ranges=sections(b,mapped);
  const sites=new Map();
  for(const [,key,pattern,at,width] of table.matchAll(/(\w+)=\{pattern='([^']+)',at=(\d+),width=(\d+)\}/g)){
    if(+at + +width>pattern.split(' ').length||sites.has(key))throw Error(key);
    sites.set(key,{pattern,at:+at,width:+width,hits:search(ranges,pattern)});
  }
  const req=new Map([...table.matchAll(/\[(\d+)\]='([\w ]+)'/g)].map(([,id,s])=>[+id,s.split(' ')]));
  const names=new Map([...table.matchAll(/<ID>(\d+)<\/ID>\s*<Description>"([^"]+)"/g)].map(([,id,n])=>[+id,n]));
  if(names.size!==19 || req.size!==names.size || sites.size!==21)throw Error('Review record list');
  const rows=[];
  for(const [id,name] of names){
    if(id===0)continue;
    const checks=req.get(id).map(key=>{
      const {hits}=sites.get(key);
      return {key,count:hits.length,section:hits[0]?.name};
    });
    rows.push({id,name,checks,ok:checks.every(c=>c.count===1 && c.section==='.text')});
  }
  return {sites,rows,ranges};
}
module.exports={audit,sections,search};
if(require.main===module){
  const file=process.argv[2]||path.join(__dirname,'..','WD-Trainer v1.04.CT');
  const dll=process.argv[3]||require('./game-files')().dll;
  const {sites,rows}=audit(fs.readFileSync(file,'utf8'),fs.readFileSync(dll),!dll.toLowerCase().endsWith('.dll'));
  for(const r of rows)console.log(r.ok?'PASS':'FAIL',r.id,r.name,r.checks.map(c=>c.key+'='+c.count+' '+(c.section||'')).join(', '));
  console.log(sites.size+' distinct patterns, '+rows.filter(r=>r.ok).length+'/'+rows.length+' cheats unique in .text');
  if(rows.some(r=>!r.ok))process.exitCode=1;
}
