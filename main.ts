import{readFileSync,readdirSync,mkdirSync,writeFileSync}from'node:fs';
import{join}from'node:path';
const[D,V,R,H,A,U,C]='#DIV/0! #VALUE! #REF! #NAME? #N/A #NUM! #CIRC!'.split(' ').map(Symbol),E=v=>typeof v==='symbol',F=v=>Number.isFinite(v)?v:U;
const Q=v=>typeof v==='number',S=v=>typeof v==='string',J=v=>typeof v==='boolean';
const P={'=':1,'<>':1,'<':1,'>':1,'<=':1,'>=':1,'&':2,'+':3,'-':3,'*':4,'/':4,'^':5,'%':6};
const xy=s=>[s.charCodeAt(0)-64,+s.slice(1)];
function parse(s){
 const ts=s.match(/\d+(?:\.\d+)?|"(?:[^"]|"")*"|\$?[A-Z]\$?[1-9]\d{0,2}(?::\$?[A-Z]\$?[1-9]\d{0,2})?(?![\w.(])|[A-Za-z_][\w.]*|<>|[<>]=|[-+*/^&=<>%(),]/g)||[];let i=0;
 function ex(p=1){
  let t=ts[i++],n;
  if(t==='+'||t==='-')n=[t==='+'?'u':'n',ex(7)];
  else if(t==='('){n=ex();i++;}
  else if(t[0]==='"')n=['v',t.slice(1,-1).replaceAll('""','"')];
  else if(/^\d/.test(t))n=['v',+t];
  else if(ts[i]!=='('&&/^\$?[A-Z]\$?[1-9]\d{0,2}(:|$)/.test(t)){
 let a=t.replaceAll('$','').split(':'),[c,r]=xy(a[0]),[d,b]=xy(a[1]||a[0]);
 n=['r',[Math.min(c,d),Math.min(r,b),Math.max(c,d),Math.max(r,b)],a.length===1];
  }else{
 t=t.toUpperCase();
 if(ts[i]==='('){i++;let a=[];if(ts[i]!==')')for(;;){a.push(ex());if(ts[i]!==',')break;i++;}i++;n=['f',t,a];}
 else n=['v',t==='TRUE'?true:t==='FALSE'?false:H];
  }
  while(P[ts[i]]>=p){t=ts[i++];n=t==='%'?['%',n]:[t,n,ex(P[t]+1)];}
  return n;
 }
 return ex();
}
const N=v=>{
 if(E(v)||Q(v))return v;if(v===null)return 0;if(J(v))return +v;
 const m=v.trim().match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?)\s*(%?)$/i);return m?+m[1]/(m[2]?100:1):V;
};
const T=v=>E(v)||S(v)?v:v===null?'':J(v)?v?'TRUE':'FALSE':String(v===0?0:Number(v.toPrecision(15)));
const B=v=>E(v)||J(v)?v:v===null?false:Q(v)?v!==0:v.toUpperCase()==='TRUE'?true:v.toUpperCase()==='FALSE'?false:V;
const rk=v=>Q(v)?0:S(v)?1:2;
function cmp(a,b){
 if(a===null&&b===null)return 0;
 if(a===null)a=rk(b)===0?0:rk(b)===1?'':false;
 if(b===null)b=rk(a)===0?0:rk(a)===1?'':false;
 let x=rk(a),y=rk(b);if(x!==y)return x<y?-1:1;
 if(x===1){a=a.toLowerCase();b=b.toLowerCase();}return a<b?-1:a>b?1:0;
}
const W=v=>E(v)?v:Math.trunc(v),rect=n=>n[0]==='r'?n[1]:null,fl=Math.floor;
const ar={IF:23,VLOOKUP:34,INDEX:23,MATCH:23,LEFT:12,RIGHT:12,LEN:11,DATE:33,YEAR:11,MONTH:11,DAY:11};
const fmt=v=>E(v)?v.description:S(v)?JSON.stringify(v):J(v)?v?'TRUE':'FALSE':String(v??0);
function book(text){
 const at=new Map,fs=[];
 for(const line of text.split('\n'))if(line){
  const tab=line.indexOf('\t'),ref=line.slice(0,tab),s=line.slice(tab+1),[c,r]=xy(ref),x={ref,c,r};
  if(s[0]==='='){x.a=parse(s.slice(1));x.b=1n<<BigInt(fs.length);x.d=0n;fs.push(x);}
  else x.v=s[0]==="'"?s.slice(1):s==='TRUE'?true:s==='FALSE'?false:/^-?\d+(\.\d+)?$/.test(s)?+s:s;
  at.set(r*32+c,x);
 }
 // Static cycles.
 for(const x of fs){
  const walk=n=>{
   if(n[0]==='r'){const[l,t,r,b]=n[1];for(const y of fs)if(y.c>=l&&y.c<=r&&y.r>=t&&y.r<=b)x.d|=y.b;}
   else if(n[0]==='f')n[2].forEach(walk);else if(n[0]!=='v')n.slice(1).forEach(walk);
  };walk(x.a);
 }
 for(const y of fs)for(const x of fs)if(x.d&y.b)x.d|=y.d;
 for(const x of fs)if(x.d&x.b)x.v=C;
 function get(c,r){const x=at.get(r*32+c);if(!x)return null;if(!('v'in x))x.v=ev(x.a)??0;return x.v;}
 const all=q=>{let a=[];for(let r=q[1];r<=q[3];r++)for(let c=q[0];c<=q[2];c++)a.push(get(c,r));return a;};
 const z=n=>W(N(ev(n)));
 function look(v,list,t){let k=-1;for(let i=0;i<list.length;i++){let x=list[i];if(x===null||E(x)||rk(x)!==rk(v))continue;let o=cmp(x,v);if(t===0){if(o===0)return i;}else if(t===1?o<=0:o>=0)k=i;else break;}return k;}
 function fn(f,a){
  if(['SUM','AVERAGE','MIN','MAX','COUNT','CONCAT'].includes(f)){
    let xs=[],s='',ct=0;
   for(const n of a){let q=rect(n);for(let v of q?all(q):[ev(n)]){
     if(f==='COUNT'){if(q?Q(v):Q(v)||J(v)||S(v)&&!E(N(v)))ct++;continue;}
    if(f==='CONCAT'){v=T(v);if(E(v))return v;s+=v;continue;}
     if(!q)v=N(v);if(E(v))return v;if(Q(v))xs.push(v);
   }}
   if(f==='COUNT')return ct;if(f==='CONCAT')return s;
   if(f==='SUM'||f==='AVERAGE'){let s=0;for(const v of xs)s+=v;return f==='SUM'?F(s):xs.length?F(s/xs.length):D;}
   let m=xs.length?xs[0]:0;for(const v of xs)if(f==='MIN'?v<m:v>m)m=v;return m;
  }
  if(!Object.hasOwn(ar,f))return H;let l=ar[f];if(a.length<fl(l/10)||a.length>l%10)return V;
  if(f==='IF'){let c=B(ev(a[0]));return E(c)?c:c?ev(a[1]):a.length===3?ev(a[2]):false;}
  if(f==='INDEX'){
   const q=rect(a[0]);if(!q)return V;let r=z(a[1]);if(E(r))return r;let c=a.length===3?z(a[2]):1;if(E(c))return c;
   if(a.length===2&&q[1]===q[3]&&q[2]>q[0]){c=r;r=1;}
   return r<1||c<1?V:r>q[3]-q[1]+1||c>q[2]-q[0]+1?R:get(q[0]+c-1,q[1]+r-1);
  }
  if(f==='VLOOKUP'||f==='MATCH'){
   let v=ev(a[0]);if(E(v))return v;if(v===null)return A;let q=rect(a[1]);if(!q)return V;
   let t=1,c=1;if(f==='VLOOKUP'){c=z(a[2]);if(E(c))return c;t=a.length===4?B(ev(a[3])):true;if(E(t))return t;t=t?1:0;if(c<1)return V;if(c>q[2]-q[0]+1)return R;}
   else{if(a.length===3){t=z(a[2]);if(E(t))return t;t=Math.sign(t);}if(q[0]!==q[2]&&q[1]!==q[3])return A;}
   let k=look(v,all(f==='MATCH'?q:[q[0],q[1],q[0],q[3]]),t);
   return k<0?A:f==='MATCH'?k+1:get(q[0]+c-1,q[1]+k);
  }
  if(f==='LEN'||f==='LEFT'||f==='RIGHT'){
   let t=T(ev(a[0]));if(E(t))return t;if(f==='LEN')return t.length;let n=a.length===2?z(a[1]):1;
   return E(n)?n:n<0?V:f==='LEFT'?t.slice(0,n):n===0?'':t.slice(-n);
  }
  if(f==='DATE'){
   let p=[];for(const n of a){let v=z(n);if(E(v))return v;p.push(v);}let[y,m,d]=p;if(y<1900||y>9999)return U;
   let t=y*12+(m-1);y=fl(t/12);m=t-y*12+1;y-=m<=2?1:0;
   let e=fl(y/400),v=y-e*400,h=fl((153*(m+(m>2?-3:9))+2)/5)+1-1,g=v*365+fl(v/4)-fl(v/100)+h;
   let n=(e*146097+g-719468)+(d-1)+25569;
   return n<61||n>2958465?U:n;
  }
  let n=N(ev(a[0]));if(E(n))return n;n=fl(n);if(n<61||n>2958465)return U;
  const d=new Date((n-25569)*86400000);return f==='YEAR'?d.getUTCFullYear():f==='MONTH'?d.getUTCMonth()+1:d.getUTCDate();
 }
 function ev(n){
  const[k,a,b]=n;if(k==='v')return a;if(k==='r')return b?get(a[0],a[1]):V;if(k==='f')return fn(a,b);
  if(k==='u')return ev(a);if(k==='n'||k==='%'){let v=N(ev(a));return E(v)?v:k==='%'?v/100:v===0?0:-v;}
  let x=ev(a),y=ev(b);
  if(P[k]===1){if(E(x))return x;if(E(y))return y;let o=cmp(x,y);return k==='='?o===0:k==='<>'?o!==0:k==='<'?o<0:k==='>'?o>0:k==='<='?o<=0:o>=0;}
  x=k==='&'?T(x):N(x);if(E(x))return x;y=k==='&'?T(y):N(y);if(E(y))return y;
  if(k==='&')return x+y;if(k==='+')return F(x+y);if(k==='-')return F(x-y);if(k==='*')return F(x*y);if(k==='/')return y===0?D:F(x/y);
  return x===0&&y===0?U:x===0&&y<0?D:F(Math.pow(x,y));
 }
 return fs.map(x=>x.ref+'\t'+fmt(get(x.c,x.r))+'\n').join('');
}
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
mkdirSync(O,{recursive:true});
for(const id of readdirSync(I,{withFileTypes:true}).filter(d=>d.isDirectory()).map(d=>d.name).sort()){
 mkdirSync(join(O,id),{recursive:true});writeFileSync(join(O,id,'values.txt'),book(readFileSync(join(I,id,'workbook.txt'),'utf8')));
}
