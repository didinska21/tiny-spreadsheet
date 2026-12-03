import{readFileSync as r,readdirSync as d,mkdirSync as m,writeFileSync as w}from'node:fs';
const[D,V,R,H,A,U,C]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(Symbol),E=v=>typeof v=='symbol',F=v=>isFinite(v)?v:U;
const Q=v=>typeof v=='number',S=v=>typeof v=='string',J=v=>typeof v=='boolean';
const P=t=>t&&+'1112334456'['=<>&+-*/^%'.indexOf(t[0])];
const X=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function Y(s){
const q=s.match(/\d+(?:\.\d+)?|"(?:[^"]|"")*"|\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?(?![\w.(])|[A-Za-z_][\w.]*|<>|[<>]=|[-+*/^&=<>%(),]/g)||[];let i=0;
function e(p=1){
let t=q[i++],n;
if(t=='+'||t=='-')n=[t=='+'?'u':'n',e(7)];
else if(t=='('){n=e();i++}
else if(t[0]=='"')n=['v',t.slice(1,-1).replace(/""/g,'"')];
else if(/^\d/.test(t))n=['v',+t];
else if(q[i]!='('&&/^\$?[A-Z]\$?[1-9]\d{0,2}(:|$)/.test(t)){let a=t.replace(/\$/g,'').split(':'),[c,r]=X(a[0]),[d,b]=X(a[1]||a[0]);n=['r',[c<d?c:d,r<b?r:b,c>d?c:d,r>b?r:b],a.length==1]}
else{t=t.toUpperCase();if(q[i]=='('){i++;let a=[];if(q[i]!=')')for(;;){a.push(e());if(q[i]!=',')break;i++}i++;n=['f',t,a]}else n=['v',t=='TRUE'?true:t=='FALSE'?false:H]}
while(P(q[i])>=p){t=q[i++];n=t=='%'?['%',n]:[t,n,e(P(t)+1)]}return n;
}return e()
}
const N=v=>{
 if(E(v)||Q(v))return v;if(v===null)return 0;if(J(v))return +v;
 const m=v.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)$/i);return m?+m[1]/(m[2]?100:1):V;
}
const T=v=>E(v)||S(v)?v:v===null?'':J(v)?v?'TRUE':'FALSE':''+Number(v.toPrecision(15));
const B=v=>E(v)||J(v)?v:v===null?false:Q(v)?v!=0:/^true$/i.test(v)?true:/^false$/i.test(v)?false:V;
const K=v=>Q(v)?0:S(v)?1:2;
function G(a,b){
 if(a===null&&b===null)return 0;
 if(a===null)a=K(b)?K(b)>1?false:'':0;
 if(b===null)b=K(a)?K(a)>1?false:'':0;
 let x=K(a),y=K(b);if(x!=y)return x<y?-1:1;
 if(x==1){a=a.toLowerCase();b=b.toLowerCase()}return a<b?-1:a>b?1:0;
}
const W=v=>E(v)?v:Math.trunc(v),Z=n=>n[0]=='r'?n[1]:null,fl=Math.floor;
const M={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,LEFT:12,RIGHT:12,LEN:11,DATE:33,YEAR:11,MONTH:11,DAY:11,SUM:0,AVERAGE:0,MIN:0,MAX:0,COUNT:0,CONCAT:0};
const h=v=>E(v)?v.description:S(v)?JSON.stringify(v):J(v)?v?'TRUE':'FALSE':''+(v??0);
function b(t){
const m=new Map,f=[];let k=1n;
for(const l of t.split('\n'))if(l){
const t=l.indexOf('\t'),j=l.slice(0,t),s=l.slice(t+1),[c,r]=X(j),x={j,c,r};
if(s[0]=='='){x.a=Y(s.slice(1));x.b=k;k*=2n;x.d=0n;f.push(x)}
else x.v=s[0]=="'"?s.slice(1):s=='TRUE'?true:s=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
m.set(r*32+c,x)}
for(const x of f){const w=n=>{
if(n[0]=='r'){const[l,t,r,b]=n[1];for(const y of f)if(y.c>=l&&y.c<=r&&y.r>=t&&y.r<=b)x.d|=y.b}
else if(n[0]=='f')n[2].forEach(w);else if(n[0]!='v')n.slice(1).forEach(w);
}
w(x.a)}
for(const y of f)for(const x of f)if(x.d&y.b)x.d|=y.d;
for(const x of f)if(x.d&x.b)x.v=C;
function g(c,r){const x=m.get(r*32+c);if(!x)return null;if(!('v'in x))x.v=e(x.a)??0;return x.v}
const L=q=>{let a=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)a.push(g(c,r));return a}
const z=n=>W(N(e(n)));
function o(v,a,t){let k=-1;for(let i=0;i<a.length;i++){let x=a[i];if(x===null||E(x)||K(x)!=K(v))continue;let o=G(x,v);if(t==0){if(o==0)return i}else if(t==1?o<=0:o>=0)k=i;else break}return k}
function u(f,a){
if(M[f]==0){
let x=[],s='',c=0;
for(const n of a){let q=Z(n);for(let v of q?L(q):[e(n)]){
if(f=='COUNT'){if(q?Q(v):Q(v)||J(v)||S(v)&&!E(N(v)))c++;continue}
if(f=='CONCAT'){v=T(v);if(E(v))return v;s+=v;continue}
if(!q)v=N(v);if(E(v))return v;if(Q(v))x.push(v)
}}
if(f=='COUNT')return c;if(f=='CONCAT')return s;
if(f=='SUM'||f=='AVERAGE'){let s=0;for(const v of x)s+=v;return f=='SUM'?F(s):x.length?F(s/x.length):D}
let m=x.length?x[0]:0;for(const v of x)if(f=='MIN'?v<m:v>m)m=v;return m;
}
let l=M[f];if(!l)return H;if(a.length<fl(l/10)||a.length>l%10)return V;
if(f=='IF'){let c=B(e(a[0]));return E(c)?c:c?e(a[1]):a.length==3?e(a[2]):false}
if(f=='INDEX'){
const q=Z(a[0]);if(!q)return V;let r=z(a[1]);if(E(r))return r;let c=a.length==3?z(a[2]):1;if(E(c))return c;
if(a.length==2&&q[1]==q[3]&&q[2]>q[0]){c=r;r=1}
return r<1||c<1?V:r>q[3]-q[1]+1||c>q[2]-q[0]+1?R:g(q[0]+c-1,q[1]+r-1)}
if(f=='VLOOKUP'||f=='MATCH'){
let v=e(a[0]);if(E(v))return v;if(v===null)return A;let q=Z(a[1]);if(!q)return V;
let t=1,c=1;if(f=='VLOOKUP'){c=z(a[2]);if(E(c))return c;t=a.length==4?B(e(a[3])):true;if(E(t))return t;t=t?1:0;if(c<1)return V;if(c>q[2]-q[0]+1)return R}
else{if(a.length==3){t=z(a[2]);if(E(t))return t;t=Math.sign(t)}if(q[0]!=q[2]&&q[1]!=q[3])return A}
let k=o(v,L(f=='MATCH'?q:[q[0],q[1],q[0],q[3]]),t);
return k<0?A:f=='MATCH'?k+1:g(q[0]+c-1,q[1]+k)}
if(f=='LEN'||f=='LEFT'||f=='RIGHT'){
let t=T(e(a[0]));if(E(t))return t;if(f=='LEN')return t.length;let n=a.length==2?z(a[1]):1;
return E(n)?n:n<0?V:f=='LEFT'?t.slice(0,n):n==0?'':t.slice(-n)}
if(f=='DATE'){
let p=[];for(const n of a){let v=z(n);if(E(v))return v;p.push(v);}let[y,m,d]=p;if(y<1900||y>9999)return U;
let t=y*12+m-1;y=fl(t/12);m=t-y*12+1;y-=m<=2?1:0;
let e=fl(y/400),v=y-e*400,h=fl((153*(m+(m>2?-3:9))+2)/5),g=v*365+fl(v/4)-fl(v/100)+h;
let n=e*146097+g+d-693900;return n<61||n>2958465?U:n}
let n=N(e(a[0]));if(E(n))return n;n=fl(n);if(n<61||n>2958465)return U;
const d=new Date((n-25569)*864e5);return f=='YEAR'?d.getUTCFullYear():f=='MONTH'?d.getUTCMonth()+1:d.getUTCDate()}
function e(n){
const[k,a,b]=n;if(k=='v')return a;if(k=='r')return b?g(a[0],a[1]):V;if(k=='f')return u(a,b);
if(k=='u')return e(a);if(k=='n'||k=='%'){let v=N(e(a));return E(v)?v:k=='%'?v/100:v==0?0:-v}
let x=e(a),y=e(b);
if(P(k)==1){if(E(x))return x;if(E(y))return y;let o=G(x,y);return k=='='?o==0:k=='<>'?o!=0:k=='<'?o<0:k=='>'?o>0:k=='<='?o<=0:o>=0}
x=k=='&'?T(x):N(x);if(E(x))return x;y=k=='&'?T(y):N(y);if(E(y))return y;
if(k=='&')return x+y;if(k=='+')return F(x+y);if(k=='-')return F(x-y);if(k=='*')return F(x*y);if(k=='/')return y==0?D:F(x/y);
return x==0&&y==0?U:x==0&&y<0?D:F(x**y)}
return f.map(x=>x.j+'\t'+h(g(x.c,x.r))+'\n').join('');
}
const p=process.env,I=p.MAKEFUN_INPUT_DIR??'/input',O=p.MAKEFUN_OUTPUT_DIR??'/output';
for(const i of d(I,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name)){
 m(O+'/'+i,{recursive:true});w(O+'/'+i+'/values.txt',b(r(I+'/'+i+'/workbook.txt','utf8')));
}
