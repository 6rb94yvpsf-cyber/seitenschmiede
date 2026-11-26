const T=require('../lib/template.js');const fs=require('fs');
const fams=['tech','trust','craft','organic','calm','energy','editorial','friendly'];
const acc={tech:'#0068D9',trust:'#1E4E8C',craft:'#E8A300',organic:'#5B7F3A',calm:'#2E8C8A',energy:'#E5321B',editorial:'#B4462B',friendly:'#FF6B4A'};
for(const f of fams){
  const c=JSON.parse(JSON.stringify(T.sampleConfig));c.family=f;c.colors.accent=acc[f];
  c.hero.sub='Ihr Meisterbetrieb in {ort} – {firma} plant und installiert.';
  const o={fontMode:'url',fontBase:'file:///tmp/fonts/'};
  fs.writeFileSync(`test/f_${f}.html`,T.render(c,Object.assign({watermark:true},o)));
  fs.writeFileSync(`test/t_${f}.html`,T.render(c,Object.assign({teaser:true},o)));
}
// Platzhalter ohne Ort/Firma
const c2=JSON.parse(JSON.stringify(T.sampleConfig));c2.brand.name='';c2.legal.company='';c2.contact.company='';c2.contact.city='';
c2.hero.headline='Ihr Bäcker in {ort}.';c2.hero.sub='{firma} backt täglich frisch – aus {ort} für {ort}.';
const h=T.render(c2,{});console.log(h.match(/<h1[^>]*>.*?<\/h1>/)[0], h.match(/<p class="t-sub[^>]*>.*?<\/p>/)[0]);
const t=fs.readFileSync('test/t_craft.html','utf8');console.log('teaser has impressum?',/Impressum|cform|Datenschutz/.test(t),'size',t.length);
