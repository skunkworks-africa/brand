import assert from 'node:assert/strict';
import {readFile,stat} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import {pages} from '../content.mjs';
const root=fileURLToPath(new URL('..',import.meta.url));
const routes=['',...pages.map(p=>p.slug+'/')];
function checkHeaderLogo(html,path){
 const mark=html.match(/<span class="brand-mark">([\s\S]*?)<\/span>/)?.[1];
 assert(mark,path+' missing header mark');
 assert.equal(mark,'<img class="mark-light" src="/assets/logos/mark-black.svg" alt=""><img class="mark-dark" src="/assets/logos/mark-white.svg" alt="">',path+' must use the approved local transparent header marks');
}
checkHeaderLogo(await readFile(root+'404.html','utf8'),'404.html');
for(const path of routes){
 const html=(await readFile(root+path+'index.html','utf8')).replace(/<pre\b[^>]*>[\s\S]*?<\/pre>/g,'');
 checkHeaderLogo(html,path+'index.html');
 assert.equal((html.match(/<h1[ >]/g)||[]).length,1,path+' must have one h1');
 assert(html.includes('Skip to content'));assert(html.includes('lang="en-ZA"'));
 const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,'Duplicate IDs on '+path);
 for(const match of html.matchAll(/(?:href|src)="(\/[^"#]*)"/g)){
  const pathname=match[1].split('?')[0];
  const target=root+pathname.slice(1)+(pathname.endsWith('/')?'index.html':'');
  assert((await stat(target)).isFile(),'Missing local destination '+target);
 }
 for(const match of html.matchAll(/aria-(?:controls|labelledby|describedby)="([^"]+)"/g))for(const id of match[1].split(' '))assert(ids.includes(id),'Missing ARIA reference '+id);
}
const tokens=JSON.parse(await readFile(root+'tokens.json','utf8'));
function luminance(hex){const rgb=hex.slice(1).match(/../g).map(v=>parseInt(v,16)/255).map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);return rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;}
function contrast(a,b){const values=[luminance(a),luminance(b)].sort((a,b)=>b-a);return(values[0]+.05)/(values[1]+.05);}
for(const [name,t] of Object.entries(tokens.themes)){
 for(const [fg,bg,min] of [['text','bg',4.5],['muted','bg',4.5],['muted','surface',4.5],['on-action','action',4.5],['control-border','bg',3],['focus','bg',3],['danger','bg',4.5],['success','bg',4.5]])assert(contrast(t[fg],t[bg])>=min,`${name} contrast: ${fg}/${bg}`);
}
const groupPalette=tokens.palettes.group;
assert.deepEqual(tokens.palettes.academy,groupPalette,'Academy palette aliases must match the group palette');
for(const [foreground,background] of [
 ['white','ink-navy'],
 ['white','skunk-blue'],
 ['graphite','signal-orange'],
 ['graphite','off-white'],
 ['slate-text','off-white'],
 ['skunk-blue','off-white']
]){
 assert(contrast(groupPalette[foreground],groupPalette[background])>=4.5,`Group palette text contrast: ${foreground}/${background}`);
}
const search=JSON.parse(await readFile(root+'search-index.json','utf8'));assert.equal(search.length,pages.length);
const tokenSearchEntry=search.find(item=>item.url==='/tokens/');
assert(tokenSearchEntry,'Token reference missing from search index');
for(const token of ['--sk-danger','--sk-space-16','--sk-control-border','--sk-group-ink-navy','--sk-academy-ink-navy'])
 assert(tokenSearchEntry.text.includes(token),'Token not searchable: '+token);

