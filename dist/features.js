let extraState=null,physicalKey='';
const validIds=ids=>ids.every(id=>$(id).checkValidity());
const val=id=>Number($(id).value);
const set=(id,value)=>{$(id).textContent=value};
function chargeMath(ah,p,full,amps,start,end,taper,cellLimit,bmsLimit){
 const delta=ah*(end-start)/100, ideal=delta/amps;
 return {delta,ideal,time:ideal*taper,watts:full*amps,perCell:amps/p,limit:cellLimit>0&&bmsLimit>0?Math.min(cellLimit*p,bmsLimit):null};
}
function costMath(cells,unit,bms,charger,hardware,other){const subtotal=cells*unit,pack=subtotal+bms+hardware+other;return {subtotal,pack,total:pack+charger}}
function dimensions(s,p,d,length,gap){return {l:s*d+(s-1)*gap,w:p*d+(p-1)*gap,h:length}}
const money=(n,currency)=>new Intl.NumberFormat('en-IN',{style:'currency',currency,maximumFractionDigits:2}).format(n);
function drawPhysical(s,p,d,gap,dim){
 const canvas=$('physicalCanvas'), summary=s*p>600||s>60||p>60, cols=summary?Math.min(10,s):s, rows=summary?Math.min(7,p):p;
 const pitch=44, diameter=Math.max(8,pitch*d/(d+gap)), w=Math.max(260,cols*pitch+80),h=rows*pitch+106, scale=Math.min(2,16000/Math.max(w,h),Math.sqrt(8000000/(w*h)));
 canvas.width=Math.round(w*scale);canvas.height=Math.round(h*scale);canvas.style.width=w+'px';canvas.style.height=h+'px';const c=canvas.getContext('2d');c.scale(scale,scale);c.fillStyle='#0e171e';c.fillRect(0,0,w,h);c.textAlign='center';c.font='600 12px system-ui';
 const palette=['#a8ef70','#77b9f9','#eac16e','#b6a3f5','#f2a4ad'];const x0=(w-cols*pitch)/2, y0=44;
 c.fillStyle='#b8c8d2';c.fillText(s+'S'+p+'P · '+(summary?'representative grid':'top view'),w/2,20);
 for(let i=0;i<cols;i++){let x=x0+i*pitch+pitch/2,color=palette[i%palette.length];c.fillStyle=color;c.fillText('G'+(i+1),x,37);
 for(let j=0;j<rows;j++){let y=y0+j*pitch+pitch/2;c.beginPath();c.arc(x,y,diameter/2,0,Math.PI*2);c.fillStyle='#25343d';c.fill();c.strokeStyle=color;c.lineWidth=2;c.stroke();c.beginPath();c.arc(x,y,diameter/4,0,Math.PI*2);c.fillStyle='#42535e';c.fill();if(diameter>=28){c.fillStyle='#eaf2f6';c.font='10px system-ui';c.fillText(String(j+1),x,y+3);c.font='600 12px system-ui';}}}
 c.fillStyle='#a8ef70';c.fillText(fmt(dim.l)+' × '+fmt(dim.w)+' mm',w/2,h-34);c.fillStyle='#9bafbd';c.font='11px system-ui';c.fillText(summary?'Sample cells shown; full dimensions calculated':'Each column is a series group',w/2,h-14);
 canvas.setAttribute('aria-label',s+' columns, '+p+' rows, '+(s*p)+' cylindrical cells; '+(summary?'representative grid':'full layout'));
}
function updateExtras(){
 if(!current||!$('error').hidden){$('pdfReport').disabled=true;return}
 const {s,p,used,full,ah,chem}=current;
 const chargeIds=['chargeAmps','cellLimit','bmsLimit','startSoc','endSoc','taper'], layoutIds=['cellDiameter','cellLength','cellGap'], costIds=['cellPrice','bmsPrice','chargerPrice','hardwarePrice','otherPrice'];
 let ch=null,dim=null,cost=null, chargeValid=validIds(chargeIds)&&val('endSoc')>val('startSoc'),layoutValid=validIds(layoutIds),costValid=validIds(costIds);
 set('chargeV',fmt(full)+' V');
 if(chargeValid){
 ch=chargeMath(ah,p,full,val('chargeAmps'),val('startSoc'),val('endSoc'),val('taper'),val('cellLimit'),val('bmsLimit'));
 set('chargeW',fmt(ch.watts)+' W');set('chargeLimit',ch.limit===null?'Enter limits':fmt(ch.limit)+' A');set('chargeTime',duration(ch.time));
 set('chargeFormula',fmt(ch.delta)+' Ah ÷ '+fmt(val('chargeAmps'))+' A × '+fmt(val('taper'))+' = '+duration(ch.time));
 set('chargeIdeal','Ideal time: '+duration(ch.ideal)+' · Estimated charge current per cell: '+fmt(ch.perCell)+' A');
 const cellExceeded=val('cellLimit')>0&&ch.perCell>val('cellLimit')+1e-9,bmsExceeded=val('bmsLimit')>0&&val('chargeAmps')>val('bmsLimit')+1e-9;
 set('chargeWarning',cellExceeded||bmsExceeded?'Selected current exceeds an entered charge-current limit. Do not use this charger current. The time is mathematical only.':ch.limit===null?'Current compatibility not verified. Enter both the cell manufacturer’s maximum charge current and the BMS charge limit.': 'Selected current is within the two entered limits. This is not a safety certification; verify the complete pack and charger specifications.');
 if(chem==='custom')$('chargeWarning').textContent+=' Verify the exact charge profile for your custom chemistry.';
 }else {['chargeW','chargeLimit','chargeTime','chargeFormula','chargeIdeal'].forEach(id=>set(id,'—'));set('chargeWarning','Enter valid charge values. Target charge must be greater than starting charge.')}
 if(layoutValid){dim=dimensions(s,p,val('cellDiameter'),val('cellLength'),val('cellGap'));set('physicalCount',used.toLocaleString('en-US'));set('physicalGrid',s+' × '+p);set('physicalDimensions',fmt(dim.l)+' × '+fmt(dim.w)+' × '+fmt(dim.h)+' mm');const key=[s,p,val('cellDiameter'),val('cellGap'),val('cellLength')].join(':');if(key!==physicalKey){drawPhysical(s,p,val('cellDiameter'),val('cellGap'),dim);physicalKey=key};$('physicalCanvas').hidden=false;set('physicalNote',(used>600||s>60||p>60?'Representative grid for a large pack. ':'Each column is a series group. ')+'This is a conceptual arrangement, not polarity or assembly guidance. Dimensions exclude enclosure, holders, insulation, BMS and busbars.')}else{$('physicalCanvas').hidden=true;['physicalCount','physicalGrid','physicalDimensions'].forEach(id=>set(id,'—'));set('physicalNote','Enter valid cell dimensions to display the layout.')}
 $('saveLayout').disabled=!layoutValid;
 if(costValid){cost=costMath(used,val('cellPrice'),val('bmsPrice'),val('chargerPrice'),val('hardwarePrice'),val('otherPrice'));let currency=$('currency').value;set('cellsCost',money(cost.subtotal,currency));set('packCost',money(cost.pack,currency));set('totalCost',money(cost.total,currency));set('costNote',cost.total===0?'Enter supplier prices to calculate a project estimate.':'Cost estimate uses your entered prices; currency selection changes the label, not the exchange rate.')}else{['cellsCost','packCost','totalCost'].forEach(id=>set(id,'—'));set('costNote','Enter valid non-negative prices.')}
 extraState={ch,dim,cost};$('pdfReport').disabled=!(chargeValid&&layoutValid&&costValid);
}
const extraIds=['chargeAmps','cellLimit','bmsLimit','startSoc','endSoc','taper','cellDiameter','cellLength','cellGap','cellPrice','bmsPrice','chargerPrice','hardwarePrice','otherPrice','currency'];
extraIds.forEach(id=>$(id).addEventListener('input',()=>{if(id==='cellDiameter'||id==='cellLength')$('cellSize').value='custom';updateExtras()}));
$('cellSize').addEventListener('change',()=>{const sizes={18650:[18,65],21700:[21,70],26650:[26,65]};const pair=sizes[$('cellSize').value];if(pair){$('cellDiameter').value=pair[0];$('cellLength').value=pair[1]}updateExtras()});
$('saveLayout').addEventListener('click',()=>{const a=document.createElement('a');a.href=$('physicalCanvas').toDataURL('image/png');a.download='cellforge-'+current.s+'S'+current.p+'P-layout.png';a.click()});
/* Compact, dependency-free PDF writer. Text is selectable; diagrams are embedded JPEG images. */
function makePDF(pages){
 const enc=new TextEncoder(),chunks=[],offsets=[0],objects=[null],add=x=>{objects.push(x);return objects.length-1},str=x=>enc.encode(x);
 const cat=add(''),tree=add(''),font=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'),bold=add('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>');
 const escapePDF=x=>String(x).replace(/[^\x20-\x7E]/g,c=>({'×':'x','−':'-','–':'-','—':'-','₹':'INR ','€':'EUR ','£':'GBP ','₄':'4','·':' | '}[c]||' ')).replace(/[\\()]/g,'\\$&');
 const textAt=(x,y,t,size=11,strong=false)=>'BT /'+(strong?'F2':'F1')+' '+size+' Tf 1 0 0 1 '+x+' '+y+' Tm ('+escapePDF(t)+') Tj ET\n';
 const stream=(data,dict='')=>[str('<< /Length '+data.length+' '+dict+' >>\nstream\n'),data,str('\nendstream')];
 let pageIds=[];
 for(let i=0;i<pages.length;i++){
  let page=pages[i],body='0.08 0.13 0.16 rg\n'+textAt(40,800,'CellForge',23,true)+textAt(40,778,page.title,13,true)+'0.70 0.77 0.73 RG 40 766 m 555 766 l S\n';
  let images=[],y=740;
  for(const item of page.items){
   if(item.img){const canvas=item.img,jpeg=canvas.toDataURL('image/jpeg',.91).split(',')[1],bytes=Uint8Array.from(atob(jpeg),c=>c.charCodeAt(0)),id=add(stream(bytes,'/Type /XObject /Subtype /Image /Width '+canvas.width+' /Height '+canvas.height+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode'));
    let name='Im'+images.length;images.push('/'+name+' '+id+' 0 R');const maxW=515,maxH=item.maxH||550,f=Math.min(maxW/canvas.width,maxH/canvas.height),w=canvas.width*f,h=canvas.height*f;body+='q '+w.toFixed(2)+' 0 0 '+h.toFixed(2)+' '+(40+(maxW-w)/2).toFixed(2)+' '+(y-h).toFixed(2)+' cm /'+name+' Do Q\n';y-=h+18;
   }else{const t=typeof item==='string'?item:item.text,size=item.size||11;body+=textAt(40,y,t,size,!!item.bold);y-=item.gap||16;}
  }
  body+=textAt(40,27,'Educational estimate | '+(i+1)+' / '+pages.length,9);
  const contents=add(stream(str(body))),resources='<< /Font << /F1 '+font+' 0 R /F2 '+bold+' 0 R >> /XObject << '+images.join(' ')+' >> >>';
  pageIds.push(add('<< /Type /Page /Parent '+tree+' 0 R /MediaBox [0 0 595 842] /Resources '+resources+' /Contents '+contents+' 0 R >>'));
 }
 objects[cat]='<< /Type /Catalog /Pages '+tree+' 0 R >>';objects[tree]='<< /Type /Pages /Count '+pageIds.length+' /Kids ['+pageIds.map(x=>x+' 0 R').join(' ')+'] >>';
 let len=0;const push=b=>{const u=typeof b==='string'?str(b):b;chunks.push(u);len+=u.length};push('%PDF-1.4\n%CellForge\n');
 for(let i=1;i<objects.length;i++){offsets[i]=len;push(i+' 0 obj\n');const obj=objects[i];if(Array.isArray(obj))obj.forEach(push);else push(obj);push('\nendobj\n')}
 const xref=len;push('xref\n0 '+objects.length+'\n0000000000 65535 f \n');for(let i=1;i<objects.length;i++)push(String(offsets[i]).padStart(10,'0')+' 00000 n \n');
 push('trailer\n<< /Size '+objects.length+' /Root '+cat+' 0 R >>\nstartxref\n'+xref+'\n%%EOF\n');return new Blob(chunks,{type:'application/pdf'});
}
function buildReport(){
 const {s,p,used,v,full,ah,cap,target,chem,nom,load,factor}=current,{ch,dim,cost}=extraState;
 const heading=text=>({text,bold:true,size:13,gap:19}),currency=$('currency').value,price=n=>currency+' '+fmt(n), run=backup(v,ah,load,factor);
 const packLabel=s+'S'+p+'P',chStatus=ch.limit===null?'Limits missing - current not verified':(val('chargeAmps')>ch.limit+1e-9?'EXCEEDS entered current limit - do not use':'Within entered cell/BMS limits only');
 const p1={title:'Battery pack calculation report',items:[
 heading('Pack configuration: '+packLabel), 'Target: '+fmt(target)+' V nominal | Actual: '+fmt(v)+' V | Full charge: '+fmt(full)+' V',
 'Cell: '+(chem==='li'?'Li-ion':chem==='lfp'?'LiFePO4':'Custom')+' | '+fmt(nom)+' V | '+fmt(cap)+' mAh | Total cells: '+used.toLocaleString('en-US'),
 'Pack capacity: '+fmt(ah)+' Ah | Stored energy: '+fmt(v*ah)+' Wh | BMS: '+s+'S',
 heading('Battery backup'), 'Load: '+fmt(load)+' W | Usable energy: '+fmt(factor)+'% | '+fmt(run.usable)+' Wh',
 'Estimated: '+duration(run.actual)+' | Ideal: '+duration(run.ideal),
 heading('Charger and charging time'), 'Charger end voltage: '+fmt(full)+' V | Selected current: '+fmt(val('chargeAmps'))+' A | Output rating: '+fmt(ch.watts)+' W',
 'Cell charge limit: '+($('cellLimit').value||'Not specified')+' A | BMS charge limit: '+($('bmsLimit').value||'Not specified')+' A',
 'Calculated current limit: '+(ch.limit===null?'Not verified':fmt(ch.limit)+' A')+' | Cell current: '+fmt(ch.perCell)+' A',
 chStatus, 'Charge interval: '+fmt(val('startSoc'))+'% to '+fmt(val('endSoc'))+'% | Time multiplier: '+fmt(val('taper')),
 'Estimated: '+duration(ch.time)+' | Ideal: '+duration(ch.ideal),
 heading('Physical layout'), 'Grid: '+s+' columns x '+p+' rows | Cell diameter: '+fmt(val('cellDiameter'))+' mm | Length: '+fmt(val('cellLength'))+' mm',
 'Spacing: '+fmt(val('cellGap'))+' mm | Bare-cell envelope: '+fmt(dim.l)+' x '+fmt(dim.w)+' x '+fmt(dim.h)+' mm',
 heading('Cost estimate ('+currency+')'), 'Cell unit price: '+price(val('cellPrice'))+' | Cells subtotal: '+price(cost.subtotal),
 'BMS: '+price(val('bmsPrice'))+' | Charger: '+price(val('chargerPrice'))+' | Hardware: '+price(val('hardwarePrice')),
 'Other: '+price(val('otherPrice'))+' | Pack excluding charger: '+price(cost.pack),
 {text:'Total project cost: '+price(cost.total),size:14,bold:true,gap:22},
 heading('Important assumptions'), 'Runtime and charge time are estimates, not guaranteed performance.',
 'Check cell datasheets, BMS and charger specifications; consult a qualified technician.',
 'Physical dimensions exclude enclosure, insulation, busbars, BMS and holders.',
 'Costs are user-entered estimates. Diagrams are conceptual, not assembly instructions.'
 ]};
 const p2={title:'Connection diagram',items:[heading(packLabel+' | '+used.toLocaleString('en-US')+' cells'), 'Series: '+s+' groups | Parallel: '+p+' cells in each group',{img:$('diagram'),maxH:570},'Conceptual schematic. Not a BMS-specific wiring diagram.','Large diagrams are scaled to fit; use Save PNG for full-resolution detail.']};
 const p3={title:'Physical cell layout',items:[heading(packLabel+' | '+fmt(dim.l)+' x '+fmt(dim.w)+' x '+fmt(dim.h)+' mm'), 'Rectangular arrangement | Cylindrical cell top view',{img:$('physicalCanvas'),maxH:570},'Each column represents a series group. Large packs may show representative cells.','Bare-cell envelope only. Allow for insulation, holders, enclosure and electronics.']};
 return makePDF([p1,p2,p3]);
}
$('pdfReport').addEventListener('click',()=>{if(!extraState||$('pdfReport').disabled)return;const blob=buildReport(),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download='CellForge-'+current.s+'S'+current.p+'P-report.pdf';a.click();setTimeout(()=>URL.revokeObjectURL(url),30000)});
calculate();
