import*as fs from'node:fs';
const M=Math;
const E='#DIV/0!|#VALUE!|#REF!|#NAME?|#N/A|#NUM!|#CIRC!'.split('|').map(e=>({e}));
const ty=v=>v===null?0:{number:1,string:2,boolean:3}[typeof v]||4;
const iE=v=>ty(v)==4;
const fin=x=>Number.isFinite(x)?x:(()=>{throw E[5]})();
const toNum=v=>{const t=ty(v);if(t<2)return t?v:0;if(t==4)throw v;if(t==3)return v?1:0;const m=/^\s*([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)\s*$/i.exec(v);if(!m)throw E[1];return m[2]=='%'?+m[1]/100:+m[1];};
const toText=v=>{const t=ty(v);if(t==4)throw v;return t==2?v:t==0?'':t==3?(v?'TRUE':'FALSE'):+v.toPrecision(15)+'';};
const toBool=v=>{const t=ty(v);if(t==3)return v;if(t==4)throw v;if(t<2)return t?v!==0:false;const u=v.toUpperCase();if(u!='TRUE'&&u!='FALSE')throw E[1];return u=='TRUE';};
const order=(a,b)=>{if(a===null)a=ty(b)==1?0:ty(b)==2?'':false;if(b===null)b=ty(a)==1?0:ty(a)==2?'':false;const ra=ty(a),rb=ty(b);if(ra!=rb)return ra<rb?-1:1;if(ra==2){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;};
const ck=(a,lo,hi)=>{if(a.length<lo||a.length>hi)throw E[1];};
const TR=/\s*(?:(\d+\.?\d*)|("(?:[^"]|"")*")|(\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?)(?![A-Za-z0-9_.(])|([A-Za-z_][A-Za-z0-9_.]*)|(<>|<=|>=|[-+*/^&=<>%(),]))/g;
const PR={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5};
function parse(src){
const ts=[...src.matchAll(TR)].map(m=>m[1]!==undefined?['n',+m[1]]:m[2]!==undefined?['s',m[2].slice(1,-1).split('""').join('"')]:m[3]!==undefined?['r',m[3].split('$').join('').split(':').map(s=>[s.charCodeAt(0)-64,+s.slice(1)])]:m[4]!==undefined?['w',m[4].toUpperCase()]:['o',m[5]]);
let i=0;
const isOp=v=>ts[i]?.[0]=='o'&&ts[i][1]==v;
function expr(min){
let a;
if(isOp('-')||isOp('+'))a=['u',ts[i++][1],expr(9)];
else{a=prim();while(isOp('%')){i++;a=['p',a];}}
while(PR[ts[i]?.[1]]>=min)a=['b',ts[i][1],a,expr(PR[ts[i++][1]]+1)];
return a;
}
function prim(){
const t=ts[i++];
if('ns'.includes(t[0]))return['l',t[1]];
if(t[0]=='r'){const a=t[1][0],b=t[1][1];return b?['g',M.min(a[0],b[0]),M.min(a[1],b[1]),M.max(a[0],b[0]),M.max(a[1],b[1])]:['c',a[0],a[1],a[0],a[1]];}
if(t[0]=='w'){
if(isOp('(')){i++;const args=[];if(!isOp(')'))do{args.push(expr(1));}while(isOp(',')&&i++);i++;return['f',t[1],args];}
const b=t[1]=='TRUE';
return b||t[1]=='FALSE'?['l',b]:['x',t[1]];
}
const e=expr(1);i++;return e;
}
return expr(1);
}
const constantOf=s=>s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
function sheet(text){
const at=[];
for(const line of text.split('\n'))if(line){
const[ref,content]=line.split('\t');
const ast=content[0]=='='&&parse(content.slice(1));
const cell={ref,c:ref.charCodeAt(0)-64,r:+ref.slice(1),ast,value:ast?undefined:constantOf(content)};
at[cell.r*32+cell.c]=cell;
}
const cv=(c,r)=>{
const x=at[r*32+c];
if(!x)return null;
if(!x.ast)return x.value;
if(x.value!==undefined)return x.value;
if(x.busy)throw{c:x};
x.busy=1;
try{x.value=ev(x.ast)??0;}catch(e){if(e.c){x.value=E[6];if(e.c!==x)throw e;}else x.value=e;}
return x.value;
};
const rc=n=>'gc'.includes(n[0])?n.slice(1):null;
function*cs(q){for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)yield cv(c,r);}
const ns=a=>{const out=[];for(const x of a){const q=rc(x);if(q)for(const v of[...cs(q)]){if(iE(v))throw v;if(ty(v)==1)out.push(v);}else out.push(toNum(ev(x)));}return out;};
const lk=(v,list,t)=>{let f=-1,k=0;const tv=ty(v);for(const x of list){if(ty(x)==tv){const o=order(x,v);if(!t){if(!o)return k;}else if(t==1?o<=0:o>=0)f=k;else break;}k++;}return f;};
const ia=x=>M.trunc(toNum(ev(x)));
const lv=(a,i)=>{const v=ev(a[i]);if(iE(v))throw v;if(v===null)throw E[4];return v;};
const side=(a,l)=>{ck(a,1,2);const t=toText(ev(a[0])),n=a.length==2?ia(a[1]):1;if(n<0)throw E[1];return l?t.slice(0,n):t.slice(-n||t.length);};
const part=(a,k)=>{ck(a,1,1);const n=M.floor(toNum(ev(a[0])));if(n<61||n>2958465)throw E[5];return+new Date((n-25569)*864e5).toISOString().slice([0,5,8][k],[4,7,10][k]);};
const F={
SUM:a=>fin(ns(a).reduce((s,x)=>s+x,0)),
AVERAGE:a=>{const xs=ns(a);if(!xs.length)throw E[0];return fin(xs.reduce((s,x)=>s+x,0)/xs.length);},
MIN:a=>ns(a).reduce((s,x)=>s===null||x<s?x:s,null)??0,
MAX:a=>ns(a).reduce((s,x)=>s===null||x>s?x:s,null)??0,
COUNT:a=>{let n=0;for(const x of a){const q=rc(x);if(q){for(const v of cs(q))if(ty(v)==1)n++;}else{const v=evs(x),t=ty(v);if(t%2)n++;else if(t==2)try{toNum(v);n++;}catch{}}}return n;},
IF:a=>{ck(a,2,3);return toBool(ev(a[0]))?ev(a[1]):a.length==3?ev(a[2]):false;},
VLOOKUP:a=>{ck(a,3,4);const v=lv(a,0),q=rc(a[1]);if(!q)throw E[1];const col=ia(a[2]),ap=a.length==4?toBool(ev(a[3])):true;if(col<1)throw E[1];if(col>q[2]-q[0]+1)throw E[2];const k=lk(v,cs([q[0],q[1],q[0],q[3]]),ap?1:0);if(k<0)throw E[4];return cv(q[0]+col-1,q[1]+k);},
INDEX:a=>{ck(a,2,3);const q=rc(a[0]);if(!q)throw E[1];let row=ia(a[1]),col=1;if(a.length==3)col=ia(a[2]);else if(q[1]==q[3]&&q[2]>q[0]){col=row;row=1;}if(row<1||col<1)throw E[1];if(row>q[3]-q[1]+1||col>q[2]-q[0]+1)throw E[2];return cv(q[0]+col-1,q[1]+row-1);},
MATCH:a=>{ck(a,2,3);const v=lv(a,0),q=rc(a[1]);if(!q)throw E[1];const t=a.length==3?M.sign(ia(a[2])):1;if(q[1]!=q[3]&&q[0]!=q[2])throw E[4];const k=lk(v,cs(q),t);if(k<0)throw E[4];return k+1;},
CONCAT:a=>{let s='';for(const x of a){const q=rc(x);for(const v of q?cs(q):[ev(x)])s+=toText(v);}return s;},
LEFT:a=>side(a,1),
RIGHT:a=>side(a,0),
LEN:a=>{ck(a,1,1);return toText(ev(a[0])).length;},
DATE:a=>{ck(a,3,3);const[y,m,d]=a.map(ia);if(y<1900||y>9999)throw E[5];const s=new Date(0).setUTCFullYear(y,m-1,d)/864e5+25569;if(!(s>=61&&s<=2958465))throw E[5];return s;},
YEAR:a=>part(a,0),
MONTH:a=>part(a,1),
DAY:a=>part(a,2),
};
const evs=n=>{try{return ev(n);}catch(e){if(e.c)throw e;return e;}};
const ev=n=>{
const k=n[0];
if(k=='l')return n[1];
if(k=='c')return cv(n[1],n[2]);
if('gx'.includes(k))throw E[k=='g'?1:3];
if(k=='u'){const v=ev(n[2]);return n[1]=='+'?v:-toNum(v)||0;}
if(k=='p')return toNum(ev(n[1]))/100;
if(k=='f'){const f=F[n[1]];if(typeof f!='function')throw E[3];return f(n[2]);}
const op=n[1],a=evs(n[2]),b=evs(n[3]);
if(op=='&')return toText(a)+toText(b);
if('=<>'.includes(op[0])){
if(iE(a))throw a;
if(iE(b))throw b;
const o=order(a,b);
return{'=':!o,'<>':!!o,'<':o<0,'>':o>0,'<=':o<=0,'>=':o>=0}[op];
}
const x=toNum(a),y=toNum(b);
if(op=='/'&&y===0)throw E[0];
if(op=='^'&&x===0){if(y===0)throw E[5];if(y<0)throw E[0];}
return fin({'+':x+y,'-':x-y,'*':x*y,'/':x/y,'^':M.pow(x,y)}[op]);
};
return at.filter(x=>x.ast).map(x=>{
const v=cv(x.c,x.r);
return[x.ref,iE(v)?v.e:ty(v)==3?(v?'TRUE':'FALSE'):ty(v)==2?JSON.stringify(v):v===null?'0':String(v)];
});
}
const{MAKEFUN_INPUT_DIR:I='/input',MAKEFUN_OUTPUT_DIR:O='/output'}=process.env;
for(const id of fs.readdirSync(I)){
const d=O+'/'+id;
fs.mkdirSync(d,{recursive:true});
fs.writeFileSync(d+'/values.txt',sheet(fs.readFileSync(I+'/'+id+'/workbook.txt','utf8')).map(r=>r[0]+'\t'+r[1]+'\n').join(''));
}