const qatar=tokens.palettes.qatar;
assert(qatar,'Qatar regional palette missing');
assert.deepEqual(Object.keys(qatar),["carbon","white","off-white","graphite","muted","border","control-border","maroon","deep-maroon","maroon-tint","dark-border","dark-hover"],'Regional palette schema');
for(const [key,value] of Object.entries(qatar)) assert(/^#[0-9a-f]{6}$/i.test(value),'Invalid Qatar token '+key);
for(const [fg,bg,min] of [["graphite","white",4.5],["graphite","off-white",4.5],["muted","white",4.5],["muted","off-white",4.5],["white","carbon",4.5],["carbon","white",4.5],["maroon","white",4.5],["maroon","off-white",4.5],["white","deep-maroon",4.5],["maroon-tint","carbon",4.5],["carbon","maroon-tint",4.5],["maroon-tint","dark-hover",4.5],["control-border","white",3],["control-border","off-white",3],["dark-border","carbon",3]]) assert(contrast(qatar[fg],qatar[bg])>=min,`Qatar contrast: ${fg}/${bg}`);
const qatarColourHtml=await readFile(root+'colour/index.html','utf8');
const qatarTokenHtml=await readFile(root+'tokens/index.html','utf8');
assert(qatarColourHtml.includes('id="qatar-regional-theme"'));
assert(qatarTokenHtml.includes('id="qatar-tokens"'));
assert(search.find(item=>item.url==='/colour/').text.includes('Skunkworks Qatar'));
for(const key of Object.keys(qatar)) assert(tokenSearchEntry.text.includes('--sk-qatar-'+key),'Regional token not searchable: '+key);

const expectedNeutrals={"carbon":"#111111","charcoal":"#202020","white":"#FFFFFF","warm-white":"#F7F7F5","warm-gray":"#D4D4D2"};
for(const [k,v] of Object.entries(expectedNeutrals)) assert.equal(groupPalette[k],v,'Group neutral '+k);
const legacyPalette={"ink-navy":"#03033A","skunk-blue":"#1E6BD0","signal-orange":"#F24208","white":"#FFFFFF","off-white":"#F7F9FC","graphite":"#15171A","steel-gray":"#D8DEE8","slate-text":"#5A6472"};
for(const [k,v] of Object.entries(legacyPalette)) assert.equal(groupPalette[k],v,'Legacy compatibility '+k);
assert.deepEqual(qatar,{"carbon":"#111111","white":"#FFFFFF","off-white":"#F7F7F5","graphite":"#15171A","muted":"#595959","border":"#D4D4D4","control-border":"#767676","maroon":"#8A1538","deep-maroon":"#6F102D","maroon-tint":"#E8A6B7","dark-border":"#999999","dark-hover":"#303030"},'Qatar approved palette must not change as part of Group migration');
for(const [name,t] of Object.entries(tokens.themes)){
 for(const k of ['bg','surface','layer','text','muted','border','control-border','action','on-action','hover']){
  const hex=t[k].toLowerCase();assert(/^#[0-9a-f]{6}$/.test(hex),name+' invalid neutral '+k);
  const channels=hex.slice(1).match(/../g);assert(channels.every(c=>c===channels[0]),name+' non-neutral default '+k);
 }
 for(const bg of ['bg','surface','layer'])assert(contrast(t.link,t[bg])>=4.5,name+' functional link contrast '+bg);
}
for(const [fg,bg] of [['white','carbon'],['white','charcoal'],['carbon','white'],['carbon','warm-white']]) assert(contrast(groupPalette[fg],groupPalette[bg])>=4.5,'Monochrome pairing '+fg+'/'+bg);
const groupColour=qatarColourHtml.split('id="group-palette"')[1].split('</section>')[0];
const ratioBar=groupColour.match(/<div class="group-ratio-bar"[^>]*>([\s\S]*?)<\/div>/)[1];
const ratioTokens=[...ratioBar.matchAll(/var\(--sk-group-([\w-]+)\)/g)].map(m=>m[1]);
assert.deepEqual(ratioTokens,['warm-white','carbon'],'Default composition must be monochrome');
assert(!groupColour.includes('Dark hero backgrounds, navigation shells and product surfaces.'),'Legacy navy structural guidance');
for(const k of Object.keys(expectedNeutrals))assert(tokenSearchEntry.text.includes('--sk-group-'+k),'Neutral not searchable: '+k);
assert(tokenSearchEntry.text.includes('--sk-link'),'Link role not searchable');
assert.equal((await readFile(root+'CNAME','utf8')).trim(),'brand.skunkworks.africa');
console.log(`PASS: ${routes.length} pages, local links, unique IDs, ARIA references, search coverage and contrast for both themes and the group palette.`);
