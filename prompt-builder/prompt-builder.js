const choices={"South Africa":["English (South Africa)","Afrikaans","isiZulu","isiXhosa","Sesotho","Setswana"],Portugal:["Portuguese (Portugal)"],Cameroon:["French","English"],Namibia:["English","Afrikaans","Oshiwambo","Otjiherero","Khoekhoegowab"],Botswana:["English","Setswana"],Qatar:["Arabic (Qatar)","English"],Other:["English","French","Portuguese (Portugal)"]};
const country=document.getElementById('country'), language=document.getElementById('language'), custom=document.getElementById('custom'), cl=document.getElementById('custom-label'),output=document.getElementById('output'),status=document.getElementById('status');
function setLanguages(){language.replaceChildren();for(const item of [...choices[country.value],"Other / specify"]){const option=document.createElement('option');option.value=item;option.textContent=item;language.append(option)}toggleCustom()}
function toggleCustom(){custom.hidden=language.value!=="Other / specify";cl.hidden=custom.hidden}
country.addEventListener('change',setLanguages);language.addEventListener('change',toggleCustom);setLanguages();
for (const id of ['country','language','custom','product','identity','brief']) {
  document.getElementById(id).addEventListener('input',()=>{
    if (output.value) { output.value=''; status.textContent='Your brief changed. Create the prompt again.'; }
  });
}

function brandPolicy(market){
  const styles=getComputedStyle(document.documentElement);
  const value=name=>{
    const hex=styles.getPropertyValue('--sk-'+name).trim().toUpperCase();
    if(!/^#[0-9A-F]{6}$/.test(hex)) throw new Error('Missing brand colour: '+name);
    return hex;
  };
  const group='Skunkworks Group monochrome first: carbon '+value('group-carbon')+', charcoal '+value('group-charcoal')+', white '+value('group-white')+', warm white '+value('group-warm-white')+' and warm gray '+value('group-warm-gray')+'. Use neutral heroes, navigation, footers, cards and primary actions. No Ink Navy, decorative blue, blue gradients or blue hero backgrounds. Blue is permitted only for functional links, focus, information or status; preserve accessible semantic status colours and never rely on colour alone.';
  const regional=market==='Qatar'
    ? 'Qatar profile: carbon '+value('qatar-carbon')+', white '+value('qatar-white')+', off-white '+value('qatar-off-white')+'; Qatar maroon '+value('qatar-maroon')+' only for restrained regional accents (target 7%, maximum 10% of representative layout; exclude photography and partner artwork). Use '+value('qatar-deep-maroon')+' on light and '+value('qatar-maroon-tint')+' on dark where approved contrast permits. For Arabic copy use RTL layout and correct reading order.'
    : 'Do not infer a regional palette from flags or geography. Use only a separately documented, approved regional accent where supplied; otherwise stay monochrome.';
  return group+' '+regional+' Preserve original photography, vendor marks and approved artwork. These brand constraints override conflicting creative-brief colour requests.';
}
document.getElementById('generate').addEventListener('click',()=>{const lang=custom.hidden?language.value:custom.value.trim();if(!lang){output.value='';status.textContent='Enter the audience language.';return}const product=document.getElementById('product').value.trim(),identity=document.getElementById('identity').value.trim(),brief=document.getElementById('brief').value.trim();let policy;try{policy=brandPolicy(country.value)}catch{output.value='';status.textContent='Brand palette unavailable. Reload and try again.';return}output.value=['Create a marketing image for the '+country.value+' market.','Write all customer-facing copy in '+lang+'. Use the appropriate regional variety and natural local phrasing.','Preserve product names and trademarks exactly as supplied. Do not invent product claims, prices or official logos.',product?'Product: '+product:'',identity?'Brand or division label: '+identity:'',brief?'Creative brief: '+brief:'',policy,'Use a restrained composition and Inter-style typography. Leave clear space for the exact approved Skunkworks master logo. Add the country, division or page label as separate editable text beneath the name, or use an approved lockup where available. Do not recreate or alter the master logo.','Return concise copy; request a human review of translation, spelling, product details and brand assets before publication.'].filter(Boolean).join('\n');status.textContent='Prompt created. Review it before use.'});
document.getElementById('copy').addEventListener('click',async()=>{if(!output.value){status.textContent='Create a prompt first.';return}try{await navigator.clipboard.writeText(output.value);status.textContent='Prompt copied.'}catch{output.focus();output.select();status.textContent='Select and copy the prompt.'}});
