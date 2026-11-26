const T=require('../lib/template.js');const fs=require('fs');
const S=JSON.parse(JSON.stringify(T.sampleConfig));
const fb='file:///tmp/ft/package/files/';
const w=(n,cfg,o)=>fs.writeFileSync('test/'+n+'.html',T.render(cfg,Object.assign({fontMode:'url',fontBase:fb},o||{})));
w('sample',S,{watermark:true});
w('sample_nowm',S);
const s3=JSON.parse(JSON.stringify(S));s3.services.items=s3.services.items.slice(0,3);s3.colors.accent='#F5C400';w('s3_yellow',s3);
const s6=JSON.parse(JSON.stringify(S));s6.services.items.push({title:'Notdienst',text:'Rund um die Uhr erreichbar, wenn es darauf ankommt.',benefit:'Schnelle Hilfe im Ernstfall.',icon:'phone'});s6.colors.accent='#1F3B2D';w('s6_darkacc',s6);
const s8=JSON.parse(JSON.stringify(s6));s8.services.items.push({title:'Online-Shop',text:'Ersatzteile bequem bestellen.',benefit:'',icon:'cart'},{title:'Logistik',text:'Lieferung bis zur Baustelle.',benefit:'Termingenau.',icon:'truck'});s8.colors.accent='#E50000';s8.brand.logo='';w('s8_red',s8);
const X='<script>alert(1)</script>',Y='"><img src=x onerror=alert(1)>';
const x={brand:{name:X+Y,logo:'javascript:alert(1)',logoHeight:'999'},colors:{accent:'red;}body{display:none',dark:'#000;x',light:Y},
 ribbon:{enabled:false,text:X},hero:{headline:X,sub:Y+'\n'+X,cta1:Y,cta2:X},about:{enabled:false,title:X},services:{enabled:false,items:[{title:X}]},
 highlight:{enabled:false},process:{enabled:false,steps:[X,Y]},team:{enabled:false,title:X},
 contact:{headline:X,company:Y,street:X,city:Y,phone:'+49 (0)123 '+X,email:'a@b.de"><script>alert(1)</script>'},
 legal:{company:X,representative:Y,register:X,vatId:Y,authority:X,extra:Y}};
w('xss',x,{watermark:true});
const x2=JSON.parse(JSON.stringify(x));x2.contact.email='x</script><script>alert(2)</script>@evil.de';x2.services={enabled:true,items:[{title:X,text:Y,benefit:X,icon:'"><svg onload=alert(1)>'}]};
x2.highlight={enabled:true,title:X,text:Y,bullets:[X,Y],cta:X};x2.process={enabled:true,steps:[X,Y,'</ol>']};x2.brand.logo='data:image/svg+xml;base64,PHN2ZyBvbmxvYWQ9YWxlcnQoMSk+';
w('xss2',x2,{watermark:false});
w('empty',{});
const fd={};[400,500,600,700].forEach(k=>fd[k]=fs.readFileSync('/tmp/ft/package/files/inter-latin-'+k+'-normal.woff2').toString('base64'));
w('embed',S,{fontMode:'embed',fontData:fd});
console.log(T.derivePalette({accent:'#F5C400'}).warnings, T.derivePalette({accent:'#1F3B2D'}).warnings, T.derivePalette({accent:'#E50000'}));
for(const f of fs.readdirSync('test').filter(f=>f.endsWith('.html'))) console.log(f, fs.statSync('test/'+f).size);
