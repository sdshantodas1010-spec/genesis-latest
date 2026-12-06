"use strict";(()=>{var Cn=Object.create;var fe=Object.defineProperty;var Nn=Object.getOwnPropertyDescriptor;var Bn=Object.getOwnPropertyNames;var Sn=Object.getPrototypeOf,Mn=Object.prototype.hasOwnProperty;var I=(n,t)=>()=>{try{return t||n((t={exports:{}}).exports,t),t.exports}catch(e){throw t=0,e}};var In=(n,t,e,a)=>{if(t&&typeof t=="object"||typeof t=="function")for(let s of Bn(t))!Mn.call(n,s)&&s!==e&&fe(n,s,{get:()=>t[s],enumerable:!(a=Nn(t,s))||a.enumerable});return n};var xn=(n,t,e)=>(e=n!=null?Cn(Sn(n)):{},In(t||!n||!n.__esModule?fe(e,"default",{value:n,enumerable:!0}):e,n));var ge=I((Ma,pe)=>{pe.exports=function(){return typeof Promise=="function"&&Promise.prototype&&Promise.prototype.then}});var V=I(tt=>{var Ht,kn=[0,26,44,70,100,134,172,196,242,292,346,404,466,532,581,655,733,815,901,991,1085,1156,1258,1364,1474,1588,1706,1828,1921,2051,2185,2323,2465,2611,2761,2876,3034,3196,3362,3532,3706];tt.getSymbolSize=function(t){if(!t)throw new Error('"version" cannot be null or undefined');if(t<1||t>40)throw new Error('"version" should be in range from 1 to 40');return t*4+17};tt.getSymbolTotalCodewords=function(t){return kn[t]};tt.getBCHDigit=function(n){let t=0;for(;n!==0;)t++,n>>>=1;return t};tt.setToSJISFunction=function(t){if(typeof t!="function")throw new Error('"toSJISFunc" is not a valid function.');Ht=t};tt.isKanjiModeEnabled=function(){return typeof Ht<"u"};tt.toSJIS=function(t){return Ht(t)}});var Nt=I(O=>{O.L={bit:1};O.M={bit:0};O.Q={bit:3};O.H={bit:2};function An(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"l":case"low":return O.L;case"m":case"medium":return O.M;case"q":case"quartile":return O.Q;case"h":case"high":return O.H;default:throw new Error("Unknown EC Level: "+n)}}O.isValid=function(t){return t&&typeof t.bit<"u"&&t.bit>=0&&t.bit<4};O.from=function(t,e){if(O.isValid(t))return t;try{return An(t)}catch{return e}}});var be=I((ka,me)=>{function he(){this.buffer=[],this.length=0}he.prototype={get:function(n){let t=Math.floor(n/8);return(this.buffer[t]>>>7-n%8&1)===1},put:function(n,t){for(let e=0;e<t;e++)this.putBit((n>>>t-e-1&1)===1)},getLengthInBits:function(){return this.length},putBit:function(n){let t=Math.floor(this.length/8);this.buffer.length<=t&&this.buffer.push(0),n&&(this.buffer[t]|=128>>>this.length%8),this.length++}};me.exports=he});var ve=I((Aa,ye)=>{function pt(n){if(!n||n<1)throw new Error("BitMatrix size must be defined and greater than 0");this.size=n,this.data=new Uint8Array(n*n),this.reservedBit=new Uint8Array(n*n)}pt.prototype.set=function(n,t,e,a){let s=n*this.size+t;this.data[s]=e,a&&(this.reservedBit[s]=!0)};pt.prototype.get=function(n,t){return this.data[n*this.size+t]};pt.prototype.xor=function(n,t,e){this.data[n*this.size+t]^=e};pt.prototype.isReserved=function(n,t){return this.reservedBit[n*this.size+t]};ye.exports=pt});var Ee=I(Bt=>{var Ln=V().getSymbolSize;Bt.getRowColCoords=function(t){if(t===1)return[];let e=Math.floor(t/7)+2,a=Ln(t),s=a===145?26:Math.ceil((a-13)/(2*e-2))*2,o=[a-7];for(let l=1;l<e-1;l++)o[l]=o[l-1]-s;return o.push(6),o.reverse()};Bt.getPositions=function(t){let e=[],a=Bt.getRowColCoords(t),s=a.length;for(let o=0;o<s;o++)for(let l=0;l<s;l++)o===0&&l===0||o===0&&l===s-1||o===s-1&&l===0||e.push([a[o],a[l]]);return e}});var Te=I($e=>{var Pn=V().getSymbolSize,we=7;$e.getPositions=function(t){let e=Pn(t);return[[0,0],[e-we,0],[0,e-we]]}});var Ce=I(x=>{x.Patterns={PATTERN000:0,PATTERN001:1,PATTERN010:2,PATTERN011:3,PATTERN100:4,PATTERN101:5,PATTERN110:6,PATTERN111:7};var et={N1:3,N2:3,N3:40,N4:10};x.isValid=function(t){return t!=null&&t!==""&&!isNaN(t)&&t>=0&&t<=7};x.from=function(t){return x.isValid(t)?parseInt(t,10):void 0};x.getPenaltyN1=function(t){let e=t.size,a=0,s=0,o=0,l=null,u=null;for(let i=0;i<e;i++){s=o=0,l=u=null;for(let y=0;y<e;y++){let $=t.get(i,y);$===l?s++:(s>=5&&(a+=et.N1+(s-5)),l=$,s=1),$=t.get(y,i),$===u?o++:(o>=5&&(a+=et.N1+(o-5)),u=$,o=1)}s>=5&&(a+=et.N1+(s-5)),o>=5&&(a+=et.N1+(o-5))}return a};x.getPenaltyN2=function(t){let e=t.size,a=0;for(let s=0;s<e-1;s++)for(let o=0;o<e-1;o++){let l=t.get(s,o)+t.get(s,o+1)+t.get(s+1,o)+t.get(s+1,o+1);(l===4||l===0)&&a++}return a*et.N2};x.getPenaltyN3=function(t){let e=t.size,a=0,s=0,o=0;for(let l=0;l<e;l++){s=o=0;for(let u=0;u<e;u++)s=s<<1&2047|t.get(l,u),u>=10&&(s===1488||s===93)&&a++,o=o<<1&2047|t.get(u,l),u>=10&&(o===1488||o===93)&&a++}return a*et.N3};x.getPenaltyN4=function(t){let e=0,a=t.data.length;for(let o=0;o<a;o++)e+=t.data[o];return Math.abs(Math.ceil(e*100/a/5)-10)*et.N4};function Rn(n,t,e){switch(n){case x.Patterns.PATTERN000:return(t+e)%2===0;case x.Patterns.PATTERN001:return t%2===0;case x.Patterns.PATTERN010:return e%3===0;case x.Patterns.PATTERN011:return(t+e)%3===0;case x.Patterns.PATTERN100:return(Math.floor(t/2)+Math.floor(e/3))%2===0;case x.Patterns.PATTERN101:return t*e%2+t*e%3===0;case x.Patterns.PATTERN110:return(t*e%2+t*e%3)%2===0;case x.Patterns.PATTERN111:return(t*e%3+(t+e)%2)%2===0;default:throw new Error("bad maskPattern:"+n)}}x.applyMask=function(t,e){let a=e.size;for(let s=0;s<a;s++)for(let o=0;o<a;o++)e.isReserved(o,s)||e.xor(o,s,Rn(t,o,s))};x.getBestMask=function(t,e){let a=Object.keys(x.Patterns).length,s=0,o=1/0;for(let l=0;l<a;l++){e(l),x.applyMask(l,t);let u=x.getPenaltyN1(t)+x.getPenaltyN2(t)+x.getPenaltyN3(t)+x.getPenaltyN4(t);x.applyMask(l,t),u<o&&(o=u,s=l)}return s}});var qt=I(_t=>{var Y=Nt(),St=[1,1,1,1,1,1,1,1,1,1,2,2,1,2,2,4,1,2,4,4,2,4,4,4,2,4,6,5,2,4,6,6,2,5,8,8,4,5,8,8,4,5,8,11,4,8,10,11,4,9,12,16,4,9,16,16,6,10,12,18,6,10,17,16,6,11,16,19,6,13,18,21,7,14,21,25,8,16,20,25,8,17,23,25,9,17,23,34,9,18,25,30,10,20,27,32,12,21,29,35,12,23,34,37,12,25,34,40,13,26,35,42,14,28,38,45,15,29,40,48,16,31,43,51,17,33,45,54,18,35,48,57,19,37,51,60,19,38,53,63,20,40,56,66,21,43,59,70,22,45,62,74,24,47,65,77,25,49,68,81],Mt=[7,10,13,17,10,16,22,28,15,26,36,44,20,36,52,64,26,48,72,88,36,64,96,112,40,72,108,130,48,88,132,156,60,110,160,192,72,130,192,224,80,150,224,264,96,176,260,308,104,198,288,352,120,216,320,384,132,240,360,432,144,280,408,480,168,308,448,532,180,338,504,588,196,364,546,650,224,416,600,700,224,442,644,750,252,476,690,816,270,504,750,900,300,560,810,960,312,588,870,1050,336,644,952,1110,360,700,1020,1200,390,728,1050,1260,420,784,1140,1350,450,812,1200,1440,480,868,1290,1530,510,924,1350,1620,540,980,1440,1710,570,1036,1530,1800,570,1064,1590,1890,600,1120,1680,1980,630,1204,1770,2100,660,1260,1860,2220,720,1316,1950,2310,750,1372,2040,2430];_t.getBlocksCount=function(t,e){switch(e){case Y.L:return St[(t-1)*4+0];case Y.M:return St[(t-1)*4+1];case Y.Q:return St[(t-1)*4+2];case Y.H:return St[(t-1)*4+3];default:return}};_t.getTotalCodewordsCount=function(t,e){switch(e){case Y.L:return Mt[(t-1)*4+0];case Y.M:return Mt[(t-1)*4+1];case Y.Q:return Mt[(t-1)*4+2];case Y.H:return Mt[(t-1)*4+3];default:return}}});var Ne=I(xt=>{var gt=new Uint8Array(512),It=new Uint8Array(256);(function(){let t=1;for(let e=0;e<255;e++)gt[e]=t,It[t]=e,t<<=1,t&256&&(t^=285);for(let e=255;e<512;e++)gt[e]=gt[e-255]})();xt.log=function(t){if(t<1)throw new Error("log("+t+")");return It[t]};xt.exp=function(t){return gt[t]};xt.mul=function(t,e){return t===0||e===0?0:gt[It[t]+It[e]]}});var Be=I(ht=>{var Qt=Ne();ht.mul=function(t,e){let a=new Uint8Array(t.length+e.length-1);for(let s=0;s<t.length;s++)for(let o=0;o<e.length;o++)a[s+o]^=Qt.mul(t[s],e[o]);return a};ht.mod=function(t,e){let a=new Uint8Array(t);for(;a.length-e.length>=0;){let s=a[0];for(let l=0;l<e.length;l++)a[l]^=Qt.mul(e[l],s);let o=0;for(;o<a.length&&a[o]===0;)o++;a=a.slice(o)}return a};ht.generateECPolynomial=function(t){let e=new Uint8Array([1]);for(let a=0;a<t;a++)e=ht.mul(e,new Uint8Array([1,Qt.exp(a)]));return e}});var Ie=I((Ha,Me)=>{var Se=Be();function zt(n){this.genPoly=void 0,this.degree=n,this.degree&&this.initialize(this.degree)}zt.prototype.initialize=function(t){this.degree=t,this.genPoly=Se.generateECPolynomial(this.degree)};zt.prototype.encode=function(t){if(!this.genPoly)throw new Error("Encoder not initialized");let e=new Uint8Array(t.length+this.degree);e.set(t);let a=Se.mod(e,this.genPoly),s=this.degree-a.length;if(s>0){let o=new Uint8Array(this.degree);return o.set(a,s),o}return a};Me.exports=zt});var Ot=I(xe=>{xe.isValid=function(t){return!isNaN(t)&&t>=1&&t<=40}});var jt=I(G=>{var ke="[0-9]+",Dn="[A-Z $%*+\\-./:]+",mt="(?:[u3000-u303F]|[u3040-u309F]|[u30A0-u30FF]|[uFF00-uFFEF]|[u4E00-u9FAF]|[u2605-u2606]|[u2190-u2195]|u203B|[u2010u2015u2018u2019u2025u2026u201Cu201Du2225u2260]|[u0391-u0451]|[u00A7u00A8u00B1u00B4u00D7u00F7])+";mt=mt.replace(/u/g,"\\u");var Fn="(?:(?![A-Z0-9 $%*+\\-./:]|"+mt+`)(?:.|[\r
]))+`;G.KANJI=new RegExp(mt,"g");G.BYTE_KANJI=new RegExp("[^A-Z0-9 $%*+\\-./:]+","g");G.BYTE=new RegExp(Fn,"g");G.NUMERIC=new RegExp(ke,"g");G.ALPHANUMERIC=new RegExp(Dn,"g");var Un=new RegExp("^"+mt+"$"),Hn=new RegExp("^"+ke+"$"),_n=new RegExp("^[A-Z0-9 $%*+\\-./:]+$");G.testKanji=function(t){return Un.test(t)};G.testNumeric=function(t){return Hn.test(t)};G.testAlphanumeric=function(t){return _n.test(t)}});var X=I(R=>{var qn=Ot(),Kt=jt();R.NUMERIC={id:"Numeric",bit:1,ccBits:[10,12,14]};R.ALPHANUMERIC={id:"Alphanumeric",bit:2,ccBits:[9,11,13]};R.BYTE={id:"Byte",bit:4,ccBits:[8,16,16]};R.KANJI={id:"Kanji",bit:8,ccBits:[8,10,12]};R.MIXED={bit:-1};R.getCharCountIndicator=function(t,e){if(!t.ccBits)throw new Error("Invalid mode: "+t);if(!qn.isValid(e))throw new Error("Invalid version: "+e);return e>=1&&e<10?t.ccBits[0]:e<27?t.ccBits[1]:t.ccBits[2]};R.getBestModeForData=function(t){return Kt.testNumeric(t)?R.NUMERIC:Kt.testAlphanumeric(t)?R.ALPHANUMERIC:Kt.testKanji(t)?R.KANJI:R.BYTE};R.toString=function(t){if(t&&t.id)return t.id;throw new Error("Invalid mode")};R.isValid=function(t){return t&&t.bit&&t.ccBits};function Qn(n){if(typeof n!="string")throw new Error("Param is not a string");switch(n.toLowerCase()){case"numeric":return R.NUMERIC;case"alphanumeric":return R.ALPHANUMERIC;case"kanji":return R.KANJI;case"byte":return R.BYTE;default:throw new Error("Unknown mode: "+n)}}R.from=function(t,e){if(R.isValid(t))return t;try{return Qn(t)}catch{return e}}});var De=I(nt=>{var kt=V(),zn=qt(),Ae=Nt(),W=X(),Gt=Ot(),Pe=7973,Le=kt.getBCHDigit(Pe);function On(n,t,e){for(let a=1;a<=40;a++)if(t<=nt.getCapacity(a,e,n))return a}function Re(n,t){return W.getCharCountIndicator(n,t)+4}function jn(n,t){let e=0;return n.forEach(function(a){let s=Re(a.mode,t);e+=s+a.getBitsLength()}),e}function Kn(n,t){for(let e=1;e<=40;e++)if(jn(n,e)<=nt.getCapacity(e,t,W.MIXED))return e}nt.from=function(t,e){return Gt.isValid(t)?parseInt(t,10):e};nt.getCapacity=function(t,e,a){if(!Gt.isValid(t))throw new Error("Invalid QR Code version");typeof a>"u"&&(a=W.BYTE);let s=kt.getSymbolTotalCodewords(t),o=zn.getTotalCodewordsCount(t,e),l=(s-o)*8;if(a===W.MIXED)return l;let u=l-Re(a,t);switch(a){case W.NUMERIC:return Math.floor(u/10*3);case W.ALPHANUMERIC:return Math.floor(u/11*2);case W.KANJI:return Math.floor(u/13);case W.BYTE:default:return Math.floor(u/8)}};nt.getBestVersionForData=function(t,e){let a,s=Ae.from(e,Ae.M);if(Array.isArray(t)){if(t.length>1)return Kn(t,s);if(t.length===0)return 1;a=t[0]}else a=t;return On(a.mode,a.getLength(),s)};nt.getEncodedBits=function(t){if(!Gt.isValid(t)||t<7)throw new Error("Invalid QR Code version");let e=t<<12;for(;kt.getBCHDigit(e)-Le>=0;)e^=Pe<<kt.getBCHDigit(e)-Le;return t<<12|e}});var _e=I(He=>{var Jt=V(),Ue=1335,Gn=21522,Fe=Jt.getBCHDigit(Ue);He.getEncodedBits=function(t,e){let a=t.bit<<3|e,s=a<<10;for(;Jt.getBCHDigit(s)-Fe>=0;)s^=Ue<<Jt.getBCHDigit(s)-Fe;return(a<<10|s)^Gn}});var Qe=I((ja,qe)=>{var Jn=X();function rt(n){this.mode=Jn.NUMERIC,this.data=n.toString()}rt.getBitsLength=function(t){return 10*Math.floor(t/3)+(t%3?t%3*3+1:0)};rt.prototype.getLength=function(){return this.data.length};rt.prototype.getBitsLength=function(){return rt.getBitsLength(this.data.length)};rt.prototype.write=function(t){let e,a,s;for(e=0;e+3<=this.data.length;e+=3)a=this.data.substr(e,3),s=parseInt(a,10),t.put(s,10);let o=this.data.length-e;o>0&&(a=this.data.substr(e),s=parseInt(a,10),t.put(s,o*3+1))};qe.exports=rt});var Oe=I((Ka,ze)=>{var Vn=X(),Vt=["0","1","2","3","4","5","6","7","8","9","A","B","C","D","E","F","G","H","I","J","K","L","M","N","O","P","Q","R","S","T","U","V","W","X","Y","Z"," ","$","%","*","+","-",".","/",":"];function it(n){this.mode=Vn.ALPHANUMERIC,this.data=n}it.getBitsLength=function(t){return 11*Math.floor(t/2)+6*(t%2)};it.prototype.getLength=function(){return this.data.length};it.prototype.getBitsLength=function(){return it.getBitsLength(this.data.length)};it.prototype.write=function(t){let e;for(e=0;e+2<=this.data.length;e+=2){let a=Vt.indexOf(this.data[e])*45;a+=Vt.indexOf(this.data[e+1]),t.put(a,11)}this.data.length%2&&t.put(Vt.indexOf(this.data[e]),6)};ze.exports=it});var Ke=I((Ga,je)=>{var Yn=X();function lt(n){this.mode=Yn.BYTE,typeof n=="string"?this.data=new TextEncoder().encode(n):this.data=new Uint8Array(n)}lt.getBitsLength=function(t){return t*8};lt.prototype.getLength=function(){return this.data.length};lt.prototype.getBitsLength=function(){return lt.getBitsLength(this.data.length)};lt.prototype.write=function(n){for(let t=0,e=this.data.length;t<e;t++)n.put(this.data[t],8)};je.exports=lt});var Je=I((Ja,Ge)=>{var Xn=X(),Wn=V();function dt(n){this.mode=Xn.KANJI,this.data=n}dt.getBitsLength=function(t){return t*13};dt.prototype.getLength=function(){return this.data.length};dt.prototype.getBitsLength=function(){return dt.getBitsLength(this.data.length)};dt.prototype.write=function(n){let t;for(t=0;t<this.data.length;t++){let e=Wn.toSJIS(this.data[t]);if(e>=33088&&e<=40956)e-=33088;else if(e>=57408&&e<=60351)e-=49472;else throw new Error("Invalid SJIS character: "+this.data[t]+`
Make sure your charset is UTF-8`);e=(e>>>8&255)*192+(e&255),n.put(e,13)}};Ge.exports=dt});var Ve=I((Va,Yt)=>{"use strict";var bt={single_source_shortest_paths:function(n,t,e){var a={},s={};s[t]=0;var o=bt.PriorityQueue.make();o.push(t,0);for(var l,u,i,y,$,k,S,z,U;!o.empty();){l=o.pop(),u=l.value,y=l.cost,$=n[u]||{};for(i in $)$.hasOwnProperty(i)&&(k=$[i],S=y+k,z=s[i],U=typeof s[i]>"u",(U||z>S)&&(s[i]=S,o.push(i,S),a[i]=u))}if(typeof e<"u"&&typeof s[e]>"u"){var H=["Could not find a path from ",t," to ",e,"."].join("");throw new Error(H)}return a},extract_shortest_path_from_predecessor_list:function(n,t){for(var e=[],a=t,s;a;)e.push(a),s=n[a],a=n[a];return e.reverse(),e},find_path:function(n,t,e){var a=bt.single_source_shortest_paths(n,t,e);return bt.extract_shortest_path_from_predecessor_list(a,e)},PriorityQueue:{make:function(n){var t=bt.PriorityQueue,e={},a;n=n||{};for(a in t)t.hasOwnProperty(a)&&(e[a]=t[a]);return e.queue=[],e.sorter=n.sorter||t.default_sorter,e},default_sorter:function(n,t){return n.cost-t.cost},push:function(n,t){var e={value:n,cost:t};this.queue.push(e),this.queue.sort(this.sorter)},pop:function(){return this.queue.shift()},empty:function(){return this.queue.length===0}}};typeof Yt<"u"&&(Yt.exports=bt)});var an=I(ut=>{var B=X(),We=Qe(),Ze=Oe(),tn=Ke(),en=Je(),yt=jt(),At=V(),Zn=Ve();function Ye(n){return unescape(encodeURIComponent(n)).length}function vt(n,t,e){let a=[],s;for(;(s=n.exec(e))!==null;)a.push({data:s[0],index:s.index,mode:t,length:s[0].length});return a}function nn(n){let t=vt(yt.NUMERIC,B.NUMERIC,n),e=vt(yt.ALPHANUMERIC,B.ALPHANUMERIC,n),a,s;return At.isKanjiModeEnabled()?(a=vt(yt.BYTE,B.BYTE,n),s=vt(yt.KANJI,B.KANJI,n)):(a=vt(yt.BYTE_KANJI,B.BYTE,n),s=[]),t.concat(e,a,s).sort(function(l,u){return l.index-u.index}).map(function(l){return{data:l.data,mode:l.mode,length:l.length}})}function Xt(n,t){switch(t){case B.NUMERIC:return We.getBitsLength(n);case B.ALPHANUMERIC:return Ze.getBitsLength(n);case B.KANJI:return en.getBitsLength(n);case B.BYTE:return tn.getBitsLength(n)}}function ta(n){return n.reduce(function(t,e){let a=t.length-1>=0?t[t.length-1]:null;return a&&a.mode===e.mode?(t[t.length-1].data+=e.data,t):(t.push(e),t)},[])}function ea(n){let t=[];for(let e=0;e<n.length;e++){let a=n[e];switch(a.mode){case B.NUMERIC:t.push([a,{data:a.data,mode:B.ALPHANUMERIC,length:a.length},{data:a.data,mode:B.BYTE,length:a.length}]);break;case B.ALPHANUMERIC:t.push([a,{data:a.data,mode:B.BYTE,length:a.length}]);break;case B.KANJI:t.push([a,{data:a.data,mode:B.BYTE,length:Ye(a.data)}]);break;case B.BYTE:t.push([{data:a.data,mode:B.BYTE,length:Ye(a.data)}])}}return t}function na(n,t){let e={},a={start:{}},s=["start"];for(let o=0;o<n.length;o++){let l=n[o],u=[];for(let i=0;i<l.length;i++){let y=l[i],$=""+o+i;u.push($),e[$]={node:y,lastCount:0},a[$]={};for(let k=0;k<s.length;k++){let S=s[k];e[S]&&e[S].node.mode===y.mode?(a[S][$]=Xt(e[S].lastCount+y.length,y.mode)-Xt(e[S].lastCount,y.mode),e[S].lastCount+=y.length):(e[S]&&(e[S].lastCount=y.length),a[S][$]=Xt(y.length,y.mode)+4+B.getCharCountIndicator(y.mode,t))}}s=u}for(let o=0;o<s.length;o++)a[s[o]].end=0;return{map:a,table:e}}function Xe(n,t){let e,a=B.getBestModeForData(n);if(e=B.from(t,a),e!==B.BYTE&&e.bit<a.bit)throw new Error('"'+n+'" cannot be encoded with mode '+B.toString(e)+`.
 Suggested mode is: `+B.toString(a));switch(e===B.KANJI&&!At.isKanjiModeEnabled()&&(e=B.BYTE),e){case B.NUMERIC:return new We(n);case B.ALPHANUMERIC:return new Ze(n);case B.KANJI:return new en(n);case B.BYTE:return new tn(n)}}ut.fromArray=function(t){return t.reduce(function(e,a){return typeof a=="string"?e.push(Xe(a,null)):a.data&&e.push(Xe(a.data,a.mode)),e},[])};ut.fromString=function(t,e){let a=nn(t,At.isKanjiModeEnabled()),s=ea(a),o=na(s,e),l=Zn.find_path(o.map,"start","end"),u=[];for(let i=1;i<l.length-1;i++)u.push(o.table[l[i]].node);return ut.fromArray(ta(u))};ut.rawSplit=function(t){return ut.fromArray(nn(t,At.isKanjiModeEnabled()))}});var on=I(sn=>{var Pt=V(),Wt=Nt(),aa=be(),sa=ve(),oa=Ee(),ra=Te(),ee=Ce(),ne=qt(),ia=Ie(),Lt=De(),la=_e(),da=X(),Zt=an();function ua(n,t){let e=n.size,a=ra.getPositions(t);for(let s=0;s<a.length;s++){let o=a[s][0],l=a[s][1];for(let u=-1;u<=7;u++)if(!(o+u<=-1||e<=o+u))for(let i=-1;i<=7;i++)l+i<=-1||e<=l+i||(u>=0&&u<=6&&(i===0||i===6)||i>=0&&i<=6&&(u===0||u===6)||u>=2&&u<=4&&i>=2&&i<=4?n.set(o+u,l+i,!0,!0):n.set(o+u,l+i,!1,!0))}}function ca(n){let t=n.size;for(let e=8;e<t-8;e++){let a=e%2===0;n.set(e,6,a,!0),n.set(6,e,a,!0)}}function fa(n,t){let e=oa.getPositions(t);for(let a=0;a<e.length;a++){let s=e[a][0],o=e[a][1];for(let l=-2;l<=2;l++)for(let u=-2;u<=2;u++)l===-2||l===2||u===-2||u===2||l===0&&u===0?n.set(s+l,o+u,!0,!0):n.set(s+l,o+u,!1,!0)}}function pa(n,t){let e=n.size,a=Lt.getEncodedBits(t),s,o,l;for(let u=0;u<18;u++)s=Math.floor(u/3),o=u%3+e-8-3,l=(a>>u&1)===1,n.set(s,o,l,!0),n.set(o,s,l,!0)}function te(n,t,e){let a=n.size,s=la.getEncodedBits(t,e),o,l;for(o=0;o<15;o++)l=(s>>o&1)===1,o<6?n.set(o,8,l,!0):o<8?n.set(o+1,8,l,!0):n.set(a-15+o,8,l,!0),o<8?n.set(8,a-o-1,l,!0):o<9?n.set(8,15-o-1+1,l,!0):n.set(8,15-o-1,l,!0);n.set(a-8,8,1,!0)}function ga(n,t){let e=n.size,a=-1,s=e-1,o=7,l=0;for(let u=e-1;u>0;u-=2)for(u===6&&u--;;){for(let i=0;i<2;i++)if(!n.isReserved(s,u-i)){let y=!1;l<t.length&&(y=(t[l]>>>o&1)===1),n.set(s,u-i,y),o--,o===-1&&(l++,o=7)}if(s+=a,s<0||e<=s){s-=a,a=-a;break}}}function ha(n,t,e){let a=new aa;e.forEach(function(i){a.put(i.mode.bit,4),a.put(i.getLength(),da.getCharCountIndicator(i.mode,n)),i.write(a)});let s=Pt.getSymbolTotalCodewords(n),o=ne.getTotalCodewordsCount(n,t),l=(s-o)*8;for(a.getLengthInBits()+4<=l&&a.put(0,4);a.getLengthInBits()%8!==0;)a.putBit(0);let u=(l-a.getLengthInBits())/8;for(let i=0;i<u;i++)a.put(i%2?17:236,8);return ma(a,n,t)}function ma(n,t,e){let a=Pt.getSymbolTotalCodewords(t),s=ne.getTotalCodewordsCount(t,e),o=a-s,l=ne.getBlocksCount(t,e),u=a%l,i=l-u,y=Math.floor(a/l),$=Math.floor(o/l),k=$+1,S=y-$,z=new ia(S),U=0,H=new Array(l),_=new Array(l),st=0,$t=new Uint8Array(n.buffer);for(let J=0;J<l;J++){let ct=J<i?$:k;H[J]=$t.slice(U,U+ct),_[J]=z.encode(H[J]),U+=ct,st=Math.max(st,ct)}let ot=new Uint8Array(a),Tt=0,j,K;for(j=0;j<st;j++)for(K=0;K<l;K++)j<H[K].length&&(ot[Tt++]=H[K][j]);for(j=0;j<S;j++)for(K=0;K<l;K++)ot[Tt++]=_[K][j];return ot}function ba(n,t,e,a){let s;if(Array.isArray(n))s=Zt.fromArray(n);else if(typeof n=="string"){let y=t;if(!y){let $=Zt.rawSplit(n);y=Lt.getBestVersionForData($,e)}s=Zt.fromString(n,y||40)}else throw new Error("Invalid data");let o=Lt.getBestVersionForData(s,e);if(!o)throw new Error("The amount of data is too big to be stored in a QR Code");if(!t)t=o;else if(t<o)throw new Error(`
The chosen QR Code version cannot contain this amount of data.
Minimum version required to store current data is: `+o+`.
`);let l=ha(t,e,s),u=Pt.getSymbolSize(t),i=new sa(u);return ua(i,t),ca(i),fa(i,t),te(i,e,0),t>=7&&pa(i,t),ga(i,l),isNaN(a)&&(a=ee.getBestMask(i,te.bind(null,i,e))),ee.applyMask(a,i),te(i,e,a),{modules:i,version:t,errorCorrectionLevel:e,maskPattern:a,segments:s}}sn.create=function(t,e){if(typeof t>"u"||t==="")throw new Error("No input text");let a=Wt.M,s,o;return typeof e<"u"&&(a=Wt.from(e.errorCorrectionLevel,Wt.M),s=Lt.from(e.version),o=ee.from(e.maskPattern),e.toSJISFunc&&Pt.setToSJISFunction(e.toSJISFunc)),ba(t,s,a,o)}});var ae=I(at=>{function rn(n){if(typeof n=="number"&&(n=n.toString()),typeof n!="string")throw new Error("Color should be defined as hex string");let t=n.slice().replace("#","").split("");if(t.length<3||t.length===5||t.length>8)throw new Error("Invalid hex color: "+n);(t.length===3||t.length===4)&&(t=Array.prototype.concat.apply([],t.map(function(a){return[a,a]}))),t.length===6&&t.push("F","F");let e=parseInt(t.join(""),16);return{r:e>>24&255,g:e>>16&255,b:e>>8&255,a:e&255,hex:"#"+t.slice(0,6).join("")}}at.getOptions=function(t){t||(t={}),t.color||(t.color={});let e=typeof t.margin>"u"||t.margin===null||t.margin<0?4:t.margin,a=t.width&&t.width>=21?t.width:void 0,s=t.scale||4;return{width:a,scale:a?4:s,margin:e,color:{dark:rn(t.color.dark||"#000000ff"),light:rn(t.color.light||"#ffffffff")},type:t.type,rendererOpts:t.rendererOpts||{}}};at.getScale=function(t,e){return e.width&&e.width>=t+e.margin*2?e.width/(t+e.margin*2):e.scale};at.getImageWidth=function(t,e){let a=at.getScale(t,e);return Math.floor((t+e.margin*2)*a)};at.qrToImageData=function(t,e,a){let s=e.modules.size,o=e.modules.data,l=at.getScale(s,a),u=Math.floor((s+a.margin*2)*l),i=a.margin*l,y=[a.color.light,a.color.dark];for(let $=0;$<u;$++)for(let k=0;k<u;k++){let S=($*u+k)*4,z=a.color.light;if($>=i&&k>=i&&$<u-i&&k<u-i){let U=Math.floor(($-i)/l),H=Math.floor((k-i)/l);z=y[o[U*s+H]?1:0]}t[S++]=z.r,t[S++]=z.g,t[S++]=z.b,t[S]=z.a}}});var ln=I(Rt=>{var se=ae();function ya(n,t,e){n.clearRect(0,0,t.width,t.height),t.style||(t.style={}),t.height=e,t.width=e,t.style.height=e+"px",t.style.width=e+"px"}function va(){try{return document.createElement("canvas")}catch{throw new Error("You need to specify a canvas element")}}Rt.render=function(t,e,a){let s=a,o=e;typeof s>"u"&&(!e||!e.getContext)&&(s=e,e=void 0),e||(o=va()),s=se.getOptions(s);let l=se.getImageWidth(t.modules.size,s),u=o.getContext("2d"),i=u.createImageData(l,l);return se.qrToImageData(i.data,t,s),ya(u,o,l),u.putImageData(i,0,0),o};Rt.renderToDataURL=function(t,e,a){let s=a;typeof s>"u"&&(!e||!e.getContext)&&(s=e,e=void 0),s||(s={});let o=Rt.render(t,e,s),l=s.type||"image/png",u=s.rendererOpts||{};return o.toDataURL(l,u.quality)}});var cn=I(un=>{var Ea=ae();function dn(n,t){let e=n.a/255,a=t+'="'+n.hex+'"';return e<1?a+" "+t+'-opacity="'+e.toFixed(2).slice(1)+'"':a}function oe(n,t,e){let a=n+t;return typeof e<"u"&&(a+=" "+e),a}function wa(n,t,e){let a="",s=0,o=!1,l=0;for(let u=0;u<n.length;u++){let i=Math.floor(u%t),y=Math.floor(u/t);!i&&!o&&(o=!0),n[u]?(l++,u>0&&i>0&&n[u-1]||(a+=o?oe("M",i+e,.5+y+e):oe("m",s,0),s=0,o=!1),i+1<t&&n[u+1]||(a+=oe("h",l),l=0)):s++}return a}un.render=function(t,e,a){let s=Ea.getOptions(e),o=t.modules.size,l=t.modules.data,u=o+s.margin*2,i=s.color.light.a?"<path "+dn(s.color.light,"fill")+' d="M0 0h'+u+"v"+u+'H0z"/>':"",y="<path "+dn(s.color.dark,"stroke")+' d="'+wa(l,o,s.margin)+'"/>',$='viewBox="0 0 '+u+" "+u+'"',S='<svg xmlns="http://www.w3.org/2000/svg" '+(s.width?'width="'+s.width+'" height="'+s.width+'" ':"")+$+' shape-rendering="crispEdges">'+i+y+`</svg>
`;return typeof a=="function"&&a(null,S),S}});var pn=I(Et=>{var $a=ge(),re=on(),fn=ln(),Ta=cn();function ie(n,t,e,a,s){let o=[].slice.call(arguments,1),l=o.length,u=typeof o[l-1]=="function";if(!u&&!$a())throw new Error("Callback required as last argument");if(u){if(l<2)throw new Error("Too few arguments provided");l===2?(s=e,e=t,t=a=void 0):l===3&&(t.getContext&&typeof s>"u"?(s=a,a=void 0):(s=a,a=e,e=t,t=void 0))}else{if(l<1)throw new Error("Too few arguments provided");return l===1?(e=t,t=a=void 0):l===2&&!t.getContext&&(a=e,e=t,t=void 0),new Promise(function(i,y){try{let $=re.create(e,a);i(n($,t,a))}catch($){y($)}})}try{let i=re.create(e,a);s(null,n(i,t,a))}catch(i){s(i)}}Et.create=re.create;Et.toCanvas=ie.bind(null,fn.render);Et.toDataURL=ie.bind(null,fn.renderToDataURL);Et.toString=ie.bind(null,function(n,t,e){return Ta.render(n,e)})});var gn=xn(pn());var wt=[{regNo:"202551211006",name:"Prapti Rani Biswas"},{regNo:"202551211009",name:"Mohammad Rajabul Islam Shapneel"},{regNo:"202551211013",name:"Jihad Hasan"},{regNo:"202551211015",name:"Md. Naeem Ahmed"},{regNo:"202551211016",name:"Abeer Anzum"},{regNo:"202551211018",name:"Md. Akhiruzzaman Bosunia"},{regNo:"202551211020",name:"Md. Azharul Islam"},{regNo:"202551211021",name:"Kazi Shamsul Alam"},{regNo:"202551211022",name:"Dhrupadi Talukder"},{regNo:"202551211026",name:"Ashis Das"},{regNo:"202551211027",name:"Md. Shihab Hossain"},{regNo:"202551211029",name:"Promit Gop Ratul"},{regNo:"202551211030",name:"Rehnuma Tabassum Progga"},{regNo:"202551211031",name:"Irfan Ahmed Joy"},{regNo:"202551211038",name:"Md Nur Shafi"},{regNo:"202551211039",name:"Anan Islam"},{regNo:"202551211042",name:"Md. Tanvir Ahmed"},{regNo:"202551211043",name:"Rudro Proshad Chowdhury"},{regNo:"202551211044",name:"Fawzia Maliha Tiyaba"},{regNo:"202551211045",name:"Shahriar Sifat Rahman Khan"},{regNo:"202551211046",name:"Choity Rani Paul"},{regNo:"202551211047",name:"Jeba Tahsin"},{regNo:"202551211048",name:"Md. Sorwar Jahan"},{regNo:"202551211049",name:"Mohammad Nehal Alam"},{regNo:"202551211050",name:"Nousheen Tarannum Choudhury"},{regNo:"202551211051",name:"Shanto Das"},{regNo:"202551211052",name:"Sreeya Almik Tonu"},{regNo:"202551211054",name:"Prapa Bhuiyan"},{regNo:"202551211055",name:"Ankur Roy"},{regNo:"202551211056",name:"Md. Golam Kibria"},{regNo:"2024431046",name:"Biswajit Panday"},{regNo:"2023431043",name:"Jannatul Ferdaous"}];var le=["\u098F\u0995\u09BE\u09A1\u09C7\u09AE\u09BF\u0995 \u0993 \u09B2\u09CD\u09AF\u09BE\u09AC","\u0987\u09AD\u09C7\u09A8\u09CD\u099F \u0993 \u09AA\u09CD\u09B0\u09CB\u0997\u09CD\u09B0\u09BE\u09AE","\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F\u09BF\u0982 \u0993 \u09B8\u09CD\u099F\u09C7\u09B6\u09A8\u09BE\u09B0\u09BF","\u0986\u09AA\u09CD\u09AF\u09BE\u09DF\u09A8","\u099A\u09BF\u0995\u09BF\u09CE\u09B8\u09BE \u0993 \u099C\u09B0\u09C1\u09B0\u09BF","\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF"],Ca=["bKash","Nagad","Cash","Rocket","Bank"],Na={fundTitle:"GEB 22nd Batch Fund",semesterLabel:"2025\u20132026 \xB7 1st Year 2nd Semester",totalBatchTarget:0,targetPerStudent:0,bkashNumber:"",bkashType:"Personal",bkashQrUrl:"",nagadNumber:"",nagadType:"Personal",nagadQrUrl:"",paymentNote:"\u099F\u09BE\u0995\u09BE \u09AA\u09BE\u09A0\u09BE\u09A8\u09CB\u09B0 \u09B8\u09AE\u09AF\u09BC \u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8\u09C7 \u0986\u09AA\u09A8\u09BE\u09B0 \u09A8\u09BE\u09AE \u0993 \u09B0\u09C7\u099C\u09BF\u09B8\u09CD\u099F\u09CD\u09B0\u09C7\u09B6\u09A8 \u09A8\u09AE\u09CD\u09AC\u09B0 \u09B2\u09BF\u0996\u09C1\u09A8\u0964"};function g(n){return String(n??"").replace(/[&<>"']/g,t=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[t]||t)}function Q(n){let t=String(n??"").trim();return t&&(/^\/(?!\/)/.test(t)||/^https?:\/\//i.test(t))?t:""}function A(n){let t=Math.round(Number(n)||0),e=Math.abs(t).toLocaleString("en-US");return t<0?`-\u09F3 ${e}`:`\u09F3 ${e}`}function de(){return new Date().toISOString().slice(0,10)}function D(n){let t=window.__gebToast;typeof t=="function"&&t(n)}function ue(n){return new Promise((t,e)=>{let a=new FileReader;a.onload=()=>t(String(a.result||"")),a.onerror=()=>e(new Error("\u09AB\u09BE\u0987\u09B2 \u09AA\u09DC\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF")),a.readAsDataURL(n)})}function Ba(){let n=document.getElementById("fundsMount");if(!n)return;let t=n,e="students",a="all",s="",o="reg",l="",u="all",i=null,y=!1,$=new Map;function k(){return window.__gebAdmin||null}function S(){let c=k();if(c&&typeof c.getToken=="function")return c.getToken()||"";try{return sessionStorage.getItem("geb_admin_token_v1")||""}catch{return""}}function z(){return!!S()}function U(){let c=window.GEB_D?.funds||{};return{config:{...Na,...c.config||{}},contributions:Array.isArray(c.contributions)?c.contributions:[],expenses:Array.isArray(c.expenses)?c.expenses:[]}}function H(c){if(!c)return;let r=k();r&&typeof r.refreshData=="function"?r.refreshData(c):window.GEBShell?.refreshData&&window.GEBShell.refreshData(c)}async function _(c,r={}){let f=S(),d={"Content-Type":"application/json",...r.headers||{}};f&&(d.Authorization=`Bearer ${f}`);let h=await fetch(c,{...r,headers:d}),m=await h.json().catch(()=>({}));if(!h.ok){if(h.status===401&&c!=="/api/admin/login"){let E=k();E?.setSession&&E.setSession("","","password")}throw new Error(m.error||"\u0985\u09A8\u09C1\u09B0\u09CB\u09A7 \u09B8\u09AE\u09CD\u09AA\u09A8\u09CD\u09A8 \u09B9\u09DF\u09A8\u09BF")}return m}async function st(c){let r=c.trim();if(!r)return"";if($.has(r))return $.get(r)||"";try{let f=await gn.default.toString(r,{type:"svg",margin:1,width:240,errorCorrectionLevel:"M",color:{dark:"#0F172A",light:"#FFFFFF"}});return $.set(r,f),f}catch{return""}}function $t(c){let r=Math.max(0,Math.round(Number(c.config.targetPerStudent)||0)),f=Math.max(0,Math.round(Number(c.config.totalBatchTarget)||0)),d=new Map;for(let M of c.contributions){let F=d.get(M.regNo)||[];F.push(M),d.set(M.regNo,F)}let h=new Set(wt.map(M=>M.regNo)),m=[];for(let[M,F]of d.entries())!h.has(M)&&F[0]&&m.push({regNo:M,name:F[0].studentName});let E=[...wt,...m],p=E.length||32,b=r>0||f>0,v=b?r>0?r:Math.ceil(f/p):0,N=b?f>0?f:v*p:0,L=E.map(M=>{let F=(d.get(M.regNo)||[]).slice().sort((Ft,Ut)=>String(Ut.paidDate).localeCompare(String(Ft.paidDate))),ft=F.reduce((Ft,Ut)=>Ft+(Number(Ut.amount)||0),0),$n=b?Math.max(0,v-ft):0,Tn=b?ft>=v?"paid":ft>0?"partial":"due":ft>0?"paid":"none",Ct=F[0]||null;return{regNo:M.regNo,name:M.name,paid:ft,due:$n,status:Tn,entries:F,lastMethod:Ct?Ct.method:"",lastDate:Ct?Ct.paidDate:""}}),w=c.contributions.reduce((M,F)=>M+(Number(F.amount)||0),0),T=c.expenses.reduce((M,F)=>M+(Number(F.amount)||0),0),P=w-T,q=L.filter(M=>M.paid>0).length,Z=L.filter(M=>M.status==="paid").length,Dt=L.filter(M=>M.status==="partial").length,yn=L.filter(M=>M.status==="due").length,vn=L.filter(M=>M.status==="none").length,En=b?L.reduce((M,F)=>M+F.due,0):0,wn=b&&N>0?Math.min(100,Math.round(w/N*100)):0;return{students:L,totalCollected:w,totalSpent:T,balance:P,depositedCount:q,paidCount:Z,partialCount:Dt,dueCount:yn,noneCount:vn,totalTarget:N,totalPendingDue:En,pct:wn,target:v,hasTarget:b}}function ot(c,r,f,d,h,m){let E=f.trim(),p=Q(h),b=!!p,v=!!E,N=v&&!b&&$.get(E)||"",L=b?`<button type="button" class="fn-qr-box" data-zoom-qr="${r}" aria-label="${g(c)} QR \u09AC\u09DC \u0995\u09B0\u09C7 \u09A6\u09C7\u0996\u09C1\u09A8">
          <img src="${g(p)}" alt="${g(c)} QR Code">
        </button>`:v?`<button type="button" class="fn-qr-box" data-zoom-qr="${r}" aria-label="${g(c)} QR \u09AC\u09DC \u0995\u09B0\u09C7 \u09A6\u09C7\u0996\u09C1\u09A8">
            ${N||'<span style="font:600 11px var(--f-mono);color:#475569">QR\u2026</span>'}
          </button>`:'<div class="fn-qr-empty">\u09A8\u09AE\u09CD\u09AC\u09B0 \u09AF\u09CB\u0997 \u0995\u09B0\u09B2\u09C7 \u09B8\u09CD\u0995\u09CD\u09AF\u09BE\u09A8\u09AF\u09CB\u0997\u09CD\u09AF QR \u09A4\u09C8\u09B0\u09BF \u09B9\u09AC\u09C7</div>';return`<div class="fn-pay-card">
      <div class="fn-pay-head">
        <div class="fn-brand">
          <span class="fn-brand-mark ${r}">${r==="bkash"?"bK":"Ng"}</span>
          <div>
            <b>${g(c)}</b>
            <small>${g(d||"Personal")} Account</small>
          </div>
        </div>
        ${E?`<span class="fn-reg">${g(d||"Personal")}</span>`:""}
      </div>
      <div class="fn-pay-body">
        ${L}
        <div class="fn-pay-info">
          <div class="fn-pay-num">${E?g(E):'<span style="color:var(--muted);font-size:14px">\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09A8\u09AE\u09CD\u09AC\u09B0 \u098F\u0996\u09A8\u09CB \u09B8\u09C7\u099F \u0995\u09B0\u09C7\u09A8\u09A8\u09BF</span>'}</div>
          <p class="fn-pay-note">${g(m)}</p>
          <div class="fn-pay-btns">
            ${E?`<button type="button" class="btn ghost sm" data-copy-num="${g(E)}">\u09A8\u09AE\u09CD\u09AC\u09B0 \u0995\u09AA\u09BF</button>`:""}
            ${b||v?`<button type="button" class="btn ghost sm" data-zoom-qr="${r}">QR \u09AC\u09DC \u0995\u09B0\u09C1\u09A8</button>`:""}
          </div>
        </div>
      </div>
    </div>`}function Tt(c,r,f){let d=r.hasTarget;!d&&(a==="partial"||a==="due")&&(a="all"),d&&a==="none"&&(a="all"),!d&&o==="due_desc"&&(o="reg");let h=s.trim().toLowerCase(),m=r.students.filter(v=>a!=="all"&&v.status!==a?!1:h?v.name.toLowerCase().includes(h)||v.regNo.toLowerCase().includes(h):!0);m=m.slice().sort((v,N)=>o==="paid_desc"?N.paid-v.paid||v.regNo.localeCompare(N.regNo):o==="due_desc"&&d?N.due-v.due||v.regNo.localeCompare(N.regNo):o==="name"?v.name.localeCompare(N.name):v.regNo.localeCompare(N.regNo));let E=v=>d?v==="paid"?'<span class="fn-status paid">\u09AA\u09B0\u09BF\u09B6\u09CB\u09A7\u09BF\u09A4 \xB7 Paid</span>':v==="partial"?'<span class="fn-status partial">\u0986\u0982\u09B6\u09BF\u0995 \xB7 Partial</span>':'<span class="fn-status due">\u09AC\u09BE\u0995\u09BF \xB7 Due</span>':v==="paid"?'<span class="fn-status paid">\u099C\u09AE\u09BE \u09B9\u09DF\u09C7\u099B\u09C7 \xB7 Paid</span>':'<span class="fn-status" style="background:var(--card2);color:var(--muted)">\u099C\u09AE\u09BE \u09A8\u09C7\u0987</span>',p=d?`<button type="button" data-st-filter="all" class="${a==="all"?"on":""}">\u09B8\u09AC\u09BE\u0987 (${r.students.length})</button>
         <button type="button" data-st-filter="paid" class="${a==="paid"?"on":""}">\u09AA\u09B0\u09BF\u09B6\u09CB\u09A7\u09BF\u09A4 (${r.paidCount})</button>
         <button type="button" data-st-filter="partial" class="${a==="partial"?"on":""}">\u0986\u0982\u09B6\u09BF\u0995 (${r.partialCount})</button>
         <button type="button" data-st-filter="due" class="${a==="due"?"on":""}">\u09AC\u09BE\u0995\u09BF (${r.dueCount})</button>`:`<button type="button" data-st-filter="all" class="${a==="all"?"on":""}">\u09B8\u09AC\u09BE\u0987 (${r.students.length})</button>
         <button type="button" data-st-filter="paid" class="${a==="paid"?"on":""}">\u099C\u09AE\u09BE \u09B9\u09DF\u09C7\u099B\u09C7 (${r.depositedCount})</button>
         <button type="button" data-st-filter="none" class="${a==="none"?"on":""}">\u099C\u09AE\u09BE \u09A8\u09C7\u0987 (${r.noneCount})</button>`,b=d?8:7;return`<div class="fn-toolbar">
        <div class="fn-toolbar-left">
          <input type="search" class="fld fn-search" id="fnStuSearch" value="${g(s)}" placeholder="\u09A8\u09BE\u09AE \u09AC\u09BE \u09B0\u09C7\u099C\u09BF. \u09A8\u09AE\u09CD\u09AC\u09B0 \u09A6\u09BF\u09DF\u09C7 \u0996\u09C1\u0981\u099C\u09C1\u09A8\u2026">
          <div class="fn-filter-grp" role="group" aria-label="\u099C\u09AE\u09BE\u09B0 \u0985\u09AC\u09B8\u09CD\u09A5\u09BE \u09AB\u09BF\u09B2\u09CD\u099F\u09BE\u09B0">
            ${p}
          </div>
        </div>
        <div class="frow">
          <select class="fld" id="fnStuSort" aria-label="\u09B8\u09BE\u099C\u09BE\u09A8\u09CB\u09B0 \u09A7\u09B0\u09A8">
            <option value="reg"${o==="reg"?" selected":""}>\u09B8\u09BE\u099C\u09BE\u09A8: Reg. No.</option>
            <option value="paid_desc"${o==="paid_desc"?" selected":""}>\u09B8\u09BE\u099C\u09BE\u09A8: \u09AC\u09C7\u09B6\u09BF \u099C\u09AE\u09BE</option>
            ${d?`<option value="due_desc"${o==="due_desc"?" selected":""}>\u09B8\u09BE\u099C\u09BE\u09A8: \u09AC\u09C7\u09B6\u09BF \u09AC\u09BE\u0995\u09BF</option>`:""}
            <option value="name"${o==="name"?" selected":""}>\u09B8\u09BE\u099C\u09BE\u09A8: \u09A8\u09BE\u09AE (A\u2013Z)</option>
          </select>
          <button type="button" class="btn ghost sm" id="fnCsvBtn">CSV \u09A1\u09BE\u0989\u09A8\u09B2\u09CB\u09A1</button>
        </div>
      </div>
      <div class="fn-table-wrap">
        <table class="fn-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Reg. No.</th>
              <th>\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u09A8\u09BE\u09AE</th>
              <th class="num">\u099C\u09AE\u09BE (Paid)</th>
              ${d?'<th class="num">\u09AC\u09BE\u0995\u09BF (Due)</th>':""}
              <th>\u09AE\u09BE\u09A7\u09CD\u09AF\u09AE \u0993 \u09A4\u09BE\u09B0\u09BF\u0996</th>
              <th>\u0985\u09AC\u09B8\u09CD\u09A5\u09BE</th>
              <th style="text-align:right">\u0985\u09CD\u09AF\u09BE\u0995\u09B6\u09A8</th>
            </tr>
          </thead>
          <tbody>
            ${m.length?m.map((v,N)=>`<tr>
                  <td class="fn-reg">${String(N+1).padStart(2,"0")}</td>
                  <td class="fn-reg">${g(v.regNo)}</td>
                  <td>
                    <span class="fn-stu-name">${g(v.name)}</span>
                    ${v.entries.length>1?`<span class="fn-sub-meta">${v.entries.length} \u0995\u09BF\u09B8\u09CD\u09A4\u09BF\u09A4\u09C7 \u099C\u09AE\u09BE</span>`:""}
                  </td>
                  <td class="num"><b>${A(v.paid)}</b></td>
                  ${d?`<td class="num">${v.due>0?A(v.due):"\u09F3 0"}</td>`:""}
                  <td>${v.lastMethod?`${g(v.lastMethod)} \xB7 <span class="fn-reg">${g(v.lastDate)}</span>`:'<span class="fn-reg">\u2014</span>'}</td>
                  <td>${E(v.status)}</td>
                  <td>
                    <div class="fn-row-acts">
                      <button type="button" class="btn ghost sm" data-view-stu="${g(v.regNo)}">${v.entries.length?"\u09B9\u09BF\u09B8\u09BE\u09AC":"\u09AC\u09BF\u09B8\u09CD\u09A4\u09BE\u09B0\u09BF\u09A4"}</button>
                      ${f?`<button type="button" class="btn pri sm" data-quick-pay="${g(v.regNo)}">+ \u099C\u09AE\u09BE</button>`:""}
                    </div>
                  </td>
                </tr>`).join(""):`<tr><td colspan="${b}" style="text-align:center;padding:28px;color:var(--muted)">\u09AB\u09BF\u09B2\u09CD\u099F\u09BE\u09B0 \u0985\u09A8\u09C1\u09AF\u09BE\u09DF\u09C0 \u0995\u09CB\u09A8\u09CB \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0 \u09AA\u09BE\u0993\u09DF\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF\u0964</td></tr>`}
          </tbody>
        </table>
      </div>`}function j(c,r,f){let d=l.trim().toLowerCase(),h=new Map;for(let p of c.expenses)h.set(p.category||"\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF",(h.get(p.category||"\u0985\u09A8\u09CD\u09AF\u09BE\u09A8\u09CD\u09AF")||0)+(Number(p.amount)||0));let m=c.expenses.filter(p=>u!=="all"&&p.category!==u?!1:d?p.title.toLowerCase().includes(d)||p.category.toLowerCase().includes(d)||p.spentBy.toLowerCase().includes(d)||p.note.toLowerCase().includes(d):!0).sort((p,b)=>String(b.spentDate).localeCompare(String(p.spentDate))),E=Array.from(h.entries()).sort((p,b)=>b[1]-p[1]);return`${E.length?`<div class="fn-cat-grid">
            ${E.map(([p,b])=>{let v=r.totalSpent>0?Math.round(b/r.totalSpent*100):0;return`<div class="fn-cat-item">
                  <div class="fn-cat-top"><b>${g(p)}</b><span>${A(b)} (${v}%)</span></div>
                  <div class="fn-prog"><div class="fn-prog-fill" style="width:${v}%"></div></div>
                </div>`}).join("")}
          </div>`:""}
    <div class="fn-toolbar">
      <div class="fn-toolbar-left">
        <input type="search" class="fld fn-search" id="fnExpSearch" value="${g(l)}" placeholder="\u0995\u09CB\u09A8 \u0995\u09BE\u099C\u09C7 \u0996\u09B0\u099A \u0996\u09C1\u0981\u099C\u09C1\u09A8\u2026">
        <select class="fld" id="fnExpCat" aria-label="\u0996\u09B0\u099A\u09C7\u09B0 \u0996\u09BE\u09A4">
          <option value="all"${u==="all"?" selected":""}>\u09B8\u09AC \u0996\u09BE\u09A4 (${c.expenses.length})</option>
          ${le.map(p=>`<option value="${g(p)}"${u===p?" selected":""}>${g(p)}</option>`).join("")}
        </select>
      </div>
      ${f?'<button type="button" class="btn pri sm" id="fnAddExpInline">+ \u09A8\u09A4\u09C1\u09A8 \u0996\u09B0\u099A \u09AF\u09CB\u0997</button>':""}
    </div>
    ${m.length?`<div class="fn-table-wrap">
            <table class="fn-table">
              <thead>
                <tr>
                  <th>\u09A4\u09BE\u09B0\u09BF\u0996</th>
                  <th>\u0995\u09CB\u09A8 \u0995\u09BE\u099C\u09C7 \u0996\u09B0\u099A (Purpose)</th>
                  <th>\u0996\u09BE\u09A4</th>
                  <th>\u09A6\u09BE\u09DF\u09BF\u09A4\u09CD\u09AC\u09B6\u09C0\u09B2</th>
                  <th class="num">\u09AA\u09B0\u09BF\u09AE\u09BE\u09A3</th>
                  <th>\u09AD\u09BE\u0989\u099A\u09BE\u09B0</th>
                  ${f?'<th style="text-align:right">\u0985\u09CD\u09AF\u09BE\u0995\u09B6\u09A8</th>':""}
                </tr>
              </thead>
              <tbody>
                ${m.map(p=>`<tr>
                  <td class="fn-reg">${g(p.spentDate)}</td>
                  <td>
                    <span class="fn-stu-name">${g(p.title)}</span>
                    ${p.note?`<span class="fn-sub-meta">${g(p.note)}</span>`:""}
                  </td>
                  <td>${g(p.category)}</td>
                  <td>${p.spentBy?g(p.spentBy):'<span class="fn-reg">\u2014</span>'}</td>
                  <td class="num"><b>${A(p.amount)}</b></td>
                  <td>${Q(p.receiptUrl)?`<a class="btn ghost sm" href="${g(Q(p.receiptUrl))}" target="_blank" rel="noopener">\u09B0\u09B8\u09BF\u09A6</a>`:'<span class="fn-reg">\u2014</span>'}</td>
                  ${f?`<td>
                          <div class="fn-row-acts">
                            <button type="button" class="btn ghost sm" data-edit-exp="${g(p.id)}">\u098F\u09A1\u09BF\u099F</button>
                            <button type="button" class="btn ghost sm" data-del-exp="${g(p.id)}">\u09AE\u09C1\u099B\u09C1\u09A8</button>
                          </div>
                        </td>`:""}
                </tr>`).join("")}
              </tbody>
            </table>
          </div>`:`<div class="empty-state">
            <b>\u098F\u0996\u09A8\u09CB \u0995\u09CB\u09A8\u09CB \u0996\u09B0\u099A\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC \u09AF\u09CB\u0997 \u0995\u09B0\u09BE \u09B9\u09DF\u09A8\u09BF</b>
            <span>\u09AC\u09CD\u09AF\u09BE\u099A \u09AB\u09BE\u09A8\u09CD\u09A1 \u09A5\u09C7\u0995\u09C7 \u0995\u09CB\u09A8\u09CB \u0996\u09B0\u099A \u09B9\u09B2\u09C7 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u098F\u0996\u09BE\u09A8\u09C7 \u09A4\u09BE\u09B0\u09BF\u0996, \u0996\u09BE\u09A4 \u0993 \u09B0\u09B8\u09BF\u09A6\u09B8\u09B9 \u09AF\u09C1\u0995\u09CD\u09A4 \u0995\u09B0\u09AC\u09C7\u09A8\u0964</span>
            ${f?'<button type="button" class="btn pri sm" id="fnAddExpEmpty" style="margin-top:8px">+ \u09AA\u09CD\u09B0\u09A5\u09AE \u0996\u09B0\u099A \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8</button>':""}
          </div>`}`}function K(c){let r=[...c.contributions.map(f=>({kind:"in",id:f.id,date:f.paidDate,title:`${f.studentName} (${f.regNo})`,meta:`${f.method}${f.trxId?` \xB7 Trx: ${f.trxId}`:""}${f.note?` \xB7 ${f.note}`:""}`,amount:Number(f.amount)||0})),...c.expenses.map(f=>({kind:"out",id:f.id,date:f.spentDate,title:f.title,meta:`${f.category}${f.spentBy?` \xB7 ${f.spentBy}`:""}${f.note?` \xB7 ${f.note}`:""}`,amount:Number(f.amount)||0}))].sort((f,d)=>String(d.date).localeCompare(String(f.date)));return r.length?`<ul class="fn-act-list">
      ${r.map(f=>`<li class="fn-act-item">
          <div class="fn-act-main">
            <b>${g(f.title)}</b>
            <small>${g(f.date)} \xB7 ${f.kind==="in"?"\u099C\u09AE\u09BE":"\u0996\u09B0\u099A"} \xB7 ${g(f.meta)}</small>
          </div>
          <div class="fn-act-amt ${f.kind}">${f.kind==="in"?"+":"\u2212"} ${A(f.amount)}</div>
        </li>`).join("")}
    </ul>`:`<div class="empty-state">
        <b>\u098F\u0996\u09A8\u09CB \u0995\u09CB\u09A8\u09CB \u09B2\u09C7\u09A8\u09A6\u09C7\u09A8 \u09B0\u09C7\u0995\u09B0\u09CD\u09A1 \u09B9\u09DF\u09A8\u09BF</b>
        <span>\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09A6\u09C7\u09B0 \u099C\u09AE\u09BE \u09AC\u09BE \u0996\u09B0\u099A\u09C7\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09AF\u09CB\u0997 \u09B9\u09B2\u09C7 \u098F\u0996\u09BE\u09A8\u09C7 \u09B8\u09AE\u09DF\u09BE\u09A8\u09C1\u0995\u09CD\u09B0\u09AE\u09BF\u0995 \u09B9\u09BF\u09B8\u09BE\u09AC \u09A6\u09C7\u0996\u09BE \u09AF\u09BE\u09AC\u09C7\u0964</span>
      </div>`}function J(c,r,f){if(!i)return"";if(i.type==="login")return`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09B2\u0997\u0987\u09A8">
        <div class="fn-modal sm">
          <div class="fn-modal-hd">
            <h3>\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09B2\u0997\u0987\u09A8 (Batch Funds)</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <p class="fn-pay-note">\u09AC\u09CD\u09AF\u09BE\u099A \u09AB\u09BE\u09A8\u09CD\u09A1\u09C7\u09B0 \u099C\u09AE\u09BE, \u0996\u09B0\u099A \u098F\u09AC\u0982 bKash/Nagad QR \u09B6\u09C1\u09A7\u09C1\u09AE\u09BE\u09A4\u09CD\u09B0 \u0985\u09A8\u09C1\u09AE\u09CB\u09A6\u09BF\u09A4 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AA\u09B0\u09BF\u09AC\u09B0\u09CD\u09A4\u09A8 \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8\u0964</p>
          <form id="fnLoginForm" class="fn-form">
            <label class="fn-field"><span>\u0987\u0989\u099C\u09BE\u09B0\u09A8\u09C7\u09AE</span><input class="fld" id="fnLoginUser" type="text" placeholder="admin" required></label>
            <label class="fn-field"><span>\u09AA\u09BE\u09B8\u0993\u09AF\u09BC\u09BE\u09B0\u09CD\u09A1</span><input class="fld" id="fnLoginPass" type="password" placeholder="\u2022\u2022\u2022\u2022\u2022\u2022\u2022\u2022" required></label>
            ${i.error?`<p class="fn-err">${g(i.error)}</p>`:""}
            <div class="frow">
              <button type="submit" class="btn pri"${y?" disabled":""}>${y?"\u09AF\u09BE\u099A\u09BE\u0987 \u09B9\u099A\u09CD\u099B\u09C7\u2026":"\u09B2\u0997\u0987\u09A8 \u0995\u09B0\u09C1\u09A8"}</button>
              <button type="button" class="btn ghost" id="fnGoogleLogin"${y?" disabled":""}>Google \u09A6\u09BF\u09DF\u09C7 \u09B2\u0997\u0987\u09A8</button>
            </div>
          </form>
        </div>
      </div>`;if(i.type==="qr"){let d=Q(i.qrUrl),h=d?"":$.get(i.number.trim())||"",m=i.gateway==="bkash"?"bKash":"Nagad";return`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="${m} QR">
        <div class="fn-modal sm">
          <div class="fn-modal-hd">
            <h3>${m} (${g(i.accountType)}) QR \u0995\u09CB\u09A1</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <div class="fn-qr-zoom-stage">
            ${d?`<img src="${g(d)}" alt="${m} QR">`:h}
          </div>
          <div style="text-align:center">
            <div class="fn-pay-num">${g(i.number||"")}</div>
            <p class="fn-pay-note" style="margin-top:4px">${g(c.config.paymentNote)}</p>
          </div>
          <div class="frow" style="justify-content:center">
            ${i.number?`<button type="button" class="btn pri sm" data-copy-num="${g(i.number)}">\u09A8\u09AE\u09CD\u09AC\u09B0 \u0995\u09AA\u09BF \u0995\u09B0\u09C1\u09A8</button>`:""}
            <button type="button" class="btn ghost sm" data-close-modal>\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8</button>
          </div>
        </div>
      </div>`}if(i.type==="deposit"){let d=i.edit,h=d?.regNo||i.prefillRegNo||wt[0].regNo,m=r.students.find(p=>p.regNo===h),E=d?d.amount:m&&m.due>0?m.due:r.target||500;return`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u099C\u09AE\u09BE \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF">
        <div class="fn-modal">
          <div class="fn-modal-hd">
            <h3>${d?"\u099C\u09AE\u09BE\u09B0 \u09A4\u09A5\u09CD\u09AF \u09B8\u0982\u09B6\u09CB\u09A7\u09A8":"\u09A8\u09A4\u09C1\u09A8 \u099F\u09BE\u0995\u09BE \u099C\u09AE\u09BE \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8"}</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <form id="fnDepositForm" class="fn-form" data-edit-id="${g(d?.id||"")}">
            <label class="fn-field">
              <span>\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0 \u09A8\u09BF\u09B0\u09CD\u09AC\u09BE\u099A\u09A8 \u0995\u09B0\u09C1\u09A8 *</span>
              <select class="fld" id="fnDepStudent" required>
                ${r.students.map(p=>`<option value="${g(p.regNo)}::${g(p.name)}"${p.regNo===h?" selected":""}>${g(p.regNo)} \u2014 ${g(p.name)} (\u099C\u09AE\u09BE: \u09F3${p.paid})</option>`).join("")}
              </select>
            </label>
            <div class="fn-grid2">
              <label class="fn-field">
                <span>\u099C\u09AE\u09BE\u09B0 \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3 (\u09F3) *</span>
                <input class="fld" id="fnDepAmount" type="number" min="1" step="1" value="${E}" required>
              </label>
              <label class="fn-field">
                <span>\u09AE\u09BE\u09A7\u09CD\u09AF\u09AE (Method)</span>
                <select class="fld" id="fnDepMethod">
                  ${Ca.map(p=>`<option value="${p}"${(d?.method||"bKash")===p?" selected":""}>${p}</option>`).join("")}
                </select>
              </label>
            </div>
            <div class="fn-grid2">
              <label class="fn-field">
                <span>\u09A4\u09BE\u09B0\u09BF\u0996</span>
                <input class="fld" id="fnDepDate" type="date" value="${g(d?.paidDate||de())}" required>
              </label>
              <label class="fn-field">
                <span>TrxID / \u09B0\u09C7\u09AB\u09BE\u09B0\u09C7\u09A8\u09CD\u09B8 (\u0990\u099A\u09CD\u099B\u09BF\u0995)</span>
                <input class="fld" id="fnDepTrx" type="text" value="${g(d?.trxId||"")}" placeholder="\u09AF\u09C7\u09AE\u09A8: BGH7X92K1">
              </label>
            </div>
            <label class="fn-field">
              <span>\u09A8\u09CB\u099F (\u0990\u099A\u09CD\u099B\u09BF\u0995)</span>
              <input class="fld" id="fnDepNote" type="text" value="${g(d?.note||"")}" placeholder="\u09AF\u09C7\u09AE\u09A8: \u09E7\u09AE \u0995\u09BF\u09B8\u09CD\u09A4\u09BF \u09AC\u09BE \u09B2\u09CD\u09AF\u09BE\u09AC \u09AB\u09BF">
            </label>
            <div class="frow">
              <button type="submit" class="btn pri"${y?" disabled":""}>${y?"\u09B8\u09C7\u09AD \u09B9\u099A\u09CD\u099B\u09C7\u2026":d?"\u0986\u09AA\u09A1\u09C7\u099F \u0995\u09B0\u09C1\u09A8":"\u099C\u09AE\u09BE \u09B8\u09C7\u09AD \u0995\u09B0\u09C1\u09A8"}</button>
              <button type="button" class="btn ghost" data-close-modal>\u09AC\u09BE\u09A4\u09BF\u09B2</button>
            </div>
          </form>
        </div>
      </div>`}if(i.type==="expense"){let d=i.edit;return`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u0996\u09B0\u099A \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF">
        <div class="fn-modal">
          <div class="fn-modal-hd">
            <h3>${d?"\u0996\u09B0\u099A\u09C7\u09B0 \u09A4\u09A5\u09CD\u09AF \u09B8\u0982\u09B6\u09CB\u09A7\u09A8":"\u09A8\u09A4\u09C1\u09A8 \u0996\u09B0\u099A \u09AF\u09CB\u0997 \u0995\u09B0\u09C1\u09A8"}</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <form id="fnExpenseForm" class="fn-form" data-edit-id="${g(d?.id||"")}">
            <label class="fn-field">
              <span>\u0995\u09CB\u09A8 \u0995\u09BE\u099C\u09C7 \u0996\u09B0\u099A \u09B9\u09DF\u09C7\u099B\u09C7 *</span>
              <input class="fld" id="fnExpTitle" type="text" value="${g(d?.title||"")}" placeholder="\u09AF\u09C7\u09AE\u09A8: Biochemistry Lab Manual Print (32 copies)" required>
            </label>
            <div class="fn-grid2">
              <label class="fn-field">
                <span>\u0996\u09BE\u09A4 (Category)</span>
                <select class="fld" id="fnExpCatInput">
                  ${le.map(h=>`<option value="${g(h)}"${(d?.category||le[0])===h?" selected":""}>${g(h)}</option>`).join("")}
                </select>
              </label>
              <label class="fn-field">
                <span>\u0996\u09B0\u099A\u09C7\u09B0 \u09AA\u09B0\u09BF\u09AE\u09BE\u09A3 (\u09F3) *</span>
                <input class="fld" id="fnExpAmt" type="number" min="1" step="1" value="${d?.amount||""}" placeholder="500" required>
              </label>
            </div>
            <div class="fn-grid2">
              <label class="fn-field">
                <span>\u09A4\u09BE\u09B0\u09BF\u0996</span>
                <input class="fld" id="fnExpDate" type="date" value="${g(d?.spentDate||de())}" required>
              </label>
              <label class="fn-field">
                <span>\u0996\u09B0\u099A \u0995\u09B0\u09C7\u099B\u09C7\u09A8 (\u0990\u099A\u09CD\u099B\u09BF\u0995)</span>
                <input class="fld" id="fnExpBy" type="text" value="${g(d?.spentBy||"")}" placeholder="\u09AF\u09C7\u09AE\u09A8: CR / \u0995\u09CB\u09B7\u09BE\u09A7\u09CD\u09AF\u0995\u09CD\u09B7">
              </label>
            </div>
            <label class="fn-field">
              <span>\u09AC\u09BF\u09B8\u09CD\u09A4\u09BE\u09B0\u09BF\u09A4 \u09A8\u09CB\u099F (\u0990\u099A\u09CD\u099B\u09BF\u0995)</span>
              <input class="fld" id="fnExpNote" type="text" value="${g(d?.note||"")}" placeholder="\u09A6\u09CB\u0995\u09BE\u09A8 \u09AC\u09BE \u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09B8\u0982\u0996\u09CD\u09AF\u09BE">
            </label>
            <label class="fn-field">
              <span>\u09AD\u09BE\u0989\u099A\u09BE\u09B0 / \u09B0\u09B8\u09BF\u09A6\u09C7\u09B0 \u099B\u09AC\u09BF \u09AC\u09BE PDF \u0986\u09AA\u09B2\u09CB\u09A1 (\u0990\u099A\u09CD\u099B\u09BF\u0995)</span>
              <input class="fld" id="fnExpFile" type="file" accept=".png,.jpg,.jpeg,.webp,.pdf">
              ${Q(d?.receiptUrl)?`<small class="fn-sub-meta">\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09B0\u09B8\u09BF\u09A6: <a href="${g(Q(d?.receiptUrl))}" target="_blank" rel="noopener">\u09A6\u09C7\u0996\u09C1\u09A8</a></small>`:""}
            </label>
            <input type="hidden" id="fnExpExistingUrl" value="${g(Q(d?.receiptUrl))}">
            <div class="frow">
              <button type="submit" class="btn pri"${y?" disabled":""}>${y?"\u09B8\u09C7\u09AD \u09B9\u099A\u09CD\u099B\u09C7\u2026":d?"\u0986\u09AA\u09A1\u09C7\u099F \u0995\u09B0\u09C1\u09A8":"\u0996\u09B0\u099A \u09B8\u09C7\u09AD \u0995\u09B0\u09C1\u09A8"}</button>
              <button type="button" class="btn ghost" data-close-modal>\u09AC\u09BE\u09A4\u09BF\u09B2</button>
            </div>
          </form>
        </div>
      </div>`}if(i.type==="config"){let d=c.config,h=r.students.length||32,m=d.totalBatchTarget>0?d.totalBatchTarget:d.targetPerStudent>0?d.targetPerStudent*h:0,E=d.targetPerStudent>0?d.targetPerStudent:m>0?Math.ceil(m/h):0,p=E>0||m>0?`\u09AA\u09C1\u09B0\u09CB \u09AC\u09CD\u09AF\u09BE\u099A (${h} \u099C\u09A8) \u09A5\u09C7\u0995\u09C7 \u09AE\u09CB\u099F ${A(m||E*h)} \u09A4\u09CB\u09B2\u09BE \u09B9\u09AC\u09C7 \u2014 \u09AD\u09BE\u0997\u09C7 \u099C\u09A8\u09AA\u09CD\u09B0\u09A4\u09BF \u09AA\u09DC\u09C7 ${A(E)}`:"\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u09E6 \u09A5\u09BE\u0995\u09B2\u09C7 \u09AC\u0995\u09C7\u09DF\u09BE (Due) \u09A6\u09C7\u0996\u09BE\u09AC\u09C7 \u09A8\u09BE \u2014 \u09B6\u09C1\u09A7\u09C1 \u0995\u09C7 \u0995\u09A4 \u099F\u09BE\u0995\u09BE \u099C\u09AE\u09BE \u09A6\u09BF\u09DF\u09C7\u099B\u09C7 \u09A4\u09BE \u09A6\u09C7\u0996\u09BE\u09AC\u09C7\u0964";return`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u09AB\u09BE\u09A8\u09CD\u09A1 \u0993 QR \u09B8\u09C7\u099F\u09BF\u0982\u09B8">
        <div class="fn-modal">
          <div class="fn-modal-hd">
            <h3>\u09AC\u09CD\u09AF\u09BE\u099A \u09AB\u09BE\u09A8\u09CD\u09A1 \u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE, bKash \u0993 Nagad QR</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <form id="fnConfigForm" class="fn-form">
            <div class="fn-grid2">
              <label class="fn-field">
                <span>\u09AB\u09BE\u09A8\u09CD\u09A1\u09C7\u09B0 \u09B6\u09BF\u09B0\u09CB\u09A8\u09BE\u09AE</span>
                <input class="fld" id="fnCfgTitle" type="text" value="${g(d.fundTitle)}" required>
              </label>
              <label class="fn-field">
                <span>\u09B8\u09C7\u09AE\u09BF\u09B8\u09CD\u099F\u09BE\u09B0 / \u09B8\u09C7\u09B6\u09A8 \u09B2\u09C7\u09AC\u09C7\u09B2</span>
                <input class="fld" id="fnCfgSem" type="text" value="${g(d.semesterLabel)}">
              </label>
            </div>
            <div class="fn-calc-box">
              <div class="fn-calc-top">
                <b>\u09AC\u09CD\u09AF\u09BE\u099A \u0995\u09BE\u09B2\u09C7\u0995\u09B6\u09A8 \u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE (${h} \u099C\u09A8 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0)</b>
                <button type="button" class="btn ghost sm" id="fnClearTargetBtn">\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u09AC\u09A8\u09CD\u09A7 (\u09E6)</button>
              </div>
              <div class="fn-grid2">
                <label class="fn-field">
                  <span>\u09AA\u09C1\u09B0\u09CB \u09AC\u09CD\u09AF\u09BE\u099A \u09A5\u09C7\u0995\u09C7 \u09AE\u09CB\u099F \u09A4\u09C1\u09B2\u09AC\u09CB (\u09F3)</span>
                  <input class="fld" id="fnCfgBatchTotal" type="number" min="0" step="1" value="${m}" placeholder="\u09AF\u09C7\u09AE\u09A8: 16000">
                </label>
                <label class="fn-field">
                  <span>\u099C\u09A8\u09AA\u09CD\u09B0\u09A4\u09BF \u09AD\u09BE\u0997\u09C7 \u09AA\u09DC\u09C7 (\u09F3)</span>
                  <input class="fld" id="fnCfgTarget" type="number" min="0" step="1" value="${E}" placeholder="\u09AF\u09C7\u09AE\u09A8: 500">
                </label>
              </div>
              <div class="fn-calc-hint" id="fnCfgCalcSummary">${g(p)}</div>
            </div>
            <div class="fn-grid2">
              <label class="fn-field">
                <span>bKash \u09A8\u09AE\u09CD\u09AC\u09B0</span>
                <input class="fld" id="fnCfgBkash" type="tel" value="${g(d.bkashNumber)}" placeholder="01XXXXXXXXX">
              </label>
              <label class="fn-field">
                <span>bKash \u09A7\u09B0\u09A8</span>
                <select class="fld" id="fnCfgBkashType">
                  ${["Personal","Merchant","Agent"].map(b=>`<option value="${b}"${d.bkashType===b?" selected":""}>${b}</option>`).join("")}
                </select>
              </label>
            </div>
            <label class="fn-field">
              <span>\u0985\u09AB\u09BF\u09B6\u09BF\u09DF\u09BE\u09B2 bKash QR \u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 (\u0990\u099A\u09CD\u099B\u09BF\u0995 \u2014 \u09A8\u09BE \u09A6\u09BF\u09B2\u09C7 \u0985\u099F\u09CB QR \u09B9\u09AC\u09C7)</span>
              <input class="fld" id="fnCfgBkashFile" type="file" accept=".png,.jpg,.jpeg,.webp">
              ${Q(d.bkashQrUrl)?`<div class="frow" style="margin-top:4px"><a class="btn ghost sm" href="${g(Q(d.bkashQrUrl))}" target="_blank" rel="noopener">\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 QR</a><button type="button" class="btn ghost sm" id="fnClearBkashQr">\u0995\u09BE\u09B8\u09CD\u099F\u09AE QR \u09B8\u09B0\u09BE\u09A8</button></div>`:""}
            </label>
            <input type="hidden" id="fnCfgBkashUrl" value="${g(Q(d.bkashQrUrl))}">

            <div class="fn-grid2">
              <label class="fn-field">
                <span>Nagad \u09A8\u09AE\u09CD\u09AC\u09B0</span>
                <input class="fld" id="fnCfgNagad" type="tel" value="${g(d.nagadNumber)}" placeholder="01XXXXXXXXX">
              </label>
              <label class="fn-field">
                <span>Nagad \u09A7\u09B0\u09A8</span>
                <select class="fld" id="fnCfgNagadType">
                  ${["Personal","Merchant","Agent"].map(b=>`<option value="${b}"${d.nagadType===b?" selected":""}>${b}</option>`).join("")}
                </select>
              </label>
            </div>
            <label class="fn-field">
              <span>\u0985\u09AB\u09BF\u09B6\u09BF\u09DF\u09BE\u09B2 Nagad QR \u099B\u09AC\u09BF \u0986\u09AA\u09B2\u09CB\u09A1 (\u0990\u099A\u09CD\u099B\u09BF\u0995 \u2014 \u09A8\u09BE \u09A6\u09BF\u09B2\u09C7 \u0985\u099F\u09CB QR \u09B9\u09AC\u09C7)</span>
              <input class="fld" id="fnCfgNagadFile" type="file" accept=".png,.jpg,.jpeg,.webp">
              ${Q(d.nagadQrUrl)?`<div class="frow" style="margin-top:4px"><a class="btn ghost sm" href="${g(Q(d.nagadQrUrl))}" target="_blank" rel="noopener">\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 QR</a><button type="button" class="btn ghost sm" id="fnClearNagadQr">\u0995\u09BE\u09B8\u09CD\u099F\u09AE QR \u09B8\u09B0\u09BE\u09A8</button></div>`:""}
            </label>
            <input type="hidden" id="fnCfgNagadUrl" value="${g(Q(d.nagadQrUrl))}">

            <label class="fn-field">
              <span>\u09AA\u09C7\u09AE\u09C7\u09A8\u09CD\u099F \u09A8\u09BF\u09B0\u09CD\u09A6\u09C7\u09B6\u09A8\u09BE (Note)</span>
              <textarea class="fld" id="fnCfgNote" rows="2">${g(d.paymentNote)}</textarea>
            </label>
            <div class="frow">
              <button type="submit" class="btn pri"${y?" disabled":""}>${y?"\u09B8\u09C7\u09AD \u09B9\u099A\u09CD\u099B\u09C7\u2026":"\u09B8\u09C7\u099F\u09BF\u0982\u09B8 \u09B8\u09C7\u09AD \u0995\u09B0\u09C1\u09A8"}</button>
              <button type="button" class="btn ghost" data-close-modal>\u09AC\u09BE\u09A4\u09BF\u09B2</button>
            </div>
          </form>
        </div>
      </div>`}if(i.type==="student"){let d=i.regNo,h=r.students.find(m=>m.regNo===d);return h?`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u099C\u09AE\u09BE\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC">
        <div class="fn-modal">
          <div class="fn-modal-hd">
            <div>
              <h3>${g(h.name)}</h3>
              <span class="fn-reg">Reg. No: ${g(h.regNo)}</span>
            </div>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          ${r.hasTarget?`<div class="fn-grid2">
                  <div class="fn-kpi" style="padding:12px 14px">
                    <span class="fn-kpi-lbl">\u09AE\u09CB\u099F \u099C\u09AE\u09BE</span>
                    <div class="fn-kpi-val pos" style="font-size:20px">${A(h.paid)}</div>
                  </div>
                  <div class="fn-kpi" style="padding:12px 14px">
                    <span class="fn-kpi-lbl">\u09AC\u09BE\u0995\u09BF (Due)</span>
                    <div class="fn-kpi-val ${h.due>0?"warn":""}" style="font-size:20px">${A(h.due)}</div>
                  </div>
                </div>`:`<div class="fn-kpi" style="padding:12px 14px">
                  <span class="fn-kpi-lbl">\u09AE\u09CB\u099F \u099C\u09AE\u09BE</span>
                  <div class="fn-kpi-val pos" style="font-size:20px">${A(h.paid)}</div>
                </div>`}
          ${h.entries.length?`<ul class="fn-stmt-list">
                  ${h.entries.map(m=>`<li>
                    <div>
                      <b>${A(m.amount)} \xB7 ${g(m.method)}</b>
                      <small class="fn-sub-meta">${g(m.paidDate)}${m.trxId?` \xB7 Trx: ${g(m.trxId)}`:""}${m.note?` \xB7 ${g(m.note)}`:""}</small>
                    </div>
                    ${f?`<div class="frow">
                            <button type="button" class="btn ghost sm" data-edit-dep="${g(m.id)}">\u098F\u09A1\u09BF\u099F</button>
                            <button type="button" class="btn ghost sm" data-del-dep="${g(m.id)}">\u09AE\u09C1\u099B\u09C1\u09A8</button>
                          </div>`:""}
                  </li>`).join("")}
                </ul>`:'<p class="fn-pay-note" style="padding:12px 0">\u098F\u0987 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u0995\u09CB\u09A8\u09CB \u099C\u09AE\u09BE \u098F\u0996\u09A8\u09CB \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u0995\u09B0\u09BE \u09B9\u09DF\u09A8\u09BF\u0964</p>'}
          <div class="frow">
            ${f?`<button type="button" class="btn pri sm" data-quick-pay="${g(h.regNo)}">+ \u09A8\u09A4\u09C1\u09A8 \u099C\u09AE\u09BE \u09AF\u09CB\u0997</button>`:""}
            <button type="button" class="btn ghost sm" data-close-modal>\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8</button>
          </div>
        </div>
      </div>`:""}return i.type==="confirm"?`<div class="fn-backdrop" role="dialog" aria-modal="true" aria-label="\u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8">
        <div class="fn-modal sm">
          <div class="fn-modal-hd">
            <h3>\u09A8\u09BF\u09B6\u09CD\u099A\u09BF\u09A4 \u0995\u09B0\u09C1\u09A8</h3>
            <button type="button" class="fn-x" data-close-modal aria-label="\u09AC\u09A8\u09CD\u09A7 \u0995\u09B0\u09C1\u09A8">\xD7</button>
          </div>
          <p class="fn-pay-note" style="font-size:14px;color:var(--ink)">${g(i.message)}</p>
          <div class="frow">
            <button type="button" class="btn pri sm" id="fnConfirmYes"${y?" disabled":""}>${y?"\u09AE\u09C1\u099B\u09BE \u09B9\u099A\u09CD\u099B\u09C7\u2026":"\u09B9\u09CD\u09AF\u09BE\u0981, \u09AE\u09C1\u099B\u09C7 \u09AB\u09C7\u09B2\u09C1\u09A8"}</button>
            <button type="button" class="btn ghost sm" data-close-modal>\u09AC\u09BE\u09A4\u09BF\u09B2</button>
          </div>
        </div>
      </div>`:""}async function ct(c){let r=[],f=c.config.bkashNumber.trim(),d=c.config.nagadNumber.trim();f&&!c.config.bkashQrUrl&&!$.has(f)&&r.push(st(f).then(()=>{})),d&&!c.config.nagadQrUrl&&!$.has(d)&&r.push(st(d).then(()=>{})),r.length&&(await Promise.all(r),C())}function hn(c,r){let h=[r.hasTarget?["Reg No","Student Name","Paid (BDT)","Due (BDT)","Status","Last Method","Last Paid Date"]:["Reg No","Student Name","Paid (BDT)","Status","Last Method","Last Paid Date"],...r.students.map(b=>r.hasTarget?[b.regNo,b.name,String(b.paid),String(b.due),b.status.toUpperCase(),b.lastMethod||"",b.lastDate||""]:[b.regNo,b.name,String(b.paid),b.paid>0?"DEPOSITED":"NO DEPOSIT",b.lastMethod||"",b.lastDate||""]),[],["Expense Date","Purpose","Category","Amount (BDT)","Spent By","Note"],...c.expenses.map(b=>[b.spentDate,b.title,b.category,String(b.amount),b.spentBy,b.note])].map(b=>b.map(v=>`"${String(v??"").replace(/"/g,'""')}"`).join(",")).join(`
`),m=new Blob(["\uFEFF"+h],{type:"text/csv;charset=utf-8;"}),E=URL.createObjectURL(m),p=document.createElement("a");p.href=E,p.download=`GENESIS22-Batch-Funds-${de()}.csv`,p.click(),setTimeout(()=>URL.revokeObjectURL(E),1e3),D("CSV \u09AB\u09BE\u09A8\u09CD\u09A1 \u09B8\u09CD\u099F\u09C7\u099F\u09AE\u09C7\u09A8\u09CD\u099F \u09A1\u09BE\u0989\u09A8\u09B2\u09CB\u09A1 \u09B9\u09DF\u09C7\u099B\u09C7")}function mn(c){let f=2*Math.PI*42,d=Math.max(0,c.totalCollected),h=Math.max(0,c.totalSpent),m=Math.max(0,c.balance),E=Math.max(1,d,h),p=d>0?Math.min(1,m/E):0,b=d>0||h>0?Math.min(1-p,h/E):0,v=f*p,N=f*b,L=d>0?Math.round(h/d*100):0,w=Math.max(1,c.students.length),T=Math.round((c.hasTarget?c.paidCount:c.depositedCount)/w*100),P=c.hasTarget?Math.round(c.partialCount/w*100):0,q=Math.max(0,100-T-P);return`<div class="fn-viz-grid">
      <div class="fn-viz-card">
        <div class="fn-viz-hd">
          <b>\u09AB\u09BE\u09A8\u09CD\u09A1 \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \u0993 \u0996\u09B0\u099A \u09AC\u09A3\u09CD\u099F\u09A8</b>
          <span class="fn-reg">${d>0?`${L}% \u09AC\u09CD\u09AF\u09AC\u09B9\u09C3\u09A4`:"\u0995\u09CB\u09A8\u09CB \u099C\u09AE\u09BE \u09A8\u09C7\u0987"}</span>
        </div>
        <div class="fn-donut-wrap">
          <div class="fn-donut-svg">
            <svg viewBox="0 0 112 112" width="112" height="112" role="img" aria-label="Treasury balance donut chart">
              <circle cx="56" cy="56" r="42" fill="none" stroke="var(--line2)" stroke-width="14"/>
              ${v>0?`<circle cx="56" cy="56" r="42" fill="none" stroke="#16A34A" stroke-width="14" stroke-dasharray="${v.toFixed(2)} ${f.toFixed(2)}" transform="rotate(-90 56 56)"/>`:""}
              ${N>0?`<circle cx="56" cy="56" r="42" fill="none" stroke="var(--signal)" stroke-width="14" stroke-dasharray="${N.toFixed(2)} ${f.toFixed(2)}" stroke-dashoffset="-${v.toFixed(2)}" transform="rotate(-90 56 56)"/>`:""}
            </svg>
            <div class="fn-donut-center">
              <b>${d>0?`${Math.max(0,100-L)}%`:"0%"}</b>
              <small>\u0985\u09AC\u09B6\u09BF\u09B7\u09CD\u099F</small>
            </div>
          </div>
          <div class="fn-viz-leg">
            <div><i style="background:var(--accent)"></i><span>\u09AE\u09CB\u099F \u099C\u09AE\u09BE</span><b>${A(d)}</b></div>
            <div><i style="background:var(--signal)"></i><span>\u09AE\u09CB\u099F \u0996\u09B0\u099A</span><b>${A(h)}</b></div>
            <div><i style="background:#16A34A"></i><span>\u0985\u09AC\u09B6\u09BF\u09B7\u09CD\u099F</span><b>${A(c.balance)}</b></div>
          </div>
        </div>
      </div>

      <div class="fn-viz-card">
        <div class="fn-viz-hd">
          <b>\u09AC\u09CD\u09AF\u09BE\u099A \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09A6\u09C7\u09B0 \u099C\u09AE\u09BE\u09B0 \u0985\u09A8\u09C1\u09AA\u09BE\u09A4</b>
          <span class="fn-reg">${c.students.length} \u099C\u09A8 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0</span>
        </div>
        <div class="fn-dist-bar" role="img" aria-label="Student payment distribution">
          ${T>0?`<span class="seg-paid" style="width:${T}%"></span>`:""}
          ${P>0?`<span class="seg-part" style="width:${P}%"></span>`:""}
          ${q>0?`<span class="seg-due" style="width:${q}%"></span>`:""}
        </div>
        <div class="fn-viz-leg">
          ${c.hasTarget?`<div><i style="background:#16A34A"></i><span>\u09AA\u09C2\u09B0\u09CD\u09A3 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7</span><b>${c.paidCount} \u099C\u09A8 (${T}%)</b></div>
                 <div><i style="background:#D97706"></i><span>\u0986\u0982\u09B6\u09BF\u0995 \u099C\u09AE\u09BE</span><b>${c.partialCount} \u099C\u09A8 (${P}%)</b></div>
                 <div><i style="background:var(--signal)"></i><span>\u09AC\u09BE\u0995\u09BF (Due)</span><b>${c.dueCount} \u099C\u09A8 (${q}%)</b></div>`:`<div><i style="background:#16A34A"></i><span>\u099C\u09AE\u09BE \u09A6\u09BF\u09DF\u09C7\u099B\u09C7\u09A8</span><b>${c.depositedCount} \u099C\u09A8 (${T}%)</b></div>
                 <div><i style="background:var(--line)"></i><span>\u098F\u0996\u09A8\u09CB \u099C\u09AE\u09BE \u09A8\u09C7\u0987</span><b>${c.noneCount} \u099C\u09A8 (${q}%)</b></div>`}
        </div>
      </div>
    </div>`}function C(){let c=U(),r=$t(c),f=z(),h=k()?.getUser?.()||"Admin",m=r.balance>0?{cls:"pos",label:"\u0989\u09A6\u09CD\u09AC\u09C3\u09A4\u09CD\u09A4 \xB7 Available Balance"}:r.balance===0?{cls:"",label:"\u09B6\u09C2\u09A8\u09CD\u09AF \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \xB7 Balanced"}:{cls:"neg",label:"\u0998\u09BE\u099F\u09A4\u09BF \xB7 Deficit"},E=e==="students"?Tt(c,r,f):e==="expenses"?j(c,r,f):K(c),p=r.hasTarget?`${g(c.config.semesterLabel)} \xB7 \u09AA\u09C1\u09B0\u09CB \u09AC\u09CD\u09AF\u09BE\u099A \u09B2\u0995\u09CD\u09B7\u09CD\u09AF ${A(r.totalTarget)} \xB7 \u09AD\u09BE\u0997\u09C7 \u099C\u09A8\u09AA\u09CD\u09B0\u09A4\u09BF ${A(r.target)} (${r.students.length} \u099C\u09A8)`:`${g(c.config.semesterLabel)} \xB7 \u09AE\u09CB\u099F \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0 ${r.students.length} \u099C\u09A8`;t.innerHTML=`<div class="fn-root">
      <div class="fn-header">
        <div>
          <div class="fn-kick">SUST 36TH BATCH \xB7 GEB 22ND BATCH TREASURY</div>
          <h2>${g(c.config.fundTitle||"Batch Funds")}</h2>
          <p class="fn-sub">${p}</p>
        </div>
        <div class="fn-actions">
          ${f?`<span class="fn-admin-tag">\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8: ${g(h)}</span>
                 <button type="button" class="btn pri sm" id="fnBtnAddDep">+ \u099C\u09AE\u09BE \u09AF\u09CB\u0997</button>
                 <button type="button" class="btn ghost sm" id="fnBtnAddExp">+ \u0996\u09B0\u099A \u09AF\u09CB\u0997</button>
                 <button type="button" class="btn ghost sm" id="fnBtnCfg">\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u0993 QR</button>
                 <button type="button" class="btn ghost sm" id="fnBtnLogout">\u09B2\u0997\u0986\u0989\u099F</button>`:'<button type="button" class="btn pri sm" id="fnBtnLogin">\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u098F\u09A1\u09BF\u099F</button>'}
          <button type="button" class="btn ghost sm" id="fnBtnPrint">\u09AA\u09CD\u09B0\u09BF\u09A8\u09CD\u099F \u09B0\u09BF\u09AA\u09CB\u09B0\u09CD\u099F</button>
        </div>
      </div>

      <div class="fn-kpi-grid${r.hasTarget?"":" cols-3"}">
        <div class="fn-kpi">
          <div class="fn-kpi-lbl"><span>\u09AE\u09CB\u099F \u099C\u09AE\u09BE \xB7 Total Collected</span></div>
          <div class="fn-kpi-val pos">${A(r.totalCollected)}</div>
          ${r.hasTarget?`<div class="fn-prog"><div class="fn-prog-fill" style="width:${r.pct}%"></div></div>
                 <div class="fn-kpi-meta">${r.paidCount}/${r.students.length} \u099C\u09A8 \u09AA\u09C2\u09B0\u09CD\u09A3 \u09AA\u09B0\u09BF\u09B6\u09CB\u09A7 (${r.pct}%)</div>`:`<div class="fn-kpi-meta">${r.depositedCount}/${r.students.length} \u099C\u09A8 \u099C\u09AE\u09BE \u09A6\u09BF\u09DF\u09C7\u099B\u09C7\u09A8</div>`}
        </div>
        <div class="fn-kpi">
          <div class="fn-kpi-lbl"><span>\u09AE\u09CB\u099F \u0996\u09B0\u099A \xB7 Total Spent</span></div>
          <div class="fn-kpi-val">${A(r.totalSpent)}</div>
          <div class="fn-kpi-meta">${c.expenses.length}\u099F\u09BF \u0996\u09B0\u099A\u09C7\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF</div>
        </div>
        <div class="fn-kpi">
          <div class="fn-kpi-lbl"><span>\u09AC\u09B0\u09CD\u09A4\u09AE\u09BE\u09A8 \u09AC\u09CD\u09AF\u09BE\u09B2\u09C7\u09A8\u09CD\u09B8 \xB7 Remaining</span></div>
          <div class="fn-kpi-val ${m.cls}">${A(r.balance)}</div>
          <div class="fn-kpi-meta">${m.label}</div>
        </div>
        ${r.hasTarget?`<div class="fn-kpi">
                <div class="fn-kpi-lbl"><span>\u09AC\u0995\u09C7\u09DF\u09BE \u0993 \u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \xB7 Pending Due</span></div>
                <div class="fn-kpi-val ${r.totalPendingDue>0?"warn":""}">${A(r.totalPendingDue)}</div>
                <div class="fn-kpi-meta">\u09B2\u0995\u09CD\u09B7\u09CD\u09AF ${A(r.totalTarget)} \xB7 \u09AD\u09BE\u0997\u09C7 \u099C\u09A8\u09AA\u09CD\u09B0\u09A4\u09BF ${A(r.target)} \xB7 \u09AC\u09BE\u0995\u09BF ${r.dueCount+r.partialCount} \u099C\u09A8</div>
              </div>`:""}
      </div>

      ${mn(r)}

      <div class="fn-pay-grid">
        ${ot("bKash","bkash",c.config.bkashNumber,c.config.bkashType,c.config.bkashQrUrl,c.config.paymentNote)}
        ${ot("Nagad","nagad",c.config.nagadNumber,c.config.nagadType,c.config.nagadQrUrl,c.config.paymentNote)}
      </div>

      <div class="fn-panel">
        <div class="fn-panel-top">
          <div class="fn-seg" role="tablist" aria-label="\u09AC\u09CD\u09AF\u09BE\u099A \u09AB\u09BE\u09A8\u09CD\u09A1\u09B8 \u09AD\u09BF\u0989">
            <button type="button" role="tab" data-fn-tab="students" class="${e==="students"?"on":""}" aria-selected="${e==="students"}">\u09B8\u09CD\u099F\u09C1\u09A1\u09C7\u09A8\u09CD\u099F \u099C\u09AE\u09BE (${r.students.length})</button>
            <button type="button" role="tab" data-fn-tab="expenses" class="${e==="expenses"?"on":""}" aria-selected="${e==="expenses"}">\u0996\u09B0\u099A\u09C7\u09B0 \u09B9\u09BF\u09B8\u09BE\u09AC (${c.expenses.length})</button>
            <button type="button" role="tab" data-fn-tab="activity" class="${e==="activity"?"on":""}" aria-selected="${e==="activity"}">\u09B8\u09AC \u09B2\u09C7\u09A8\u09A6\u09C7\u09A8 (${c.contributions.length+c.expenses.length})</button>
          </div>
          ${f?'<span class="fn-reg">\u09AF\u09C7\u0995\u09CB\u09A8\u09CB \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u09AA\u09BE\u09B6\u09C7 "+ \u099C\u09AE\u09BE" \u099A\u09C7\u09AA\u09C7 \u09A6\u09CD\u09B0\u09C1\u09A4 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09A6\u09BF\u09A8</span>':'<span class="fn-reg">\u09B6\u09C1\u09A7\u09C1\u09AE\u09BE\u09A4\u09CD\u09B0 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u098F\u09A1\u09BF\u099F \u0995\u09B0\u09A4\u09C7 \u09AA\u09BE\u09B0\u09AC\u09C7\u09A8</span>'}
        </div>
        ${E}
      </div>

      ${J(c,r,f)}
    </div>`,ct(c)}function bn(){t.dataset.bound||(t.dataset.bound="1",t.addEventListener("input",c=>{let r=c.target;if(r.id==="fnStuSearch"){s=r.value;let f=r.selectionStart||s.length;C();let d=document.getElementById("fnStuSearch");d&&(d.focus(),d.setSelectionRange(f,f))}else if(r.id==="fnExpSearch"){l=r.value;let f=r.selectionStart||l.length;C();let d=document.getElementById("fnExpSearch");d&&(d.focus(),d.setSelectionRange(f,f))}else if(r.id==="fnCfgBatchTotal"||r.id==="fnCfgTarget"){let f=document.getElementById("fnCfgBatchTotal"),d=document.getElementById("fnCfgTarget"),h=document.getElementById("fnCfgCalcSummary"),m=wt.length||32;if(f&&d){if(r.id==="fnCfgBatchTotal"){let E=Math.max(0,Math.round(Number(f.value)||0)),p=E>0?Math.ceil(E/m):0;d.value=String(p)}else{let E=Math.max(0,Math.round(Number(d.value)||0));f.value=String(E*m)}if(h){let E=Math.max(0,Math.round(Number(f.value)||0)),p=Math.max(0,Math.round(Number(d.value)||0));h.textContent=E>0||p>0?`\u09AA\u09C1\u09B0\u09CB \u09AC\u09CD\u09AF\u09BE\u099A (${m} \u099C\u09A8) \u09A5\u09C7\u0995\u09C7 \u09AE\u09CB\u099F ${A(E)} \u09A4\u09CB\u09B2\u09BE \u09B9\u09AC\u09C7 \u2014 \u09AD\u09BE\u0997\u09C7 \u099C\u09A8\u09AA\u09CD\u09B0\u09A4\u09BF \u09AA\u09DC\u09C7 ${A(p)}`:"\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u09E6 \u09A5\u09BE\u0995\u09B2\u09C7 \u09AC\u0995\u09C7\u09DF\u09BE (Due) \u09A6\u09C7\u0996\u09BE\u09AC\u09C7 \u09A8\u09BE \u2014 \u09B6\u09C1\u09A7\u09C1 \u0995\u09C7 \u0995\u09A4 \u099F\u09BE\u0995\u09BE \u099C\u09AE\u09BE \u09A6\u09BF\u09DF\u09C7\u099B\u09C7 \u09A4\u09BE \u09A6\u09C7\u0996\u09BE\u09AC\u09C7\u0964"}}}}),t.addEventListener("change",c=>{let r=c.target;r.id==="fnStuSort"?(o=r.value||"reg",C()):r.id==="fnExpCat"&&(u=r.value||"all",C())}),t.addEventListener("submit",async c=>{if(c.preventDefault(),y)return;let r=c.target;if(r.id==="fnLoginForm"){let f=document.getElementById("fnLoginUser").value.trim(),d=document.getElementById("fnLoginPass").value;y=!0,C();try{let h=await _("/api/admin/login",{method:"POST",body:JSON.stringify({username:f,password:d})}),m=k();m?.setSession?m.setSession(h.token,h.username,"password"):sessionStorage.setItem("geb_admin_token_v1",h.token),i=null,D("\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09AE\u09CB\u09A1 \u099A\u09BE\u09B2\u09C1 \u09B9\u09DF\u09C7\u099B\u09C7")}catch(h){i={type:"login",error:h.message||"\u09B2\u0997\u0987\u09A8 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5 \u09B9\u09DF\u09C7\u099B\u09C7"}}finally{y=!1,C()}return}if(r.id==="fnDepositForm"){let f=r.dataset.editId||"",[d,h]=document.getElementById("fnDepStudent").value.split("::"),m=Number(document.getElementById("fnDepAmount").value),E=document.getElementById("fnDepMethod").value,p=document.getElementById("fnDepDate").value,b=document.getElementById("fnDepTrx").value.trim(),v=document.getElementById("fnDepNote").value.trim();y=!0,C();try{let N=f?await _(`/api/admin/funds/contributions/${encodeURIComponent(f)}`,{method:"PUT",body:JSON.stringify({regNo:d,studentName:h,amount:m,method:E,paidDate:p,trxId:b,note:v})}):await _("/api/admin/funds/contributions",{method:"POST",body:JSON.stringify({regNo:d,studentName:h,amount:m,method:E,paidDate:p,trxId:b,note:v})});H(N.data),i=null,D(f?"\u099C\u09AE\u09BE\u09B0 \u09A4\u09A5\u09CD\u09AF \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09DF\u09C7\u099B\u09C7":"\u099C\u09AE\u09BE \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u09AF\u09CB\u0997 \u09B9\u09DF\u09C7\u099B\u09C7")}catch(N){D(N.message||"\u09B8\u09C7\u09AD \u0995\u09B0\u09BE \u09AF\u09BE\u09DF\u09A8\u09BF")}finally{y=!1,C()}return}if(r.id==="fnExpenseForm"){let f=r.dataset.editId||"",d=document.getElementById("fnExpTitle").value.trim(),h=document.getElementById("fnExpCatInput").value,m=Number(document.getElementById("fnExpAmt").value),E=document.getElementById("fnExpDate").value,p=document.getElementById("fnExpBy").value.trim(),b=document.getElementById("fnExpNote").value.trim(),v=document.getElementById("fnExpFile"),N=document.getElementById("fnExpExistingUrl")?.value||"",L=v?.files?.[0];y=!0,C();try{if(L){if(L.size>25*1024*1024)throw new Error("\u09AB\u09BE\u0987\u09B2\u09C7\u09B0 \u0986\u0995\u09BE\u09B0 \u09E8\u09EB MB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7");let T=await ue(L);N=(await _("/api/admin/upload",{method:"POST",body:JSON.stringify({filename:L.name,dataBase64:T})})).url}let w=f?await _(`/api/admin/funds/expenses/${encodeURIComponent(f)}`,{method:"PUT",body:JSON.stringify({title:d,category:h,amount:m,spentDate:E,spentBy:p,note:b,receiptUrl:N||null})}):await _("/api/admin/funds/expenses",{method:"POST",body:JSON.stringify({title:d,category:h,amount:m,spentDate:E,spentBy:p,note:b,receiptUrl:N})});H(w.data),i=null,D(f?"\u0996\u09B0\u099A\u09C7\u09B0 \u09A4\u09A5\u09CD\u09AF \u0986\u09AA\u09A1\u09C7\u099F \u09B9\u09DF\u09C7\u099B\u09C7":"\u0996\u09B0\u099A \u09B8\u09AB\u09B2\u09AD\u09BE\u09AC\u09C7 \u09AF\u09CB\u0997 \u09B9\u09DF\u09C7\u099B\u09C7")}catch(w){D(w.message||"\u0996\u09B0\u099A \u09B8\u09C7\u09AD \u09B9\u09DF\u09A8\u09BF")}finally{y=!1,C()}return}if(r.id==="fnConfigForm"){let f=document.getElementById("fnCfgTitle").value.trim(),d=Math.max(0,Math.round(Number(document.getElementById("fnCfgBatchTotal").value)||0)),h=Math.max(0,Math.round(Number(document.getElementById("fnCfgTarget").value)||0)),m=document.getElementById("fnCfgSem").value.trim(),E=document.getElementById("fnCfgBkash").value.trim(),p=document.getElementById("fnCfgBkashType").value,b=document.getElementById("fnCfgBkashUrl").value.trim(),v=document.getElementById("fnCfgBkashFile")?.files?.[0],N=document.getElementById("fnCfgNagad").value.trim(),L=document.getElementById("fnCfgNagadType").value,w=document.getElementById("fnCfgNagadUrl").value.trim(),T=document.getElementById("fnCfgNagadFile")?.files?.[0],P=document.getElementById("fnCfgNote").value.trim();y=!0,C();try{if(v){if(v.size>10*1024*1024)throw new Error("QR \u099B\u09AC\u09BF\u09B0 \u0986\u0995\u09BE\u09B0 \u09E7\u09E6 MB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7");let Z=await ue(v);b=(await _("/api/admin/upload",{method:"POST",body:JSON.stringify({filename:v.name,dataBase64:Z})})).url}if(T){if(T.size>10*1024*1024)throw new Error("QR \u099B\u09AC\u09BF\u09B0 \u0986\u0995\u09BE\u09B0 \u09E7\u09E6 MB-\u098F\u09B0 \u0995\u09AE \u09B9\u09A4\u09C7 \u09B9\u09AC\u09C7");let Z=await ue(T);w=(await _("/api/admin/upload",{method:"POST",body:JSON.stringify({filename:T.name,dataBase64:Z})})).url}let q=await _("/api/admin/funds/config",{method:"PUT",body:JSON.stringify({fundTitle:f,semesterLabel:m,totalBatchTarget:d,targetPerStudent:h,bkashNumber:E,bkashType:p,bkashQrUrl:b,nagadNumber:N,nagadType:L,nagadQrUrl:w,paymentNote:P})});H(q.data),i=null,D("\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE, QR \u0993 \u09AB\u09BE\u09A8\u09CD\u09A1 \u09B8\u09C7\u099F\u09BF\u0982\u09B8 \u09B8\u09C7\u09AD \u09B9\u09DF\u09C7\u099B\u09C7")}catch(q){D(q.message||"\u09B8\u09C7\u099F\u09BF\u0982\u09B8 \u09B8\u09C7\u09AD \u09B9\u09DF\u09A8\u09BF")}finally{y=!1,C()}}}),t.addEventListener("click",async c=>{let r=c.target;if(r.classList.contains("fn-backdrop")||r.closest("[data-close-modal]")){i=null,C();return}if(r.closest("#fnConfirmYes")&&i?.type==="confirm"&&!y){let w=i.onConfirm;y=!0,C();try{await w()}finally{y=!1,C()}return}let f=r.closest("[data-fn-tab]");if(f?.dataset.fnTab){e=f.dataset.fnTab,C();return}let d=r.closest("[data-st-filter]");if(d?.dataset.stFilter){a=d.dataset.stFilter,C();return}let h=r.closest("[data-copy-num]");if(h?.dataset.copyNum){let w=h.dataset.copyNum;navigator.clipboard?.writeText?navigator.clipboard.writeText(w).then(()=>D(`${w} \u0995\u09AA\u09BF \u0995\u09B0\u09BE \u09B9\u09DF\u09C7\u099B\u09C7`)).catch(()=>D(w)):D(w);return}let m=r.closest("[data-zoom-qr]");if(m?.dataset.zoomQr){let w=U(),T=m.dataset.zoomQr==="nagad"?"nagad":"bkash";i={type:"qr",gateway:T,number:T==="bkash"?w.config.bkashNumber:w.config.nagadNumber,accountType:T==="bkash"?w.config.bkashType:w.config.nagadType,qrUrl:T==="bkash"?w.config.bkashQrUrl:w.config.nagadQrUrl},C();return}if(r.closest("#fnBtnLogin")){i={type:"login"},C();return}if(r.closest("#fnGoogleLogin")&&!y){let w=window.GEBAuth;if(!w?.signInWithGoogle){i={type:"login",error:"Google Auth \u098F\u0996\u09A8\u09CB \u09AA\u09CD\u09B0\u09B8\u09CD\u09A4\u09C1\u09A4 \u09A8\u09DF"},C();return}y=!0,C();try{let{token:T}=await w.signInWithGoogle(),P=await fetch("/api/auth/session",{method:"POST",headers:{"Content-Type":"application/json",Authorization:`Bearer ${T}`}}).then(Z=>Z.json());if(!P.ok)throw new Error(P.error||"Google \u09B2\u0997\u0987\u09A8 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5");if(!P.isAdmin)throw new Error("\u098F\u0987 Google \u0985\u09CD\u09AF\u09BE\u0995\u09BE\u0989\u09A8\u09CD\u099F\u09C7 \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u0985\u09CD\u09AF\u09BE\u0995\u09CD\u09B8\u09C7\u09B8 \u09A8\u09C7\u0987");let q=k();q?.setSession&&q.setSession(T,P.user.email,"firebase"),i=null,D("Google \u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09B2\u0997\u0987\u09A8 \u09B8\u09AB\u09B2 \u09B9\u09AF\u09BC\u09C7\u099B\u09C7")}catch(T){i={type:"login",error:T.message||"Google \u09B2\u0997\u0987\u09A8 \u09AC\u09CD\u09AF\u09B0\u09CD\u09A5"}}finally{y=!1,C()}return}if(r.closest("#fnBtnLogout")){let w=k();w?.logout?await w.logout():sessionStorage.removeItem("geb_admin_token_v1"),D("\u0985\u09CD\u09AF\u09BE\u09A1\u09AE\u09BF\u09A8 \u09B2\u0997\u0986\u0989\u099F \u09B9\u09DF\u09C7\u099B\u09C7"),C();return}if(r.closest("#fnBtnPrint")){document.body.classList.add("fn-printing"),window.print(),setTimeout(()=>document.body.classList.remove("fn-printing"),800);return}if(r.closest("#fnCsvBtn")){let w=U();hn(w,$t(w));return}if(r.closest("#fnBtnAddDep")){i={type:"deposit"},C();return}if(r.closest("#fnBtnAddExp")||r.closest("#fnAddExpInline")||r.closest("#fnAddExpEmpty")){i={type:"expense"},C();return}if(r.closest("#fnBtnCfg")){i={type:"config"},C();return}if(r.closest("#fnClearTargetBtn")){let w=document.getElementById("fnCfgBatchTotal"),T=document.getElementById("fnCfgTarget"),P=document.getElementById("fnCfgCalcSummary");w&&(w.value="0"),T&&(T.value="0"),P&&(P.textContent="\u09B2\u0995\u09CD\u09B7\u09CD\u09AF\u09AE\u09BE\u09A4\u09CD\u09B0\u09BE \u09E6 \u09A5\u09BE\u0995\u09B2\u09C7 \u09AC\u0995\u09C7\u09DF\u09BE (Due) \u09A6\u09C7\u0996\u09BE\u09AC\u09C7 \u09A8\u09BE \u2014 \u09B6\u09C1\u09A7\u09C1 \u0995\u09C7 \u0995\u09A4 \u099F\u09BE\u0995\u09BE \u099C\u09AE\u09BE \u09A6\u09BF\u09DF\u09C7\u099B\u09C7 \u09A4\u09BE \u09A6\u09C7\u0996\u09BE\u09AC\u09C7\u0964");return}if(r.closest("#fnClearBkashQr")){let w=document.getElementById("fnCfgBkashUrl");w&&(w.value=""),D("\u09AC\u09BF\u0995\u09BE\u09B6 \u0995\u09BE\u09B8\u09CD\u099F\u09AE QR \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7 \u2014 \u09B8\u09C7\u09AD \u0995\u09B0\u09C1\u09A8");return}if(r.closest("#fnClearNagadQr")){let w=document.getElementById("fnCfgNagadUrl");w&&(w.value=""),D("\u09A8\u0997\u09A6 \u0995\u09BE\u09B8\u09CD\u099F\u09AE QR \u09B8\u09B0\u09BE\u09A8\u09CB \u09B9\u09DF\u09C7\u099B\u09C7 \u2014 \u09B8\u09C7\u09AD \u0995\u09B0\u09C1\u09A8");return}let E=r.closest("[data-quick-pay]");if(E?.dataset.quickPay){i={type:"deposit",prefillRegNo:E.dataset.quickPay},C();return}let p=r.closest("[data-view-stu]");if(p?.dataset.viewStu){i={type:"student",regNo:p.dataset.viewStu},C();return}let b=r.closest("[data-edit-dep]");if(b?.dataset.editDep){let T=U().contributions.find(P=>P.id===b.dataset.editDep);T&&(i={type:"deposit",edit:T},C());return}let v=r.closest("[data-del-dep]");if(v?.dataset.delDep){let w=v.dataset.delDep;i={type:"confirm",message:"\u098F\u0987 \u09B6\u09BF\u0995\u09CD\u09B7\u09BE\u09B0\u09CD\u09A5\u09C0\u09B0 \u099C\u09AE\u09BE\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09B8\u09CD\u09A5\u09BE\u09DF\u09C0\u09AD\u09BE\u09AC\u09C7 \u09AE\u09C1\u099B\u09C7 \u09AB\u09C7\u09B2\u09AC\u09C7\u09A8?",onConfirm:async()=>{let T=await _(`/api/admin/funds/contributions/${encodeURIComponent(w)}`,{method:"DELETE"});H(T.data),i=null,D("\u099C\u09AE\u09BE\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09AE\u09C1\u099B\u09C7 \u09AB\u09C7\u09B2\u09BE \u09B9\u09DF\u09C7\u099B\u09C7")}},C();return}let N=r.closest("[data-edit-exp]");if(N?.dataset.editExp){let T=U().expenses.find(P=>P.id===N.dataset.editExp);T&&(i={type:"expense",edit:T},C());return}let L=r.closest("[data-del-exp]");if(L?.dataset.delExp){let w=L.dataset.delExp;i={type:"confirm",message:"\u098F\u0987 \u0996\u09B0\u099A\u09C7\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09B8\u09CD\u09A5\u09BE\u09DF\u09C0\u09AD\u09BE\u09AC\u09C7 \u09AE\u09C1\u099B\u09C7 \u09AB\u09C7\u09B2\u09AC\u09C7\u09A8?",onConfirm:async()=>{let T=await _(`/api/admin/funds/expenses/${encodeURIComponent(w)}`,{method:"DELETE"});H(T.data),i=null,D("\u0996\u09B0\u099A\u09C7\u09B0 \u098F\u09A8\u09CD\u099F\u09CD\u09B0\u09BF \u09AE\u09C1\u099B\u09C7 \u09AB\u09C7\u09B2\u09BE \u09B9\u09DF\u09C7\u099B\u09C7")}},C()}}),window.addEventListener("geb:admin-auth",()=>{C()}))}bn(),C()}var ce=window;ce.GEBReady=ce.GEBReady||[];ce.GEBReady.push(()=>{Ba()});})();
