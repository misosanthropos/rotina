// Gera rotina.ics a partir da lógica do app (v2/index.html).
// Uso: node tools/gerar-ics.js   (precisa do Playwright instalado)
const {chromium}=require('playwright');
const path=require('path'),fs=require('fs');
(async()=>{
  const b=await chromium.launch();const p=await b.newPage();
  await p.goto('file://'+path.resolve(__dirname,'../v2/index.html'));
  const ev=await p.evaluate(()=>{
    const R=window.__rotina,out=[];R.generic(true);
    let d=new Date(2026,11,7);const end=new Date(2027,5,30);
    while(d<=end){
      const bl=R.blocks(d),tr=R.day(d);
      bl.filter(x=>x.check).forEach(x=>{
        let title=x.name,desc=x.sub||'';
        if(x.id==='e1'||x.id==='e2')title=x.name+' · '+(x.sub||'').split(':')[0].replace(' (questões)','');
        if(x.kind==='train'){title='Treino · '+R.TY[tr.t][0];desc=[tr.x,...tr.n].join('\n')}
        out.push({k:R.K(d)+'-'+x.id,date:R.K(d),a:x.a,b:x.b,title,desc,kind:x.kind});
      });
      d=R.add(d,1);
    }
    return out;
  });
  await b.close();
  const pad=n=>String(n).padStart(2,'0'),t=(date,m)=>date.replace(/-/g,'')+'T'+pad(Math.floor(m/60))+pad(m%60)+'00';
  const escI=s=>String(s).replace(/\\/g,'\\\\').replace(/;/g,'\;').replace(/,/g,'\\,').replace(/\n/g,'\\n');
  const fold=l=>{const o=[];let s=l;while(Buffer.byteLength(s)>74){let i=74;while(Buffer.byteLength(s.slice(0,i))>74)i--;o.push(s.slice(0,i));s=' '+s.slice(i)}o.push(s);return o.join('\r\n')};
  const stamp=new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d+/,'');
  const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//rotina//pt-BR','CALSCALE:GREGORIAN','METHOD:PUBLISH','X-WR-CALNAME:Rotina','X-WR-TIMEZONE:America/Sao_Paulo','REFRESH-INTERVAL;VALUE=DURATION:PT12H','X-PUBLISHED-TTL:PT12H',
    'BEGIN:VTIMEZONE','TZID:America/Sao_Paulo','BEGIN:STANDARD','DTSTART:19700101T000000','TZOFFSETFROM:-0300','TZOFFSETTO:-0300','TZNAME:-03','END:STANDARD','END:VTIMEZONE'];
  for(const e of ev){L.push('BEGIN:VEVENT','UID:'+e.k+'@rotina','DTSTAMP:'+stamp,'DTSTART;TZID=America/Sao_Paulo:'+t(e.date,e.a),'DTEND;TZID=America/Sao_Paulo:'+t(e.date,Math.min(e.b,1439)),fold('SUMMARY:'+escI(e.title)),fold('DESCRIPTION:'+escI(e.desc)),'CATEGORIES:'+e.kind,'TRANSP:TRANSPARENT','END:VEVENT')}
  L.push('END:VCALENDAR');
  fs.writeFileSync(path.resolve(__dirname,'../rotina.ics'),L.join('\r\n')+'\r\n');
  console.log(ev.length+' eventos');
})();
