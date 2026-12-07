/* MATH 102 Final gauntlet items (Fall 2026, cumulative).
   Sources: every question of the Fall 2025 Practice Final, the Fall 2026 quizzes (Quizzes-1), the past-due Week 12, 13 and 15 HW,
   one problem from the WebAssign set ODEs and Taylor Series (re-entered on math102/13-webassign-review.html), and worked examples
   from the Final Review sheet. All of it is practice material or past-due work, so the exact problems appear here. The quiz packet
   has no written solutions, so every answer below was worked out for this bank.
   Three quiz problems (Week 8 #2, Week 9 #1, Week 10 #2) are the Midterm 2 Review sheet's worked quiz, already in GAUNTLET_C2M2.
   The Final page pulls that bank in as its Midterm 2 section, so they are not repeated here.
   Graph-choice questions redraw their options in one figure, labeled A, B, C, ... in reading order (left to right, top to bottom).
   A part labeled "Going further" is a computation added to a choice-only question; the source question itself is unchanged.
   Format: see the header of assets/gauntlet.js. */
window.GAUNTLET_C2F=[];
(function(){
const R=String.raw;
const PF='F25 Practice Final',FR='Final Review sheet',QZ=w=>`F26 Week ${w} Quiz`,HW=w=>`Week ${w} HW`;
const V3=['converges absolutely','converges conditionally','diverges'];
const TF=['true','false'];
const PI=Math.PI,TAU=2*Math.PI;
const fact=k=>{let r=1;for(let j=2;j<=k;j++)r*=j;return r;};

/* ---------------- custom checkers */
const lim=(ref,opts)=>v=>checkLimit(v,ref,opts||{});
const seqExpr=(ref,lo)=>v=>checkExprInt(v,ref,['n'],{domain:{n:[lo==null?1:lo,12]}});
const listOf=ref=>v=>checkNumberList(v,ref);
const anti=(ref,dom)=>v=>checkExprUpToConstant(v,ref,['x'],{domain:{x:dom}});
const interval=ref=>v=>checkInterval(v,ref);
const angle=ref=>v=>checkAngle(v,ref);
const cx=(re,im)=>v=>checkComplex(v,[re,im]);
/* order-free list of angles, each compared modulo 2pi */
const angles=refs=>v=>{
  const s=cleanAns(v);if(!s)return {ok:false,err:'Empty answer'};
  const vals=[];for(const p of splitTop(s)){try{vals.push(Expr.evalNumber(p));}catch(e){return {ok:false,err:e.message};}}
  if(vals.length!==refs.length)return {ok:false};
  const left=refs.slice();
  for(const x of vals){const i=left.findIndex(r=>{let d=((x-r)%TAU+TAU)%TAU;if(d>PI)d=TAU-d;return d<1e-4;});if(i<0)return {ok:false};left.splice(i,1);}
  return {ok:true};
};
/* Exact rational value of an integer expression built from + - * / ^ ! and parentheses, as [num, den] BigInts.
   Floats cannot tell 1/97! from 1/105! + 1/97!, or 105!/97! from 1 + 105!/97!, so those answers are checked exactly.
   Returns null for anything else (decimals, letters) or for an unreasonably large factorial. */
function exactQ(src){
  const s=cleanAns(src).replace(/\s+/g,'').replace(/\*\*/g,'^').replace(/[{[]/g,'(').replace(/[}\]]/g,')');
  if(!s||!/^[0-9+\-*/^!()]+$/.test(s))return null;
  const gcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;};
  const mk=(n,d)=>{if(d===0n)throw 0;if(d<0n){n=-n;d=-d;}const k=gcd(n,d)||1n;return [n/k,d/k];};
  const add=(x,y)=>mk(x[0]*y[1]+y[0]*x[1],x[1]*y[1]),mul=(x,y)=>mk(x[0]*y[0],x[1]*y[1]),inv=x=>mk(x[1],x[0]);
  const fac=x=>{if(x[1]!==1n||x[0]<0n||x[0]>5000n)throw 0;let r=1n;for(let j=2n;j<=x[0];j++)r*=j;return [r,1n];};
  const pw=(x,y)=>{if(y[1]!==1n||y[0]>5000n||y[0]<-5000n)throw 0;let e=y[0]<0n?-y[0]:y[0],r=[1n,1n];for(;e>0n;e--)r=mul(r,x);return y[0]<0n?inv(r):r;};
  let i=0;
  const atom=()=>{let a;if(s[i]==='('){i++;a=sum();if(s[i++]!==')')throw 0;}else{let j=i;while(/[0-9]/.test(s[j]||''))j++;if(j===i)throw 0;a=[BigInt(s.slice(i,j)),1n];i=j;}
    while(s[i]==='!'){i++;a=fac(a);}return a;};
  const power=()=>{const a=atom();if(s[i]==='^'){i++;return pw(a,unary());}return a;};
  const unary=()=>{if(s[i]==='-'){i++;const a=unary();return [-a[0],a[1]];}if(s[i]==='+'){i++;return unary();}return power();};
  const prod=()=>{let a=unary();for(;;){if(s[i]==='*'){i++;a=mul(a,unary());}else if(s[i]==='/'){i++;a=mul(a,inv(unary()));}else if(s[i]==='('){a=mul(a,unary());}else return a;}};
  const sum=()=>{let a=prod();while(s[i]==='+'||s[i]==='-'){const op=s[i++];const b=prod();a=add(a,op==='+'?b:[-b[0],b[1]]);}return a;};
  try{const v=sum();return i===s.length?v:null;}catch(e){return null;}
}
const bigFact=k=>{let r=1n;for(let j=2n;j<=BigInt(k);j++)r*=j;return r;};
/* an exact value [num, den]: the answer must be written exactly, with factorials where needed */
const exactly=ref=>v=>{
  if(!cleanAns(v))return {ok:false,err:'Empty answer'};
  const q=exactQ(v);if(!q)return {ok:false,err:'Give the exact value, using integers, factorials, and + - * / ^ only'};
  return {ok:q[0]*ref[1]===ref[0]*q[1]};
};
/* a partial fraction form that keeps the polynomial part 1 in front */
const pfPlusOne=basis=>v=>{const s=cleanAns(v);if(!s)return {ok:false,err:'Empty answer'};return checkPFForm('('+s+')-1',basis);};

/* ---------------- figure helpers */
const C={a:'#d97706',b:'#2563eb',c:'#16a34a',d:'#7c3aed',e:'#db2777',ink:'#57534e'};
const GRID='#e7e4dc',EDGE='#b9b5ab',BOLD='600 14px -apple-system,Segoe UI,sans-serif',SMALL='11px -apple-system,Segoe UI,sans-serif';
const seg=(p,a,b,o)=>p.param(t=>[a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])],0,1,Object.assign({n:1,width:1,color:EDGE},o||{}));
/* polar grid centered at (x0,y0): circles every `step` out to rmax, spokes every pi/6; s scales radius to world units */
function polarFrame(p,x0,y0,rmax,s,step){
  step=step||1;
  for(let r=step;r<=rmax+1e-9;r+=step){const rr=r;p.param(t=>[x0+s*rr*Math.cos(t),y0+s*rr*Math.sin(t)],0,TAU,{n:96,width:1,color:rr>=rmax-1e-9?EDGE:GRID});}
  for(let k=0;k<12;k++){const a=k*PI/6;seg(p,[x0,y0],[x0+s*rmax*Math.cos(a),y0+s*rmax*Math.sin(a)],{color:GRID});}
}
const polarAt=(p,x0,y0,s,f,t0,t1,o)=>p.param(t=>{const r=f(t);return [x0+s*r*Math.cos(t),y0+s*r*Math.sin(t)];},t0,t1,Object.assign({n:480,width:2,color:C.b},o||{}));

window.GAUNTLET_C2F.push(

/* ================================================================ integration techniques */
{id:'int-usub-sin',topic:'integ',title:'Choosing the substitution in a definite integral',
 concept:{q:R`How do you choose \(u\) in a substitution, and what happens to the limits of a definite integral when you substitute?`,
  rubric:['Choose u so that its derivative du appears (up to a constant) elsewhere in the integrand, so the whole integrand rewrites in u','Every x must disappear, including dx','For a definite integral, change the limits to u-values, or substitute back to x before using the original limits; never mix the two'],
  model:R`<p>Pick \(u\) so that \(du\) is already sitting in the integrand: here \(\cos x\,dx\) is the derivative of \(\sin x\). Then rewrite everything in \(u\), including \(dx\).</p><p>For a definite integral, change the limits to \(u(a)\) and \(u(b)\), or substitute back to \(x\) before plugging in the original limits. Never use \(x\)-limits on a \(u\)-integral.</p>`},
 app:{source:QZ(2)+' · Problem 1',
  prompt:R`Consider \(\displaystyle\int_0^{\pi/2}\frac{\cos(x)}{1+\sin^2(x)}\,dx\).<br>(a) What choice of \(u\)-substitution and \(du\) simplifies and computes this integral?<br>(b) Use your answer to evaluate the integral exactly.`,
  parts:[{k:'s',label:'(a)',kind:'choice',options:[R`\(u=1+\sin^2(x),\quad du=2\cos(x)\,dx\)`,R`\(u=\cos(x),\quad du=-\sin(x)\,dx\)`,R`\(u=x,\quad du=dx\)`,R`\(u=\sin(x),\quad du=\cos(x)\,dx\)`,R`\(u=\sin^2(x),\quad du=2\sin(x)\cos(x)\,dx\)`],ans:3},
   {k:'v',label:'(b) value =',kind:'number',ans:PI/4,sol:'pi/4'}],
  solution:R`<p>(a) \(u=\sin x\), \(du=\cos x\,dx\): the numerator is exactly \(du\), and the denominator becomes \(1+u^2\). (In the first option the \(du\) is not the derivative of \(u\); \(u=1+\sin^2x\) would need \(2\sin x\cos x\,dx\).)</p><p>(b) The limits become \(u=\sin0=0\) and \(u=\sin\frac\pi2=1\): \(\displaystyle\int_0^1\frac{du}{1+u^2}=\arctan1-\arctan0=\frac\pi4\).</p>`}},

{id:'int-pf-divide',topic:'integ',title:'Long division before partial fractions',
 concept:{q:R`When must you do polynomial long division before partial fractions? Once the fraction is proper, what does each factor of the denominator contribute?`,
  rubric:['Partial fractions needs a proper fraction, degree of the numerator less than degree of the denominator; if not, divide first and decompose only the proper remainder fraction','Factor the denominator completely','Each distinct linear factor ax+b contributes A/(ax+b); a repeated factor needs every power up to its multiplicity, and an irreducible quadratic needs a linear numerator Bx+C'],
  model:R`<p>Partial fractions applies only to a proper fraction, \(\deg P\lt\deg Q\). If \(\deg P\ge\deg Q\), divide first: you get a polynomial plus a proper remainder fraction, and only the remainder is decomposed.</p><p>Then factor \(Q\) completely. Each distinct linear factor \(ax+b\) gives \(\frac{A}{ax+b}\). A repeated factor needs every power up to its multiplicity, and an irreducible quadratic needs a numerator \(Bx+C\).</p>`},
 app:{source:QZ(2)+' · Problem 2 (from WebAssign)',
  prompt:R`Consider the function \(\dfrac{x^2}{x^2+x-72}\).<br>(a) Divide \(\dfrac{x^2}{x^2+x-72}\).<br>(b) Write out the partial fraction decomposition of \(\dfrac{x^2}{x^2+x-72}\). Use \(A,B,C\), etc. as coefficients, but do not determine their numerical values. Type the whole expression, polynomial part included.`,
  parts:[{k:'d',label:'(a)',kind:'choice',options:[R`\(1+\dfrac{x-72}{x^2+x-72}\)`,R`\(1+\dfrac{x-72}{x^2}\)`,R`\(1+\dfrac{-x+72}{x^2+x-72}\)`,R`\(1+\dfrac{-x+72}{x^2}\)`,R`\(x^2+\dfrac{x-72}{x^2+x-72}\)`,R`\(x^2+\dfrac{x-72}{x^2}\)`,R`\(x^2+\dfrac{-x+72}{x^2+x-72}\)`,R`\(x^2+\dfrac{-x+72}{x^2}\)`],ans:2},
   {k:'f',label:R`(b) \(\dfrac{x^2}{x^2+x-72}=\)`,kind:'custom',check:pfPlusOne([x=>1/(x+9),x=>1/(x-8)]),sol:'1+A/(x+9)+B/(x-8)',xwide:true}],
  solution:R`<p>(a) \(x^2=(x^2+x-72)+(-x+72)\), so \(\dfrac{x^2}{x^2+x-72}=1+\dfrac{-x+72}{x^2+x-72}\). The degrees are equal, so this division comes first.</p><p>(b) \(x^2+x-72=(x+9)(x-8)\), two distinct linear factors: \(\dfrac{x^2}{x^2+x-72}=1+\dfrac{A}{x+9}+\dfrac{B}{x-8}\). (Solving would give \(A=-\tfrac{81}{17}\) and \(B=\tfrac{64}{17}\).)</p>`}},

{id:'int-parts-arctan-recip',topic:'integ',title:'Integration by parts with dv = dx',
 concept:{q:R`State integration by parts. How do you integrate a lone inverse trig function or logarithm, which has no obvious second factor?`,
  rubric:['The formula: the integral of u dv equals uv minus the integral of v du','Take u = the inverse trig or log function, whose derivative is algebraic, and dv = dx, so v = x','The new integral of v du is simpler (often a substitution); finish with + C'],
  model:R`<p>\(\int u\,dv=uv-\int v\,du\). Choose \(u\) so that its derivative helps and \(dv\) so that you can integrate it. A lone \(\arctan(\cdot)\) or \(\ln(\cdot)\) pairs with \(dv=dx\): its derivative is algebraic, and \(v=x\).</p><p>The leftover \(\int x\,u'(x)\,dx\) is usually a substitution. Add \(+C\) at the end.</p>`},
 app:{source:QZ(3)+' · Problem 2 (from WebAssign)',
  prompt:R`Consider the indefinite integral \(\displaystyle\int\arctan\!\left(\frac1x\right)dx\).<br>(a) What choice of \(u\) and \(dv\) should be used to rewrite and compute this integral?<br>(b) Use your answer to evaluate the integral. (Checked for \(x>0\); \(+C\) is optional.)`,
  parts:[{k:'c',label:'(a)',kind:'choice',options:[R`\(u=1,\quad dv=\arctan\!\left(\frac1x\right)dx\)`,R`\(u=\arctan(x),\quad dv=\frac1x\,dx\)`,R`\(u=\frac1x,\quad dv=\arctan(x)\,dx\)`,R`\(u=\arctan\!\left(\frac1x\right),\quad dv=\frac{1}{1+x^2}\,dx\)`,R`\(u=\arctan\!\left(\frac1x\right),\quad dv=1\,dx\)`],ans:4},
   {k:'F',label:R`(b) \(\displaystyle\int\arctan\!\left(\tfrac1x\right)dx=\)`,kind:'custom',check:anti(e=>e.x*Math.atan(1/e.x)+0.5*Math.log(e.x*e.x+1),[0.3,3]),sol:'x arctan(1/x)+1/2 ln(x^2+1)',xwide:true}],
  solution:R`<p>(a) \(u=\arctan\frac1x\), \(dv=dx\). Then \(du=\dfrac{1}{1+1/x^2}\cdot\left(-\dfrac{1}{x^2}\right)dx=-\dfrac{dx}{x^2+1}\) and \(v=x\).</p><p>(b) \(\displaystyle\int\arctan\frac1x\,dx=x\arctan\frac1x+\int\frac{x}{x^2+1}\,dx=x\arctan\frac1x+\frac12\ln(x^2+1)+C\), with \(w=x^2+1\) in the last integral.</p>`}},

{id:'int-parts-xarctan',topic:'integ',title:'Parts, then divide the leftover fraction',
 concept:{q:R`After integration by parts on \(\int x\tan^{-1}x\,dx\), you are left with a rational function whose numerator and denominator have the same degree. What do you do with it, and why?`,
  rubric:['Use u = arctan x and dv = x dx, so du = dx/(1+x^2) and v = x^2/2','The leftover integrand x^2/(2(1+x^2)) is not proper, so divide, or write x^2 = (1+x^2) - 1, to get 1/2 minus 1/(2(1+x^2))','Both pieces are now table integrals, x/2 and arctan(x)/2; add + C'],
  model:R`<p>Take \(u=\tan^{-1}x\) and \(dv=x\,dx\): then \(du=\frac{dx}{1+x^2}\) and \(v=\frac{x^2}{2}\). The leftover \(\int\frac{x^2}{2(1+x^2)}\,dx\) has equal degrees on top and bottom, so divide first: \(\frac{x^2}{1+x^2}=1-\frac{1}{1+x^2}\). Each piece is then a table integral.</p>`},
 app:{source:PF+' · Question 4',
  prompt:R`(a) Apply integration by parts to simplify the indefinite integral \(\displaystyle\int x\tan^{-1}(x)\,dx\): write it as \(\dfrac{x^2}{2}\tan^{-1}(x)-\displaystyle\int g(x)\,dx\) and give \(g\).<br>(b) Use your result from part (a) to compute \(\displaystyle\int x\tan^{-1}(x)\,dx\). (\(+C\) is optional.)`,
  parts:[{k:'g',label:R`(a) \(g(x)=\)`,kind:'expr',ans:'x^2/(2(1+x^2))',vars:['x'],sol:'x^2/(2(1+x^2))'},
   {k:'F',label:R`(b) \(\displaystyle\int x\tan^{-1}(x)\,dx=\)`,kind:'custom',check:anti(e=>e.x*e.x/2*Math.atan(e.x)-e.x/2+Math.atan(e.x)/2,[-2,2]),sol:'(x^2/2)arctan(x)-x/2+arctan(x)/2',xwide:true}],
  solution:R`<p>(a) \(u=\tan^{-1}x\), \(dv=x\,dx\), so \(du=\frac{dx}{1+x^2}\) and \(v=\frac{x^2}{2}\): \(\displaystyle\int x\tan^{-1}x\,dx=\frac{x^2}{2}\tan^{-1}x-\int\frac{x^2}{2(1+x^2)}\,dx\).</p><p>(b) \(\dfrac{x^2}{1+x^2}=1-\dfrac{1}{1+x^2}\), so the leftover integral is \(\dfrac x2-\dfrac12\tan^{-1}x\). Altogether \(\displaystyle\int x\tan^{-1}x\,dx=\frac{x^2}{2}\tan^{-1}x-\frac x2+\frac12\tan^{-1}x+C=\frac{x^2+1}{2}\tan^{-1}x-\frac x2+C\).</p>`}},

{id:'int-trigsub-square',topic:'integ',title:'Completing the square before a trig substitution',
 concept:{q:R`A quadratic under a square root has a linear term, like \(\sqrt{x^2-4x+8}\). How do you choose the trig substitution, and which identity makes the root disappear?`,
  rubric:['Complete the square first: x^2 - 4x + 8 = (x-2)^2 + 4','A sum (stuff)^2 + a^2 calls for stuff = a tan(theta), here x - 2 = 2 tan(theta), dx = 2 sec^2(theta) d(theta)','The identity 1 + tan^2 = sec^2 turns the root into 2 sec(theta), which is positive on the tangent branch -pi/2 < theta < pi/2'],
  model:R`<p>Complete the square: \(x^2-4x+8=(x-2)^2+4\). A sum \(u^2+a^2\) calls for \(u=a\tan\theta\), so \(x-2=2\tan\theta\) and \(dx=2\sec^2\theta\,d\theta\). Then \(\sqrt{4\tan^2\theta+4}=2\sec\theta\) by \(1+\tan^2\theta=\sec^2\theta\), with \(\sec\theta>0\) on \(-\frac\pi2\lt\theta\lt\frac\pi2\).</p><p>A difference \(a^2-u^2\) calls for sine instead, and \(u^2-a^2\) for secant.</p>`},
 app:{source:PF+' · Question 13',
  prompt:R`What substitution should be used to simplify and compute \(\displaystyle\int\frac{1}{\sqrt{x^2-4x+8}}\,dx\)?<br>Going further: compute the integral. (\(+C\) is optional.)`,
  parts:[{k:'s',label:'Substitution:',kind:'choice',options:[R`\(u=x^2\)`,R`\(x=2\sin(\theta)\)`,R`\(x-2=2\tan(\theta)\)`,R`\(u=x^2-4x\)`,R`\(x=2\sec(\theta)\)`,R`\(x=2\tan(\theta)\)`],ans:2},
   {k:'F',label:R`Going further: \(\displaystyle\int\frac{dx}{\sqrt{x^2-4x+8}}=\)`,kind:'custom',check:anti(e=>Math.log(Math.sqrt(e.x*e.x-4*e.x+8)+e.x-2),[-2,5]),sol:'ln(sqrt(x^2-4x+8)+x-2)',xwide:true}],
  solution:R`<p>\(x^2-4x+8=(x-2)^2+4\), so let \(x-2=2\tan\theta\), \(dx=2\sec^2\theta\,d\theta\), \(\sqrt{x^2-4x+8}=2\sec\theta\). Then \(\displaystyle\int\frac{2\sec^2\theta}{2\sec\theta}\,d\theta=\int\sec\theta\,d\theta=\ln|\sec\theta+\tan\theta|+C\).</p><p>Back to \(x\): \(\tan\theta=\frac{x-2}{2}\) and \(\sec\theta=\frac{\sqrt{x^2-4x+8}}{2}\), so the integral is \(\ln\left|\dfrac{\sqrt{x^2-4x+8}+x-2}{2}\right|+C=\ln\!\left(\sqrt{x^2-4x+8}+x-2\right)+C'\). The \(\ln2\) folds into the constant, and the argument is always positive. (\(x=2\tan\theta\) skips the completed square, so the root does not simplify.)</p>`}},

/* ================================================================ polar and parametric curves */
{id:'crv-polar-point',topic:'curves',title:'A polar point with a negative radius',
 concept:{q:R`How do you plot a polar point \((r,\theta)\) when \(r\lt0\)? And why can \(\tan\theta=\frac yx\) alone not recover \(\theta\) from a Cartesian point?`,
  rubric:['A negative radius places the point |r| units in the direction opposite to theta, the same point as (|r|, theta + pi)','x = r cos(theta) and y = r sin(theta) hold for either sign of r, so converting with the signed r handles it automatically','tan(theta) = y/x has two solutions in [0, 2pi), so the quadrant must come from the signs of x and y'],
  model:R`<p>\((r,\theta)\) with \(r\lt0\) is the point \((|r|,\theta+\pi)\): face the direction \(\theta\), then walk backward through the pole. The formulas \(x=r\cos\theta\), \(y=r\sin\theta\) already account for this, so convert with the signed \(r\).</p><p>Going the other way, \(\tan\theta=\frac yx\) has two solutions in \([0,2\pi)\), so choose the quadrant from the signs of \(x\) and \(y\).</p>`},
 app:{source:QZ(3)+' · Problem 1',
  fig:{style:'max-width:340px',opts:{xmin:-4.8,xmax:4.8,ymin:-4.8,ymax:4.8,grid:false,axes:false,labels:false},draw(p,solved){
    polarFrame(p,0,0,4,1);[2,4].forEach(x=>p.text([x,0],String(x),{dx:-3,dy:14,font:SMALL}));
    [['A',[3*Math.cos(11*PI/6),3*Math.sin(11*PI/6)]],['B',[-3,2.65]],['C',[3*Math.cos(5*PI/6),3*Math.sin(5*PI/6)]],['D',[3*Math.cos(7*PI/6),3*Math.sin(7*PI/6)]]]
      .forEach(([l,q])=>p.point(q,{color:solved&&l==='A'?C.c:C.d,label:l}));}},
  prompt:R`Consider the polar point \(\left(-3,-\frac{7\pi}{6}\right)\).<br>(a) Which of the labeled points shows \(\left(-3,-\frac{7\pi}{6}\right)\)? (Grid circles at radius \(1\) to \(4\), spokes every \(\frac\pi6\).)<br>(b) Convert the point from polar to Cartesian coordinates.`,
  parts:[{k:'p',label:'(a)',kind:'choice',options:['A','B','C','D'],ans:0},
   {k:'x',label:R`(b) \(x=\)`,kind:'number',ans:3*Math.sqrt(3)/2,sol:'3sqrt(3)/2'},{k:'y',label:R`\(y=\)`,kind:'number',ans:-1.5,sol:'-3/2'}],
  solution:R`<p>(a) The angle \(-\frac{7\pi}{6}\) points the same way as \(\frac{5\pi}{6}\), up and to the left. The radius is negative, so go the opposite way: angle \(\frac{5\pi}{6}+\pi=\frac{11\pi}{6}\), distance \(3\). That is <b>A</b>. Point C ignores the minus sign on \(r\), and D ignores the one on the angle.</p><p>(b) \(x=-3\cos\!\left(-\frac{7\pi}{6}\right)=-3\left(-\frac{\sqrt3}{2}\right)=\frac{3\sqrt3}{2}\) and \(y=-3\sin\!\left(-\frac{7\pi}{6}\right)=-3\cdot\frac12=-\frac32\). Fourth quadrant, matching A.</p>`}},

{id:'crv-inner-loop',topic:'curves',title:'The inner loop of a limaçon',
 concept:{q:R`How do you find the angle interval that traces the inner loop of \(r=2+4\sin\theta\)? Why do the zeros of \(r\) matter, and why are they not the whole story?`,
  rubric:['A loop through the pole starts and ends where r = 0, so solve 2 + 4 sin(theta) = 0: theta = 7pi/6 and 11pi/6','Check the sign of r between the zeros: on (7pi/6, 11pi/6) the radius is negative, and that stretch traces the inner loop exactly once','The area is one half the integral of r^2 over exactly that interval'],
  model:R`<p>A loop through the pole begins and ends where \(r=0\). Here \(\sin\theta=-\frac12\) at \(\theta=\frac{7\pi}{6}\) and \(\frac{11\pi}{6}\). Between them \(r\lt0\), so those points are plotted opposite their angle, in the upper half plane, and they trace the small inner loop once.</p><p>So \(A=\frac12\int_{7\pi/6}^{11\pi/6}(2+4\sin\theta)^2\,d\theta\). Zeros only give candidate endpoints. Checking a point in between confirms which loop you get.</p>`},
 app:{source:QZ(4)+' · Problem 1 (from WebAssign)',
  fig:{style:'max-width:340px',opts:{xmin:-6.6,xmax:6.6,ymin:-6.6,ymax:6.6,grid:false,axes:false,labels:false},draw(p,solved){
    polarFrame(p,0,0,6,1,2);[2,4,6].forEach(x=>p.text([x,0],String(x),{dx:-3,dy:14,font:SMALL}));
    if(solved){const f=t=>2+4*Math.sin(t);polarAt(p,0,0,1,f,0,TAU);polarAt(p,0,0,1,f,7*PI/6,11*PI/6,{color:C.a,width:3});}}},
  prompt:R`(a) Sketch the polar curve \(r=2+4\sin(\theta)\). The work behind the sketch: give the angles in \([0,2\pi)\) where the curve passes through the pole, and the largest value of \(r\). (The figure draws the curve once you finish.)<br>(b) Choose the integral that computes the area of the region enclosed by the inner loop of the curve.`,
  parts:[{k:'z',label:R`(a) \(r=0\) at \(\theta=\)`,kind:'custom',check:angles([7*PI/6,11*PI/6]),sol:'7pi/6, 11pi/6',placeholder:'comma-separated'},
   {k:'m',label:R`largest \(r=\)`,kind:'number',ans:6,sol:'6'},
   {k:'i',label:'(b)',kind:'choice',options:[R`\(\displaystyle\int_0^{7\pi/6}\tfrac12(2+4\sin\theta)^2\,d\theta\)`,R`\(\displaystyle\int_{7\pi/6}^{11\pi/6}\tfrac12(2+4\sin\theta)^2\,d\theta\)`,R`\(\displaystyle\int_{7\pi/6}^{3\pi/2}\tfrac12(2+4\sin\theta)^2\,d\theta\)`,R`\(\displaystyle\int_0^{\pi}\tfrac12(2+4\sin\theta)^2\,d\theta\)`,R`\(\displaystyle\int_{\pi/2}^{3\pi/2}\tfrac12(2+4\sin\theta)^2\,d\theta\)`,R`\(\displaystyle\int_0^{2\pi}\tfrac12(2+4\sin\theta)^2\,d\theta\)`],ans:1}],
  solution:R`<p>(a) \(r=0\) when \(\sin\theta=-\frac12\): \(\theta=\frac{7\pi}{6},\frac{11\pi}{6}\). The largest \(r\) is \(2+4=6\), at \(\theta=\frac\pi2\). From \(\theta=0\) (\(r=2\)) the curve swings up through \((0,6)\), reaches the pole at \(\frac{7\pi}{6}\), traces the inner loop while \(r\lt0\) (its top is \((0,2)\), at \(\theta=\frac{3\pi}{2}\)), and leaves the pole at \(\frac{11\pi}{6}\) to return to \((2,0)\).</p><p>(b) \(\displaystyle\int_{7\pi/6}^{11\pi/6}\frac12(2+4\sin\theta)^2\,d\theta\), which equals \(4\pi-6\sqrt3\). The interval \(\left[\frac{7\pi}{6},\frac{3\pi}{2}\right]\) is only half of the loop.</p>`}},

{id:'crv-polar-area-below',topic:'curves',title:'Polar area cut off by the x-axis',
 concept:{q:R`State the polar area formula. How do you choose the limits so that you sweep exactly the shaded region once, and what goes wrong if you square carelessly?`,
  rubric:['A = one half the integral of r^2 d(theta), between the two rays that bound the region','The region below the x-axis is swept by theta from pi to 2pi, where sin(theta) <= 0','Square the whole radius: (3 + 2 sin theta)^2 = 9 + 12 sin theta + 4 sin^2 theta, keeping the cross term, then use sin^2 = (1 - cos 2 theta)/2'],
  model:R`<p>\(A=\frac12\int_\alpha^\beta f(\theta)^2\,d\theta\), where the rays \(\theta=\alpha\) and \(\theta=\beta\) bound the region and the interval sweeps it once. The part of \(r=3+2\sin\theta\) below the \(x\)-axis is swept from \(\theta=\pi\) to \(\theta=2\pi\).</p><p>Square the whole radius, including the cross term \(12\sin\theta\), and integrate \(\sin^2\theta\) with the half-angle identity.</p>`},
 app:{source:QZ(4)+' · Problem 2',
  fig:{style:'max-width:300px',opts:{xmin:-4.5,xmax:4.5,ymin:-2.5,ymax:6.5,grid:false,axes:true,labels:false},draw(p){
    const f=t=>3+2*Math.sin(t);const pts=[];for(let i=0;i<=120;i++){const t=PI+PI*i/120;pts.push([f(t)*Math.cos(t),f(t)*Math.sin(t)]);}
    p.poly(pts,{fill:'rgba(120,113,108,.3)',stroke:null});polarAt(p,0,0,1,f,0,TAU);}},
  prompt:R`Consider the shaded region bounded by the polar curve \(r=3+2\sin(\theta)\) and the \(x\)-axis, shown in the figure.<br>(a) Which one of the following integrals computes the area of the shaded region?<br>(b) Calculate the area of the shaded region (exact).`,
  parts:[{k:'i',label:'(a)',kind:'choice',options:[R`\(\displaystyle\int_0^{2\pi}\tfrac12\big[3+2\sin(\theta)\big]^2d\theta\)`,R`\(\displaystyle\int_0^{2\pi}\tfrac12\big[3+2\sin(\theta)^2\big]d\theta\)`,R`\(\displaystyle\int_\pi^{2\pi}\tfrac12\big[3+2\sin(\theta)\big]^2d\theta\)`,R`\(\displaystyle\int_{-\pi/2}^{\pi/2}\tfrac12\big[3+2\sin(\theta)\big]^2d\theta\)`,R`\(\displaystyle\int_0^{\pi}\tfrac12\big[3+2\sin(\theta)\big]^2d\theta\)`,R`\(\displaystyle\int_\pi^{2\pi}\frac{9+4\sin^2(\theta)}{2}\,d\theta\)`],ans:2},
   {k:'A',label:'(b) area =',kind:'number',ans:11*PI/2-12,sol:'11pi/2-12'}],
  solution:R`<p>(a) The shaded part lies below the \(x\)-axis, swept by \(\pi\le\theta\le2\pi\): \(\displaystyle\int_\pi^{2\pi}\frac12\big[3+2\sin\theta\big]^2d\theta\). The last option drops the cross term \(12\sin\theta\).</p><p>(b) \(\dfrac12\displaystyle\int_\pi^{2\pi}\big(9+12\sin\theta+4\sin^2\theta\big)\,d\theta=\frac12\Big[9\pi+12(-2)+4\cdot\frac\pi2\Big]=\frac{11\pi}{2}-12\approx5.28\), using \(\int_\pi^{2\pi}\sin\theta\,d\theta=-2\) and \(\int_\pi^{2\pi}\sin^2\theta\,d\theta=\frac\pi2\).</p>`}},

{id:'crv-trochoid',topic:'curves',title:'Matching a parametric curve, then its length',
 concept:{q:R`How do you match parametric equations to a graph without a calculator, and what integral gives the length of the curve?`,
  rubric:['Compute checkable features from the formulas: the starting point at t = 0, the range of y (here from 1 - 3 = -2 to 1 + 3 = 4) and where its extremes occur','The direction of motion at the start comes from x\'(0) and y\'(0)','Length = the integral of sqrt(x\'(t)^2 + y\'(t)^2) dt over a t-interval that traces the curve exactly once'],
  model:R`<p>Read off features you can check: the starting point \((x(0),y(0))\), the range of \(y\) and where its extremes happen, and the direction of motion from \(x'(0)\) and \(y'(0)\). One or two of them usually rule out every wrong graph.</p><p>Length is \(L=\int_a^b\sqrt{x'(t)^2+y'(t)^2}\,dt\), over an interval that traces the curve exactly once.</p>`},
 app:{source:QZ(5)+' · Problem 1 (from WebAssign)',
  fig:{cls:'short',opts:{xmin:0,xmax:40,ymin:0,ymax:26.7,grid:false,axes:false,labels:false},draw(p,solved){
    const ys=[t=>-1+3*Math.cos(t),t=>2-3*Math.cos(t),t=>3*Math.cos(t),t=>1-3*Math.cos(t)],rng=[[-4,2],[-1,5],[-3,3],[-2,4]];
    ys.forEach((g,i)=>{
      const ox=2.5+20*(i%2),oy=i<2?14.8:1.8,w=16.5,h=10.2,y0=rng[i][0]-0.5,y1=rng[i][1]+0.5;
      const X=x=>ox+(x+3)/(4*PI+6)*w,Y=y=>oy+(y-y0)/(y1-y0)*h;
      seg(p,[X(-3),Y(0)],[X(4*PI+3),Y(0)]);seg(p,[X(0),Y(y0)],[X(0),Y(y1)]);
      for(let k=1;k<=4;k++){seg(p,[X(k*PI),Y(0)-0.2],[X(k*PI),Y(0)+0.2]);p.text([X(k*PI),Y(0)],(k>1?k:'')+'π',{align:'center',dy:13,font:SMALL});}
      [rng[i][0],rng[i][1]].forEach(v=>{seg(p,[X(0)-0.25,Y(v)],[X(0)+0.25,Y(v)]);p.text([X(0),Y(v)],String(v).replace('-','−'),{align:'right',dx:-5,dy:4,font:SMALL});});
      p.param(t=>[X(t-3*Math.sin(t)),Y(g(t))],0,4*PI,{n:400,width:2,color:solved&&i===3?C.c:C.b});
      p.text([ox-2,oy+h],'ABCD'[i],{font:BOLD,color:C.ink});});}},
  prompt:R`Consider the parametric equations \(x=t-3\sin(t)\), \(y=1-3\cos(t)\), \(0\le t\le4\pi\).<br>(a) Choose the parametric curve that is traced out by these equations.<br>(b) Set up, but do not evaluate, an integral that represents the length of the curve: \(L=\displaystyle\int_a^b h(t)\,dt\).`,
  parts:[{k:'g',label:'(a)',kind:'choice',options:['A','B','C','D'],ans:3},
   {k:'a',label:R`(b) \(a=\)`,kind:'number',ans:0,sol:'0'},{k:'b',label:R`\(b=\)`,kind:'number',ans:4*PI,sol:'4pi'},
   {k:'h',label:R`\(h(t)=\)`,kind:'expr',ans:'sqrt(10-6cos(t))',vars:['t'],sol:'sqrt((1-3cos(t))^2+(3sin(t))^2)',xwide:true}],
  solution:R`<p>(a) At \(t=0\) the point is \((0,-2)\), and \(y=1-3\cos t\) runs between \(-2\) and \(4\), reaching \(4\) at \(t=\pi\) and \(3\pi\). Only <b>D</b> starts at \((0,-2)\) with that range. (A is \(y=-1+3\cos t\), B is \(y=2-3\cos t\), C is \(y=3\cos t\).)</p><p>(b) \(x'=1-3\cos t\) and \(y'=3\sin t\), so \(L=\displaystyle\int_0^{4\pi}\sqrt{(1-3\cos t)^2+9\sin^2t}\,dt=\int_0^{4\pi}\sqrt{10-6\cos t}\,dt\). No arc is traced twice (the second loop is a new copy shifted right by \(2\pi\)), so the whole interval counts once.</p>`}},

{id:'crv-param-tangent-area',topic:'curves',title:'Horizontal tangents and the area under a parametric curve',
 concept:{q:R`For \(x=f(t)\), \(y=g(t)\): when is the tangent line horizontal, and how do you write the area under the curve as a \(t\)-integral?`,
  rubric:['The slope is dy/dx = g\'(t)/f\'(t), so the tangent is horizontal where g\'(t) = 0 and f\'(t) is not 0','Area under the curve = the integral of g(t) f\'(t) dt, valid when y >= 0 and x is monotone in t (with a minus sign if x decreases)','The limits are the t-values where x reaches the given x-bounds, not the x-values themselves'],
  model:R`<p>The slope is \(\frac{dy}{dx}=\frac{g'(t)}{f'(t)}\), so the tangent is horizontal where \(g'(t)=0\) and \(f'(t)\ne0\).</p><p>Area under the curve: \(A=\int_\alpha^\beta g(t)f'(t)\,dt\), when \(g\ge0\) and \(f\) increases on \([\alpha,\beta]\) (put a minus sign in front if \(f\) decreases). Convert the \(x\)-bounds to \(t\)-bounds by solving \(f(t)=x\).</p>`},
 app:{source:QZ(5)+' · Problem 2',
  prompt:R`Consider the parametric equations \(x=1+\ln(t)\), \(y=\sin(t)\), for \(t>0\).<br>(a) For which of the following \(t\) values is the tangent line horizontal? Select all that apply: \(t=\frac\pi2\), \(t=\pi\), \(t=\frac{3\pi}{2}\), \(t=\frac1e\), \(t=e\), or no \(t\) values. Type every value that applies, comma-separated, or none.<br>(b) Write an integral \(\displaystyle\int_\alpha^\beta k(t)\,dt\), in terms of the parameter \(t\), that computes the area under the curve between the lines \(x=0\) and \(x=2\). Do not evaluate it.`,
  parts:[{k:'t',label:'(a)',kind:'custom',check:listOf([PI/2,3*PI/2]),sol:'pi/2, 3pi/2',placeholder:'like pi, e'},
   {k:'al',label:R`(b) \(\alpha=\)`,kind:'number',ans:1/Math.E,sol:'1/e'},{k:'be',label:R`\(\beta=\)`,kind:'number',ans:Math.E,sol:'e'},
   {k:'k',label:R`\(k(t)=\)`,kind:'expr',ans:'sin(t)/t',vars:['t'],domain:{t:[0.4,2.7]},sol:'sin(t)/t'}],
  solution:R`<p>(a) \(\frac{dy}{dt}=\cos t\) and \(\frac{dx}{dt}=\frac1t\ne0\). So the tangent is horizontal where \(\cos t=0\): from the list, \(t=\frac\pi2\) and \(t=\frac{3\pi}{2}\).</p><p>(b) \(x=0\) gives \(\ln t=-1\), so \(t=\frac1e\). \(x=2\) gives \(t=e\). On \(\left[\frac1e,e\right]\), \(x\) increases and \(y=\sin t\ge0\) (since \(e\lt\pi\)), so \(A=\displaystyle\int_{1/e}^{e}\sin(t)\cdot\frac1t\,dt\).</p>`}},

{id:'crv-arclength',topic:'curves',title:'Arclength between two given points',
 concept:{q:R`To find the arclength of a parametric curve between two given points, what do you do before integrating, and why must the interval trace the arc only once?`,
  rubric:['Find the parameter value for each endpoint by solving both coordinate equations','Check that the parameter interval traces the arc exactly once, with no retracing, or the integral counts part of it twice','L = the integral of sqrt(x\'(t)^2 + y\'(t)^2) dt over that interval; factor a perfect square out of the root when you can, which often sets up a substitution'],
  model:R`<p>Solve \(x(t)=x_0\) and \(y(t)=y_0\) for each endpoint to get the \(t\)-limits, and make sure the interval between them traces the arc once. Then \(L=\int_a^b\sqrt{x'(t)^2+y'(t)^2}\,dt\).</p><p>Under the root, look for a common square factor: \(\sqrt{t^2(\cdots)}=|t|\sqrt{\cdots}\), which usually sets up a substitution.</p>`},
 app:{source:PF+' · Question 5',
  prompt:R`Find the arclength of the parametric curve \(\left(t^3+1,\,t^2-3\right)\) from the point \((1,-3)\) to the point \((2,-2)\). Give the parameter interval \([a,b]\) and the exact length.`,
  parts:[{k:'a',label:R`\(a=\)`,kind:'number',ans:0,sol:'0'},{k:'b',label:R`\(b=\)`,kind:'number',ans:1,sol:'1'},
   {k:'L',label:R`\(L=\)`,kind:'number',ans:(Math.pow(13,1.5)-8)/27,sol:'(13sqrt(13)-8)/27'}],
  solution:R`<p>For \((1,-3)\): \(t^3+1=1\) gives \(t=0\), and \(t^2-3=-3\) agrees. For \((2,-2)\): \(t^3=1\) gives \(t=1\), and \(1-3=-2\) agrees. On \([0,1]\), \(x\) increases, so the arc is traced once.</p><p>\(x'=3t^2\) and \(y'=2t\), so \(\sqrt{9t^4+4t^2}=t\sqrt{9t^2+4}\) for \(t\ge0\). With \(u=9t^2+4\), \(du=18t\,dt\): \(L=\displaystyle\int_0^1t\sqrt{9t^2+4}\,dt=\frac{1}{27}\Big[(9t^2+4)^{3/2}\Big]_0^1=\frac{13\sqrt{13}-8}{27}\approx1.44\).</p>`}},

{id:'crv-three-lobes',topic:'curves',title:'A three-lobed polar graph and the region between two curves',
 concept:{q:R`How do you identify the graph of \(r=2-\sin(3\theta)\) among similar candidates, and how do you set up the area inside one polar curve and outside another?`,
  rubric:['Find where r is largest and smallest: r = 3 where sin(3 theta) = -1, at theta = pi/2, 7pi/6, 11pi/6, and r = 1 where sin(3 theta) = 1, at pi/6, 5pi/6, 3pi/2; r is never 0, so the curve misses the pole','Area between polar curves = one half the integral of (outer^2 - inner^2), over the angles where that order holds','Inside r = 2 and outside the other curve needs 2 > 2 - sin(3 theta), so sin(3 theta) > 0, which in the first quadrant is 0 < theta < pi/3'],
  model:R`<p>Locate the extremes: \(r=3\) where \(\sin3\theta=-1\) (\(\theta=\frac\pi2,\frac{7\pi}{6},\frac{11\pi}{6}\)) and \(r=1\) where \(\sin3\theta=1\) (\(\theta=\frac\pi6,\frac{5\pi}{6},\frac{3\pi}{2}\)). Since \(1\le r\le3\), the curve never reaches the pole: three lobes, one pointing straight up.</p><p>For the region inside one curve and outside another, \(A=\frac12\int\big(r_{\text{out}}^2-r_{\text{in}}^2\big)\,d\theta\) over the angles where that order holds. Square each radius separately: \(r_2^2-r_1^2\ne(r_2-r_1)^2\).</p>`},
 app:{source:PF+' · Question 14',
  fig:{cls:'short',opts:{xmin:0,xmax:30,ymin:0,ymax:20,grid:false,axes:false,labels:false},draw(p,solved){
    const fs=[t=>2-Math.cos(3*t),t=>2-Math.sin(3*t),t=>2+Math.cos(3*t),t=>2+Math.sin(3*t),t=>2*Math.sin(3*t),t=>2*Math.cos(3*t)];
    fs.forEach((f,i)=>{const x0=5+10*(i%3),y0=i<3?15:5;polarFrame(p,x0,y0,4,1);polarAt(p,x0,y0,1,f,0,TAU,{color:solved&&i===1?C.c:C.b});p.text([x0-4.8,y0+3.8],'ABCDEF'[i],{font:BOLD,color:C.ink});});}},
  prompt:R`(a) Which of the graphs A to F is the polar graph of \(r=2-\sin(3\theta)\)? (Grid circles at radius \(1\) to \(4\).)<br>(b) Which of the following integrals computes the area in the first quadrant which is inside the polar curve \(r=2\) and outside the polar curve \(r=2-\sin(3\theta)\)?<br>Going further: evaluate that integral exactly.`,
  parts:[{k:'g',label:'(a)',kind:'choice',options:['A','B','C','D','E','F'],ans:1},
   {k:'i',label:'(b)',kind:'choice',options:[R`\(\frac12\displaystyle\int_0^{\pi/2}4-(2-\sin(3\theta))^2\,d\theta\)`,R`\(\frac12\displaystyle\int_0^{\pi/3}2-(2-\sin(3\theta))\,d\theta\)`,R`\(\frac12\displaystyle\int_0^{\pi/3}4-(2-\sin(3\theta))^2\,d\theta\)`,R`\(\frac12\displaystyle\int_0^{\pi/2}(2-\sin(3\theta))^2-4\,d\theta\)`,R`\(\frac12\displaystyle\int_0^{\pi/2}2-(2-\sin(3\theta))\,d\theta\)`,R`\(\frac12\displaystyle\int_0^{\pi/3}(2-\sin(3\theta))^2-4\,d\theta\)`],ans:2},
   {k:'A',label:'Going further: area =',kind:'number',ans:4/3-PI/12,sol:'4/3-pi/12'}],
  solution:R`<p>(a) <b>B</b>: \(r\) runs from \(1\) to \(3\), with the outermost points at \(\theta=\frac\pi2,\frac{7\pi}{6},\frac{11\pi}{6}\) (up, lower left, lower right). A is \(2-\cos3\theta\), C is \(2+\cos3\theta\), D is \(2+\sin3\theta\), and E and F are the roses \(2\sin3\theta\) and \(2\cos3\theta\), which pass through the pole.</p><p>(b) The circle is outside the curve where \(2>2-\sin3\theta\), that is \(\sin3\theta>0\), which in the first quadrant means \(0\lt\theta\lt\frac\pi3\). On \(\left(\frac\pi3,\frac\pi2\right)\) the curve is outside the circle, so that piece contributes nothing: \(\dfrac12\displaystyle\int_0^{\pi/3}\Big[4-(2-\sin3\theta)^2\Big]\,d\theta\).</p><p>Going further: \(4-(2-\sin3\theta)^2=4\sin3\theta-\sin^23\theta\), with \(\int_0^{\pi/3}4\sin3\theta\,d\theta=\frac83\) and \(\int_0^{\pi/3}\sin^23\theta\,d\theta=\frac\pi6\). The area is \(\frac12\left(\frac83-\frac\pi6\right)=\frac43-\frac{\pi}{12}\approx1.07\).</p>`}},

/* ================================================================ improper integrals, sequences, series, remainders */
{id:'sr-improper-def',topic:'series',title:'Defining an integral over an infinite interval',
 concept:{q:R`Why is \(\int_{-\infty}^bf'(x)\,dx\) not just \(f(b)-f(-\infty)\)? State the definition, and say when the integral converges.`,
  rubric:['-infinity is not a number you can plug into f; the improper integral is defined as a limit of proper integrals','The integral from -infinity to b is the limit as t goes to -infinity of the integral from t to b, which by the Fundamental Theorem is f(b) minus the limit of f(t)','It converges exactly when that limit exists and is finite'],
  model:R`<p>\(\int_{-\infty}^bg\,dx\) is defined as \(\displaystyle\lim_{t\to-\infty}\int_t^bg\,dx\). With \(g=f'\) continuous, the Fundamental Theorem gives \(\int_t^bf'\,dx=f(b)-f(t)\), so the integral is \(f(b)-\lim_{x\to-\infty}f(x)\). It converges only if that limit is finite. "\(f(-\infty)\)" is not a value you can plug in.</p>`},
 app:{source:QZ(7)+' · Problem 1 (from WebAssign)',
  prompt:R`Suppose that \(f'\) is continuous on the interval \((-\infty,b]\).<br>(a) Which of the following defines \(\displaystyle\int_{-\infty}^bf'(x)\,dx\)?<br>(b) Determine, by definition, whether \(\displaystyle\int_{-\infty}^0\frac{x}{(x^2+5)^3}\,dx\) is convergent or divergent. If it is convergent, evaluate it.`,
  parts:[{k:'d',label:'(a)',kind:'choice',options:[R`\(f(b)-\Big[\lim\limits_{x\to-\infty}f(x)\Big]\)`,R`\(\Big[\lim\limits_{x\to b^+}f(x)\Big]-f(-\infty)\)`,R`\(f(-\infty)-\Big[\lim\limits_{x\to b^+}f(x)\Big]\)`,R`\(f(b)-f(-\infty)\)`,R`\(\Big[\lim\limits_{x\to-\infty}f(x)\Big]-f(b)\)`,R`\(f(-\infty)-\Big[\lim\limits_{x\to b^-}f(x)\Big]\)`],ans:0},
   {k:'v',label:'(b) value =',kind:'custom',check:lim(-0.01),sol:'-1/100',placeholder:'value, or diverges'}],
  solution:R`<p>(a) \(f(b)-\Big[\lim_{x\to-\infty}f(x)\Big]\), because \(\displaystyle\lim_{t\to-\infty}\int_t^bf'(x)\,dx=\lim_{t\to-\infty}\big(f(b)-f(t)\big)\).</p><p>(b) With \(u=x^2+5\), \(\displaystyle\int\frac{x\,dx}{(x^2+5)^3}=-\frac{1}{4(x^2+5)^2}\). Then \(\displaystyle\lim_{t\to-\infty}\left[-\frac{1}{4(x^2+5)^2}\right]_t^0=-\frac{1}{100}+\lim_{t\to-\infty}\frac{1}{4(t^2+5)^2}=-\frac{1}{100}\). The limit is finite, so the integral <b>converges</b> to \(-\frac{1}{100}\). It is negative because \(x\lt0\) on the whole interval.</p>`}},

{id:'sr-improper-ln',topic:'series',title:'A logarithm that blows up at an endpoint',
 concept:{q:R`Explain in words why \(\displaystyle\int_1^3\ln(x-1)\,dx\) is an improper integral, and say which one-sided limit defines it.`,
  rubric:['ln(x-1) tends to -infinity as x tends to 1 from the right, so the integrand has an infinite discontinuity at the endpoint x = 1 (a Type II improper integral)','The interval itself is finite, and the integrand is continuous on (1, 3], so x = 1 is the only problem','It is defined as the limit as t goes to 1 from the right of the integral from t to 3'],
  model:R`<p>The interval \([1,3]\) is finite, but \(\ln(x-1)\to-\infty\) as \(x\to1^+\): the integrand has an infinite discontinuity at the left endpoint, so this is a Type II improper integral. It is continuous on \((1,3]\), so the only fix needed is at \(x=1\): \(\displaystyle\int_1^3\ln(x-1)\,dx=\lim_{t\to1^+}\int_t^3\ln(x-1)\,dx\).</p>`},
 app:{source:QZ(7)+' · Problem 2',
  prompt:R`Consider \(\displaystyle\int_1^3\ln(x-1)\,dx\). (Part (a), explaining why it is improper, is the concept step.)<br>(b) Which of the following is the correct way to define \(\displaystyle\int_1^3\ln(x-1)\,dx\) in terms of limits?<br>Going further: evaluate it exactly, or type diverges.`,
  parts:[{k:'d',label:'(b)',kind:'choice',options:[R`\(\displaystyle\lim_{t\to3^+}\int_1^t\ln(x-1)\,dx\)`,R`\(\displaystyle\lim_{t\to1^+}\int_t^3\ln(x-1)\,dx\)`,R`\(\displaystyle\lim_{t\to1^-}\int_t^3\ln(x-1)\,dx\)`,R`\(\displaystyle\lim_{t\to\infty}\int_1^t\ln(x-1)\,dx\)`,R`\(\displaystyle\lim_{t\to2^-}\int_1^t\ln(x-1)\,dx+\lim_{s\to2^+}\int_s^3\ln(x-1)\,dx\)`,R`\(\displaystyle\lim_{t\to e^-}\int_0^t\ln(x-1)\,dx+\lim_{s\to e^+}\int_s^3\ln(x-1)\,dx\)`],ans:1},
   {k:'v',label:'Going further: value =',kind:'custom',check:lim(2*Math.LN2-2),sol:'2ln(2)-2',placeholder:'value, or diverges'}],
  solution:R`<p>(b) The only bad point is \(x=1\), approached from inside the interval: \(\displaystyle\lim_{t\to1^+}\int_t^3\ln(x-1)\,dx\). Nothing goes wrong at \(2\), \(3\), or \(e\), and \(t\to1^-\) would leave the domain of \(\ln(x-1)\).</p><p>Going further: with \(u=x-1\) and \(\int\ln u\,du=u\ln u-u\), \(\displaystyle\lim_{t\to1^+}\Big[(x-1)\ln(x-1)-(x-1)\Big]_t^3=2\ln2-2-\lim_{s\to0^+}(s\ln s-s)=2\ln2-2\), since \(s\ln s\to0\). It <b>converges</b>, to about \(-0.61\).</p>`}},

{id:'sr-seq-factorial',topic:'series',title:'A sequence of factorial ratios',
 concept:{q:R`How do you simplify a ratio of factorials like \(\frac{(3n-1)!}{(3n+1)!}\)? And why is \(\frac\infty\infty\) never the value of a limit?`,
  rubric:['Write the larger factorial in terms of the smaller: (3n+1)! = (3n+1)(3n)(3n-1)!, so the ratio is 1/(3n(3n+1))','Then take the limit of the simplified form, here 0','infinity over infinity is an indeterminate form, a signal to simplify, not an answer'],
  model:R`<p>Expand the larger factorial until the smaller one appears: \((3n+1)!=(3n+1)(3n)\,(3n-1)!\). The common factor cancels, leaving \(\frac{1}{3n(3n+1)}\), whose limit is \(0\).</p><p>\(\frac\infty\infty\) only describes the form before simplifying. It is never a final answer.</p>`},
 app:{source:QZ(8)+' · Problem 1 (from WebAssign)',
  prompt:R`Consider the sequence \(\{a_n\}=\left\{\dfrac{2!}{4!},\dfrac{5!}{7!},\dfrac{8!}{10!},\dfrac{11!}{13!},\dots\right\}\).<br>(a) Find a formula in terms of \(n\) for the general term \(a_n\), with the sequence starting at \(n=1\).<br>(b) Find \(\displaystyle\lim_{n\to\infty}a_n\). If the limit diverges to \(\infty\) or \(-\infty\), say so; otherwise choose DNE if the limit does not exist.`,
  parts:[{k:'a',label:R`(a) \(a_n=\)`,kind:'custom',check:seqExpr(e=>1/(3*e.n*(3*e.n+1))),sol:'(3n-1)!/(3n+1)!'},
   {k:'L',label:'(b)',kind:'choice',options:[R`\(\infty\)`,'DNE','1','0',R`\(\frac{\infty}{\infty}\)`,R`\(-1\)`],ans:3}],
  solution:R`<p>(a) The top factorials \(2,5,8,11,\dots\) are \(3n-1\), and each bottom is two more: \(a_n=\dfrac{(3n-1)!}{(3n+1)!}=\dfrac{1}{3n(3n+1)}\) for \(n\ge1\).</p><p>(b) \(\dfrac{1}{3n(3n+1)}\to0\), so the limit is \(0\).</p>`}},

{id:'sr-seq-decimals',topic:'series',title:'A closed formula for 0.9, 0.99, 0.999',
 concept:{q:R`How do you turn a list of terms into a closed formula, and how do you check that the formula really matches?`,
  rubric:['Compare each term with a simple target: here 1 - a_n = 1/10, 1/100, 1/1000, ..., so a_n = 1 - 1/10^n','Check the formula at n = 1, 2, 3 against the given terms, since a wrong formula can match the first term','Then use limit laws: 1/10^n tends to 0, so a_n tends to 1'],
  model:R`<p>Compare each term with something simple. Here \(1-a_n=0.1,0.01,0.001,\dots=\frac{1}{10^n}\), so \(a_n=1-\frac{1}{10^n}\). Always check \(n=1,2,3\): \(0.9,0.99,0.999\). A formula like \(\left(\frac{9}{10}\right)^n\) matches the first term only, which is why the check matters.</p><p>Then \(\frac{1}{10^n}\to0\) gives \(a_n\to1\).</p>`},
 app:{source:QZ(9)+' · Problem 2',
  prompt:R`Consider the sequence \(0.9,\ 0.99,\ 0.999,\ 0.9999,\dots\)<br>(a) Determine the general form of the sequence for \(n\ge1\).<br>(b) Evaluate \(\displaystyle\lim_{n\to\infty}a_n\).`,
  parts:[{k:'f',label:'(a)',kind:'choice',options:[R`\(a_n=\dfrac{9}{10^n}\)`,R`\(a_n=\left(\dfrac{9}{10}\right)^n\)`,R`\(a_n=1-\dfrac{1}{10^n}\)`,R`\(a_n=\left(1-\dfrac{1}{10}\right)^n\)`,R`\(a_n=1+\left(1-\dfrac{1}{10}\right)^n\)`,'Not possible'],ans:2},
   {k:'L',label:R`(b) \(\lim a_n=\)`,kind:'custom',check:lim(1),sol:'1'}],
  solution:R`<p>(a) \(a_n=1-\dfrac{1}{10^n}\), which gives \(0.9,0.99,0.999,\dots\) The options \(\left(\frac9{10}\right)^n\) and \(\left(1-\frac1{10}\right)^n\) are the same formula, and give \(0.81\) at \(n=2\).</p><p>(b) \(\frac{1}{10^n}\to0\), so \(a_n\to1\).</p>`}},

{id:'sr-integral-test-fails',topic:'series',title:'When the Integral Test does not apply',
 concept:{q:R`State the Integral Test with its conditions. For \(\sum\frac{9\cos(\pi n)}{\sqrt n}\), why can you not use it, and which tests settle the series instead?`,
  rubric:['Integral Test: a_n = f(n) with f positive, continuous, and eventually decreasing on [1, infinity); then the series and the integral both converge or both diverge','9 cos(pi x)/sqrt(x) changes sign and is not decreasing, so the test does not apply, which by itself says nothing about convergence','cos(pi n) = (-1)^n, so the Alternating Series Test with b_n = 9/sqrt(n) (positive, decreasing, tending to 0) gives convergence; the sum of |a_n| is a p-series with p = 1/2, which diverges, so the convergence is conditional'],
  model:R`<p>The Integral Test needs \(a_n=f(n)\) with \(f\) positive, continuous, and eventually decreasing. Here \(f(x)=\frac{9\cos(\pi x)}{\sqrt x}\) oscillates in sign, so the test is unavailable. That alone says nothing about convergence.</p><p>At integers \(\cos(\pi n)=(-1)^n\), so the series is \(\sum(-1)^n\frac{9}{\sqrt n}\). AST: \(b_n=\frac{9}{\sqrt n}\) is positive, decreasing, and tends to \(0\), so it converges. And \(\sum|a_n|=9\sum n^{-1/2}\) diverges (\(p\)-series, \(p=\frac12\le1\)). So it converges conditionally.</p>`},
 app:{source:QZ(10)+' · Problem 1 (from WebAssign)',
  prompt:R`Consider the function \(f(x)=\dfrac{9\cos(\pi x)}{\sqrt x}\).<br>(a) Select the correct statement about using the Integral Test for the infinite series \(\displaystyle\sum_{n=1}^\infty\frac{9\cos(\pi n)}{\sqrt n}\).<br>(b) Use any test to determine if the series converges or diverges. Give the exponent \(p\) of the \(p\)-series that \(\sum|a_n|\) is a multiple of, and classify the series.`,
  parts:[{k:'s',label:'(a)',kind:'choice',options:[R`The Integral Test can be used to determine whether the series is convergent since the function is positive and decreasing on \([1,\infty)\).`,R`The Integral Test can be used to determine whether the series is convergent since the function is not positive and not decreasing on \([1,\infty)\).`,R`The Integral Test can be used to determine whether the series is convergent since it does not matter if the function is positive or decreasing on \([1,\infty)\).`,R`The Integral Test cannot be used to determine whether the series is convergent since the function is not positive and not decreasing on \([1,\infty)\).`,'There is not enough information to determine whether or not the Integral Test can be used.'],ans:3},
   {k:'p',label:R`(b) \(p=\)`,kind:'number',ans:0.5,sol:'1/2'},{k:'v',label:'The series',kind:'choice',options:V3,ans:1}],
  solution:R`<p>(a) The Integral Test <b>cannot</b> be used: \(f\) is not positive and not decreasing on \([1,\infty)\), because \(\cos(\pi x)\) changes sign.</p><p>(b) \(\cos(\pi n)=(-1)^n\), so \(a_n=(-1)^n\frac{9}{\sqrt n}\). By the Alternating Series Test (\(b_n=\frac{9}{\sqrt n}\) is positive, decreasing, and tends to \(0\)) the series converges. But \(\sum|a_n|=9\sum\frac{1}{n^{1/2}}\) is a \(p\)-series with \(p=\frac12\le1\), which diverges. So the series <b>converges conditionally</b>.</p>`}},

{id:'sr-abs-asym',topic:'series',title:'An alternating sign hidden in a cosine',
 concept:{q:R`For a series whose sign alternates, which do you test first, absolute convergence or the AST? Name the theorem that lets absolute convergence finish the problem, and the test you use on \(\sum|a_n|\).`,
  rubric:['Test the series of absolute values first; if it converges, the Absolute Convergence Theorem says the series converges, absolutely','To test the sum of |a_n|, find its leading behavior and use the Asymptotic Comparison Test with a p-series, after checking both series are positive','Here cos((n+1) pi) = (-1)^(n+1), and |a_n| = n/(ln(n+1) + n^3) is asymptotic to 1/n^2, a convergent p-series with p = 2'],
  model:R`<p>Test \(\sum|a_n|\) first: if it converges, the Absolute Convergence Theorem finishes the problem with the stronger conclusion. Only if it diverges do you go on to the AST.</p><p>Here \(|a_n|=\frac{n}{\ln(n+1)+n^3}\). Since \(\ln(n+1)=o(n^3)\), \(|a_n|\sim\frac{n}{n^3}=\frac{1}{n^2}\). Both are positive and \(\sum\frac1{n^2}\) converges (\(p=2>1\)), so the Asymptotic Comparison Test gives convergence of \(\sum|a_n|\).</p>`},
 app:{source:PF+' · Question 6',
  prompt:R`Determine if the series \(\displaystyle\sum_{n=1}^\infty\frac{n\cos((n+1)\pi)}{\ln(n+1)+n^3}\) converges or diverges. Give the simple \(b_n\) with \(|a_n|\sim b_n\), and classify the series.`,
  parts:[{k:'b',label:R`\(b_n=\)`,kind:'custom',check:seqExpr(e=>1/(e.n*e.n)),sol:'1/n^2'},{k:'v',label:'The series',kind:'choice',options:V3,ans:0}],
  solution:R`<p>\(\cos((n+1)\pi)=(-1)^{n+1}\), so \(|a_n|=\dfrac{n}{\ln(n+1)+n^3}\). Dividing by \(\frac{1}{n^2}\): \(\dfrac{n^3}{\ln(n+1)+n^3}=\dfrac{1}{\frac{\ln(n+1)}{n^3}+1}\to1\), so \(|a_n|\sim\frac{1}{n^2}\).</p><p>Both are positive, and \(\sum\frac{1}{n^2}\) converges by the \(p\)-Series Test (\(p=2>1\)). By the Asymptotic Comparison Test \(\sum|a_n|\) converges, and by the Absolute Convergence Theorem the series <b>converges absolutely</b>.</p>`}},

{id:'sr-int-remainder',topic:'series',title:'An upper bound on the error of a partial sum',
 concept:{q:R`State the Integral Test Remainder Theorem with its conditions. Which integral bounds \(R_{10}\) from above, and why does it start where it does?`,
  rubric:['The series converges, a_k = f(k), and f is positive, continuous, and decreasing on [N, infinity)','Then the integral from N+1 to infinity of f <= R_N <= the integral from N to infinity of f','For R_10 the upper bound is the integral from 10 to infinity: the rectangles for a_11, a_12, ... sit under the curve from 10 on'],
  model:R`<p>If \(\sum a_k\) converges, \(a_k=f(k)\), and \(f\) is positive, continuous, and decreasing on \([N,\infty)\), then \(\int_{N+1}^\infty f\le R_N\le\int_N^\infty f\).</p><p>The upper bound for \(R_{10}\) starts the integral at \(10\), the last term you kept: the rectangles for \(a_{11},a_{12},\dots\) sit under the curve from \(10\) on.</p>`},
 app:{source:PF+' · Question 7',
  prompt:R`Find an upper bound on the error in approximating \(\displaystyle\sum_{n=1}^\infty\frac{2}{n^3}\) with \(\displaystyle\sum_{n=1}^{10}\frac{2}{n^3}\). Justify your reasoning.`,
  parts:[{k:'U',label:R`error \(\le\)`,kind:'number',ans:0.01,sol:'1/100'}],
  solution:R`<p>\(f(x)=\frac{2}{x^3}\) is positive, continuous, and decreasing on \([10,\infty)\), \(f(n)=a_n\), and the series converges (\(p\)-series, \(p=3>1\)). By the Integral Test Remainder Theorem, \(R_{10}\le\displaystyle\int_{10}^\infty\frac{2}{x^3}\,dx=\lim_{t\to\infty}\left[-\frac{1}{x^2}\right]_{10}^t=\frac{1}{100}\).</p><p>The same theorem also gives the lower bound \(R_{10}\ge\int_{11}^\infty\frac{2}{x^3}\,dx=\frac{1}{121}\).</p>`}},

{id:'sr-paired-series',topic:'series',title:'Partial sums of a paired series',
 concept:{q:R`What is a partial sum \(S_N\)? If the even and odd partial sums follow different formulas, when does the series converge? And what makes convergence conditional rather than absolute?`,
  rubric:['S_N is the sum of the first N terms; the series converges when S_N has a finite limit','If the even-indexed and the odd-indexed partial sums both tend to the same limit L, then S_N tends to L','Conditional means the series converges but the series of absolute values diverges; here the sum of |a_n| is twice the harmonic series'],
  model:R`<p>\(S_N\) adds the first \(N\) terms, and the series converges exactly when \(S_N\) has a finite limit. When the terms come in pairs, compute \(S_{2k}\) and \(S_{2k-1}\) separately: if both tend to the same \(L\), so does \(S_N\).</p><p>Conditional convergence needs both halves: the series converges, and \(\sum|a_n|\) diverges.</p>`},
 app:{source:PF+' · Question 10',
  prompt:R`Consider the infinite series \(\displaystyle\sum_{n=1}^\infty a_n=1-1+\frac12-\frac12+\frac13-\frac13+\frac14-\frac14+\frac15-\frac15+\cdots\)<br>(a) What is the 4th partial sum of this infinite series?<br>(b) What is the 54th partial sum?<br>(c) Which one of the following is true about \(\sum a_n\)?`,
  parts:[{k:'s4',label:R`(a) \(S_4=\)`,kind:'choice',options:[R`\(-\frac12\)`,R`\(\frac12\)`,R`\(\frac14\)`,'0',R`\(\frac13\)`,'It does not exist.'],ans:3},
   {k:'s',label:R`(b) \(S_{54}=\)`,kind:'number',ans:0,sol:'0'},
   {k:'c',label:'(c)',kind:'choice',options:['The series converges absolutely.','The series converges conditionally.','The series does not converge.','The series diverges to infinity.'],ans:1}],
  solution:R`<p>(a) \(S_4=1-1+\frac12-\frac12=0\).</p><p>(b) Every complete pair cancels, so every even partial sum is \(0\): \(S_{54}=0\).</p><p>(c) \(S_{2k}=0\) and \(S_{2k-1}=\frac1k\to0\), so \(S_N\to0\) and the series converges. (The AST also applies: the sizes \(1,1,\frac12,\frac12,\dots\) are positive, non-increasing, and tend to \(0\), and the signs alternate.) But \(\sum|a_n|=2\sum\frac1k\) diverges. So it <b>converges conditionally</b>.</p>`}},

{id:'sr-true-false',topic:'series',title:'True or false: partial sums, little-o, and two integrals',
 concept:{q:R`Is "\(f\) positive, continuous, decreasing, and \(f(x)\to0\)" enough for \(\int_1^\infty f\,dx\) to converge? And how do you handle an integrand that blows up inside the interval of integration?`,
  rubric:['No: 1/x is positive, continuous, decreasing, and tends to 0, but its integral is ln t, which tends to infinity','An interior blow-up must be split at the bad point into two improper integrals, each with its own one-sided limit','The whole integral converges only if both pieces converge; near 0, the integral of x^(-p) converges only for p < 1, so x^(-4) diverges there'],
  model:R`<p>Tending to \(0\) is not enough: \(\frac1x\) is positive, continuous, decreasing, and tends to \(0\), but \(\int_1^\infty\frac{dx}{x}=\lim\ln t=\infty\).</p><p>If the integrand blows up inside the interval, split there: \(\int_{-2}^3\frac{dx}{x^4}=\int_{-2}^0+\int_0^3\), each a one-sided limit. The whole converges only if both pieces do, and \(\int_0^3x^{-4}\,dx\) diverges, since near \(0\), \(x^{-p}\) needs \(p\lt1\).</p>`},
 app:{source:PF+' · Question 15',
  prompt:R`Determine if the following statements are true or false.<br>(a) The sequence \(\{a_n\}=\left\{\displaystyle\sum_{k=1}^n\frac{1}{k^2\left(\sqrt{k+1}-\sqrt k\right)}\right\}\) converges.<br>(b) Let \(f(x)\), \(g(x)\), and \(h(x)\) be positive-valued, continuous functions. As \(x\to\infty\), if \(f=o(g)\) and \(g=o(h)\), then \(f=o(h)\).<br>(c) If \(f(x)\) is a positive, continuous, and decreasing function on the interval \([1,\infty)\), and \(\lim_{x\to\infty}f(x)=0\), then \(\int_1^\infty f(x)\,dx\) converges.<br>(d) The integral \(\displaystyle\int_{-2}^3\frac{1}{x^4}\,dx\) diverges.`,
  parts:[{k:'a',label:'(a)',kind:'choice',options:TF,ans:0},{k:'b',label:'(b)',kind:'choice',options:TF,ans:0},{k:'c',label:'(c)',kind:'choice',options:TF,ans:1},{k:'d',label:'(d)',kind:'choice',options:TF,ans:0}],
  solution:R`<p><b>(a) True.</b> The \(a_n\) are the partial sums of \(\sum\frac{1}{k^2(\sqrt{k+1}-\sqrt k)}\). Rationalizing, \(\frac{1}{\sqrt{k+1}-\sqrt k}=\sqrt{k+1}+\sqrt k\sim2\sqrt k\), so the terms are \(\sim\frac{2}{k^{3/2}}\). By the Asymptotic Comparison Test with a \(p\)-series (\(p=\frac32>1\)) the series converges, which means its partial sums converge.</p><p><b>(b) True.</b> \(\frac fh=\frac fg\cdot\frac gh\to0\cdot0=0\).</p><p><b>(c) False.</b> \(f(x)=\frac1x\): \(\int_1^\infty\frac{dx}{x}\) diverges.</p><p><b>(d) True.</b> \(\frac{1}{x^4}\) blows up at \(0\), inside \([-2,3]\). Split there: \(\displaystyle\int_0^3x^{-4}\,dx=\lim_{t\to0^+}\left[-\frac{1}{3x^3}\right]_t^3=\infty\), so the whole integral diverges. Plugging \(-2\) and \(3\) straight into an antiderivative would produce a meaningless finite number.</p>`}},

{id:'sr-geometric-p',topic:'series',title:'A geometric series with a parameter',
 concept:{q:R`State the Geometric Series Test. Why is \(\sum_{n\ge1}\left(\frac p3\right)^n\) not a \(p\)-series, and how does the first included term change its sum?`,
  rubric:['The sum of A r^j from j = 0 converges to A/(1 - r) when |r| < 1, and diverges when |r| >= 1','Here the index n is in the exponent and p is a fixed number inside the ratio r = p/3; in a p-series the exponent p is fixed and n is the base','The sum is first term over (1 - r); starting at n = 1, the first term is r itself, not 1'],
  model:R`<p>\(\sum_{j\ge0}Ar^j=\frac{A}{1-r}\) when \(|r|\lt1\), and it diverges when \(|r|\ge1\). Here \(\left(\frac p3\right)^n\) is geometric with ratio \(r=\frac p3\): the index is in the exponent. In the \(p\)-series \(\sum\frac1{n^p}\) the exponent is fixed instead.</p><p>So it converges iff \(\left|\frac p3\right|\lt1\). For the sum use first term over \(1-r\), where the first included term is \(r\), since the sum starts at \(n=1\). Negative ratios are fine.</p>`},
 app:{source:FR+' · Section 15 example',
  prompt:R`For which values of \(p\) does \(\displaystyle\sum_{n=1}^\infty\left(\frac p3\right)^n\) converge? Answer as an interval or an inequality in \(p\). Then find the sum when \(p=-1\).`,
  parts:[{k:'I',label:'converges for',kind:'custom',check:interval({lo:-3,hi:3,loIn:false,hiIn:false}),sol:'-3<p<3',placeholder:'like -1 < p < 1'},
   {k:'s',label:R`sum at \(p=-1\):`,kind:'number',ans:-0.25,sol:'-1/4'}],
  solution:R`<p>The series is geometric with \(r=\frac p3\), so by the Geometric Series Test it converges iff \(\left|\frac p3\right|\lt1\), that is \(-3\lt p\lt3\).</p><p>At \(p=-1\), \(r=-\frac13\), and the first term (at \(n=1\)) is \(-\frac13\): the sum is \(\dfrac{-1/3}{1-(-1/3)}=-\dfrac14\). The negative ratio is allowed, and the convergence is absolute.</p>`}},

{id:'sr-seq-limits',topic:'series',title:'Limits of sequences: logs, dominant powers, factorials, subsequences',
 concept:{q:R`Name the tool for each limit form: an \(n\)th root like \(n^{1/n}\), a quotient of polynomials, a quotient of factorials, and a sign that keeps flipping. Why must you not use a series test here?`,
  rubric:['An n-th root: take logarithms; b_n = ln(n)/n tends to 0, so a_n = e^(b_n) tends to e^0 = 1 by continuity of the exponential','Quotients: divide by the dominant power; factorials: cancel, as (n+3)! = (n+3)(n+2)(n+1)!','A persistent sign flip like (-1)^n: two subsequences with different limits prove divergence; series tests answer a different question, the convergence of a sum, not the limit of the terms'],
  model:R`<p>For a positive sequence with an \(n\)th root, take logs: \(\ln n^{1/n}=\frac{\ln n}{n}\to0\), so \(n^{1/n}\to e^0=1\), since \(e^x\) is continuous. Divide a polynomial quotient by its dominant power. Cancel factorials down to a short product. For \((-1)^n\), the even and odd subsequences tend to \(1\) and \(-1\), so the sequence diverges.</p><p>These are statements about the terms themselves. A series test decides whether a sum converges, which is a different question.</p>`},
 app:{source:FR+' · Section 14 examples',
  prompt:R`Find each limit, or type DNE if it does not exist.<br>(a) \(\displaystyle\lim_{n\to\infty}n^{1/n}\)<br>(b) \(\displaystyle\lim_{n\to\infty}\frac{2n^2+n}{n^2+1}\)<br>(c) \(\displaystyle\lim_{n\to\infty}\frac{(n+1)!}{(n+3)!}\)<br>(d) \(\displaystyle\lim_{n\to\infty}(-1)^n\)`,
  parts:[{k:'a',label:'(a)',kind:'custom',check:lim(1),sol:'1'},{k:'b',label:'(b)',kind:'custom',check:lim(2),sol:'2'},
   {k:'c',label:'(c)',kind:'custom',check:lim(0),sol:'0'},{k:'d',label:'(d)',kind:'custom',check:lim('DNE',{strict:true}),sol:'DNE'}],
  solution:R`<p>(a) \(b_n=\ln a_n=\frac{\ln n}{n}\to0\), so \(a_n=e^{b_n}\to1\).</p><p>(b) Divide by \(n^2\): \(\dfrac{2+1/n}{1+1/n^2}\to2\).</p><p>(c) \(\dfrac{(n+1)!}{(n+3)!}=\dfrac{1}{(n+3)(n+2)}\to0\).</p><p>(d) \(a_{2j}=1\to1\) and \(a_{2j-1}=-1\to-1\): two subsequences with different limits, so the limit <b>does not exist</b>.</p>`}},

/* ================================================================ Taylor polynomials and the remainder */
{id:'tay-sqrt8',topic:'taylor',title:'Over or under: the sign of the Lagrange remainder',
 concept:{q:R`State Lagrange's Remainder Formula. How does it tell you whether \(T_n(b)\) overestimates or underestimates \(f(b)\)?`,
  rubric:['R_n(x) = f^(n+1)(c)/(n+1)! times (x-a)^(n+1) for some c between a and x, assuming f^(n+1) is continuous there','R_n(b) = f(b) - T_n(b): a positive remainder means T_n(b) underestimates, a negative one means it overestimates','c is unknown, so find the sign of f^(n+1) on the whole interval between a and b, times the sign of (b-a)^(n+1), which is negative for an odd power when b < a'],
  model:R`<p>If \(f^{(n+1)}\) is continuous between \(a\) and \(x\), then \(R_n(x)=\dfrac{f^{(n+1)}(c)}{(n+1)!}(x-a)^{n+1}\) for some \(c\) between them. Since \(R_n(b)=f(b)-T_n(b)\), a negative remainder means \(T_n(b)\) overestimates, and a positive one means it underestimates.</p><p>You do not know \(c\), so you need the sign of \(f^{(n+1)}\) on the whole interval, times the sign of \((b-a)^{n+1}\). An odd power is negative when \(b\lt a\).</p>`},
 app:{source:PF+' · Question 3',
  prompt:R`(a) Use a degree 2 Taylor polynomial centered at \(a=9\) to give an approximation of \(\sqrt8\). You do not need to fully simplify your answer.<br>(b) Use Lagrange's remainder formula to determine if your answer to part (a) is an overestimate or an underestimate of \(\sqrt8\).`,
  parts:[{k:'T',label:R`(a) \(T_2(8)=\)`,kind:'number',ans:611/216,sol:'3-1/6-1/216'},{k:'v',label:'(b) It is',kind:'choice',options:['an overestimate','an underestimate'],ans:0}],
  solution:R`<p>(a) \(f(x)=\sqrt x\): \(f(9)=3\); \(f'(x)=\frac{1}{2\sqrt x}\), so \(f'(9)=\frac16\); \(f''(x)=-\frac{1}{4x^{3/2}}\), so \(f''(9)=-\frac{1}{108}\). Then \(T_2(8)=3+\frac16(8-9)-\frac{1}{216}(8-9)^2=3-\frac16-\frac{1}{216}=\frac{611}{216}\approx2.8287\).</p><p>(b) \(R_2(8)=\dfrac{f'''(c)}{3!}(8-9)^3\) for some \(c\) in \((8,9)\). \(f'''(x)=\frac{3}{8x^{5/2}}>0\) and \((8-9)^3=-1\lt0\), so \(R_2(8)\lt0\): \(\sqrt8-T_2(8)\lt0\), and \(T_2(8)\) is an <b>overestimate</b>. (Indeed \(\sqrt8\approx2.8284\).)</p>`}},

{id:'tay-coeff-g2',topic:'taylor',title:'Reading a derivative off a Taylor polynomial',
 concept:{q:R`The coefficient of \(x^k\) in a Maclaurin polynomial is not \(f^{(k)}(0)\). What is it, and how do you recover the derivative?`,
  rubric:['The coefficient of (x-a)^k in T_n is f^(k)(a)/k!','So f^(k)(a) = k! times that coefficient','For the coefficient 12 of x^2: g\'\'(0) = 2! times 12 = 24'],
  model:R`<p>The coefficient of \((x-a)^k\) is \(\frac{f^{(k)}(a)}{k!}\), so \(f^{(k)}(a)=k!\times(\text{coefficient})\). Reading the coefficient alone forgets the factorial.</p>`},
 app:{source:PF+' · Question 11',
  prompt:R`If the degree 4 Maclaurin polynomial of \(g(x)\) is \(3+2x+12x^2+5x^3-2x^4\), find \(g''(0)\).`,
  parts:[{k:'g',label:R`\(g''(0)=\)`,kind:'choice',options:['0','3','12','2','5','24'],ans:5}],
  solution:R`<p>The coefficient of \(x^2\) is \(\frac{g''(0)}{2!}=12\), so \(g''(0)=2\cdot12=24\).</p>`}},

{id:'tay-ln-quiz',topic:'taylor',title:'T3 of ln x at 1: graph and remainder',
 concept:{q:R`How do you build \(T_3\) of \(\ln x\) centered at \(1\), and how does Lagrange's Remainder Formula decide the sign of the error at \(x=e\)?`,
  rubric:['Compute f, f\', f\'\', f\'\'\' at a = 1 (0, 1, -1, 2) and divide the k-th one by k!: T_3 = (x-1) - (x-1)^2/2 + (x-1)^3/3','R_3(x) = f\'\'\'\'(c)/4! (x-1)^4 with f\'\'\'\'(x) = -6/x^4, so R_3(x) = -(x-1)^4/(4c^4) for some c between 1 and x','At x = e the fourth power is positive and the fourth derivative is negative, so R_3(e) < 0 and T_3(e) overestimates ln e = 1'],
  model:R`<p>\(f=\ln x\), \(f'=\frac1x\), \(f''=-\frac1{x^2}\), \(f'''=\frac2{x^3}\): at \(1\) these are \(0,1,-1,2\), so \(T_3(x)=(x-1)-\frac{(x-1)^2}{2}+\frac{(x-1)^3}{3}\), a cubic.</p><p>\(f''''(x)=-\frac6{x^4}\lt0\) for every \(x>0\), and \((e-1)^4>0\), so \(R_3(e)=\frac{f''''(c)}{4!}(e-1)^4\lt0\): \(T_3(e)>\ln e\), an overestimate.</p>`},
 app:{source:QZ(12)+' · Problem 1 (from WebAssign)',
  fig:{cls:'short',opts:{xmin:0,xmax:30,ymin:0,ymax:20,grid:false,axes:false,labels:false},draw(p,solved){
    const panels=[{f:x=>Math.log(x),xr:[-1,11],yr:[-7,3],ticks:[5,10]},{f:x=>(x-1)-(x-1)**2/2+(x-1)**3/3,xr:[-6,6],yr:[-6,6],ticks:[-5,5]}];
    panels.forEach((P,i)=>{
      const ox=2+15*i,oy=1.2,w=12,h=16.5;const X=x=>ox+(x-P.xr[0])/(P.xr[1]-P.xr[0])*w,Y=y=>oy+(y-P.yr[0])/(P.yr[1]-P.yr[0])*h;
      seg(p,[X(P.xr[0]),Y(0)],[X(P.xr[1]),Y(0)]);seg(p,[X(0),Y(P.yr[0])],[X(0),Y(P.yr[1])]);
      P.ticks.forEach(k=>{seg(p,[X(k),Y(0)-0.2],[X(k),Y(0)+0.2]);p.text([X(k),Y(0)],String(k).replace('-','−'),{align:'center',dy:13,font:SMALL});});
      [-5,5].forEach(k=>{if(k<P.yr[0]||k>P.yr[1])return;seg(p,[X(0)-0.2,Y(k)],[X(0)+0.2,Y(k)]);p.text([X(0),Y(k)],String(k).replace('-','−'),{align:'right',dx:-4,dy:4,font:SMALL});});
      p.param(t=>{const y=P.f(t);return (Number.isFinite(y)&&y>=P.yr[0]&&y<=P.yr[1])?[X(t),Y(y)]:[NaN,NaN];},P.xr[0],P.xr[1],{n:800,width:2,color:solved&&i===1?C.c:C.e});
      p.text([ox-1.5,oy+h+0.4],'AB'[i],{font:BOLD,color:C.ink});});}},
  prompt:R`Consider the function \(f(x)=\ln(x)\).<br>(a) Find the Taylor polynomial \(T_3(x)\) for \(f\) centered at the number \(a=1\).<br>(b) Which one of the graphs, A or B, is a graph of \(T_3(x)\)?<br>(c) Use Lagrange's Remainder Formula to write an expression for the Taylor remainder \(R_3(x)\) of \(f\) centered at \(a=1\). Use \(c\) for the unknown point between \(1\) and \(x\).<br>(d) Use Lagrange's Remainder Formula to determine if \(T_3(e)\) is an overestimate or underestimate of \(\ln(e)\).`,
  parts:[{k:'T',label:R`(a) \(T_3(x)=\)`,kind:'expr',ans:'(x-1)-(x-1)^2/2+(x-1)^3/3',vars:['x'],sol:'(x-1)-(x-1)^2/2+(x-1)^3/3',xwide:true},
   {k:'g',label:'(b)',kind:'choice',options:['A','B'],ans:1},
   {k:'R',label:R`(c) \(R_3(x)=\)`,kind:'custom',check:v=>checkExpr(v,e=>-Math.pow(e.x-1,4)/(4*Math.pow(e.c,4)),['x','c'],{domain:{x:[0.5,3],c:[1,2.7]}}),sol:'-(x-1)^4/(4c^4)',xwide:true},
   {k:'d',label:'(d)',kind:'choice',options:['Overestimate','Underestimate','Cannot determine'],ans:0}],
  solution:R`<p>(a) \(T_3(x)=(x-1)-\dfrac{(x-1)^2}{2}+\dfrac{(x-1)^3}{3}\).</p><p>(b) <b>B</b>. \(T_3\) is a cubic, defined for every \(x\) and always increasing (its derivative \(1-(x-1)+(x-1)^2\) is never \(0\)). A is \(\ln x\) itself, with its vertical asymptote at \(0\).</p><p>(c) \(f''''(x)=-\frac{6}{x^4}\), so \(R_3(x)=\dfrac{-6/c^4}{4!}(x-1)^4=-\dfrac{(x-1)^4}{4c^4}\) for some \(c\) between \(1\) and \(x\).</p><p>(d) \(R_3(e)=-\frac{(e-1)^4}{4c^4}\lt0\), so \(\ln e-T_3(e)\lt0\): an <b>overestimate</b>.</p>`}},

{id:'tay-exp-ineq',topic:'taylor',title:'Taylor inequality for e to the x near 1',
 concept:{q:R`State Taylor's Inequality. When you bound \(f^{(n+1)}\) by \(M\), over which set of points must the bound hold?`,
  rubric:['If |f^(n+1)(t)| <= M for every t between a and x, then |R_n(x)| <= M/(n+1)! |x - a|^(n+1)','M must bound the derivative on the whole interval between the center and the point, not only at the center, because the unknown c can be anywhere there','For e^x at a = 1 and x = 0.9: the fourth derivative is e^t <= e on [0.9, 1], so M = e, n + 1 = 4, and |x - a| = 0.1'],
  model:R`<p>If \(|f^{(n+1)}(t)|\le M\) for every \(t\) between \(a\) and \(x\), then \(|R_n(x)|\le\dfrac{M}{(n+1)!}|x-a|^{n+1}\). The bound must hold on the whole interval between the center and the point, because the unknown \(c\) could be anywhere there. \(M\) need not be the smallest bound.</p>`},
 app:{source:QZ(13)+' · Problem 1',
  prompt:R`Consider the function \(f(x)=e^x\).<br>(a) Find the Taylor polynomial \(T_3(x)\) for \(f\) centered at \(a=1\).<br>(b) Using Taylor's inequality, which of the following is an upper bound on the error in approximating \(e^{0.9}\) using \(T_3(0.9)\)?`,
  parts:[{k:'T',label:R`(a) \(T_3(x)=\)`,kind:'expr',ans:'e(1+(x-1)+(x-1)^2/2+(x-1)^3/6)',vars:['x'],sol:'e+e(x-1)+e(x-1)^2/2+e(x-1)^3/6',xwide:true},
   {k:'b',label:'(b)',kind:'choice',options:[R`\(\frac{1}{3!}|0.1|^3\)`,R`\(\frac{1}{3!}|0.9|^3\)`,R`\(\frac{e}{4!}|0.1|^4\)`,R`\(\frac{1}{4!}|0.1|^4\)`,R`\(\frac{1}{4!}|0.9|^4\)`,R`\(\frac{e}{3!}|0.9|^3\)`],ans:2}],
  solution:R`<p>(a) Every derivative of \(e^x\) is \(e^x\), which is \(e\) at \(1\): \(T_3(x)=e+e(x-1)+\dfrac{e}{2}(x-1)^2+\dfrac{e}{6}(x-1)^3\).</p><p>(b) \(n=3\), so you need \(f^{(4)}(t)=e^t\) on \([0.9,1]\), where \(e^t\le e\): take \(M=e\). Then \(|R_3(0.9)|\le\dfrac{e}{4!}|0.9-1|^4=\dfrac{e}{4!}|0.1|^4\). The options with \(|0.9|\) measure from \(0\), the wrong center, and \(\frac{1}{4!}\) uses \(M=1\), which fails because \(e^t>1\) on \([0.9,1]\).</p>`}},

{id:'tay-e01-degree',topic:'taylor',title:'The lowest degree that guarantees an accuracy',
 concept:{q:R`To find the lowest-degree Maclaurin polynomial that approximates \(e^{0.1}\) within \(0.00001\): what does Lagrange's Remainder Theorem say about \(R_n(x)\), and why does \(M=3\) work in Taylor's Inequality?`,
  rubric:['Lagrange: R_n(x) = f^(n+1)(c)/(n+1)! x^(n+1) for some c between 0 and x','Every derivative of e^x is e^t, and on [0, 0.1] e^t <= e^0.1 < e < 3, so M = 3 is a valid bound (not the smallest, which is fine)','Taylor\'s Inequality gives |R_n(0.1)| <= 3 (0.1)^(n+1)/(n+1)!; increase n until this is at most 0.00001, which first happens at n = 4'],
  model:R`<p>Lagrange: \(R_n(x)=\frac{f^{(n+1)}(c)}{(n+1)!}x^{n+1}\) with \(c\) between \(0\) and \(x\). For \(e^x\) every derivative is \(e^t\), and on \([0,0.1]\) that is at most \(e^{0.1}\lt e\lt3\), so \(M=3\) is valid, though not the smallest.</p><p>Taylor's Inequality then gives \(|R_n(0.1)|\le\frac{3(0.1)^{n+1}}{(n+1)!}\). Try \(n=1,2,3,\dots\) until the bound is at most the tolerance. The bound proves that degree is enough.</p>`},
 app:{source:HW(12)+' · Problem 1',
  prompt:R`Use Taylor's inequality to determine the lowest-degree Maclaurin polynomial for \(e^x\) that should be used to approximate \(e^{0.1}\) to within \(0.00001\). (Parts (a) and (b), what Lagrange's Remainder Theorem says and why \(M=3\) works, are the concept step.)<br>(c) Use the previous parts and Taylor's inequality to give an upper bound on \(|R_n(0.1)|\), as a formula in \(n\).<br>(d) Find the smallest value of \(n\) such that your upper bound is at most \(0.00001\).<br>(e) Compute that partial sum, \(T_n(0.1)\), as an exact fraction or to at least 7 decimal places. How does it compare to \(e^{0.1}\)?`,
  parts:[{k:'B',label:R`(c) \(|R_n(0.1)|\le\)`,kind:'custom',check:seqExpr(e=>3*Math.pow(0.1,e.n+1)/fact(e.n+1)),sol:'3(0.1)^(n+1)/(n+1)!',xwide:true},
   {k:'n',label:R`(d) \(n=\)`,kind:'number',ans:4,sol:'4'},
   {k:'T',label:R`(e) \(T_n(0.1)=\)`,kind:'number',ans:265241/240000,tol:5e-7,sol:'265241/240000'}],
  solution:R`<p>(c) \(|R_n(0.1)|\le\dfrac{3}{(n+1)!}(0.1)^{n+1}\).</p><p>(d) \(n=2\): \(\frac{3(0.001)}{6}=0.0005\). \(n=3\): \(\frac{3(0.0001)}{24}=0.0000125\), still too big. \(n=4\): \(\frac{3(0.00001)}{120}=0.00000025\le0.00001\). So \(n=4\).</p><p>(e) \(T_4(0.1)=1+0.1+\frac{0.01}{2}+\frac{0.001}{6}+\frac{0.0001}{24}=\frac{265241}{240000}\approx1.10517083\). A calculator gives \(e^{0.1}\approx1.10517092\): the difference is about \(8.5\times10^{-8}\), well inside the tolerance and inside the bound \(2.5\times10^{-7}\).</p>`}},

{id:'tay-x-neg-half',topic:'taylor',title:'T2 of x to the -1/2: error bound and which graph is on top',
 concept:{q:R`Using Taylor's Inequality on \([3.5,4]\) for \(f(x)=x^{-1/2}\): where is \(|f'''|\) largest? And how do you decide whether \(T_2\) lies above or below \(f\) at \(x=3.5\)?`,
  rubric:['f\'\'\'(x) = -15/(8 x^(7/2)), whose absolute value decreases as x grows, so on [3.5, 4] it is largest at 3.5: M = 15/(8 (3.5)^(7/2))','Taylor\'s Inequality: |R_2(3.5)| <= M/3! |3.5 - 4|^3','Lagrange: R_2(3.5) = f\'\'\'(c)/3! (3.5 - 4)^3 with f\'\'\' < 0 and a negative cube, so R_2 > 0, f > T_2, and the graph of T_2 is below'],
  model:R`<p>\(f'''(x)=-\frac{15}{8}x^{-7/2}\). Its size shrinks as \(x\) grows, so on \([3.5,4]\) the largest \(|f'''|\) is at \(3.5\): \(M=\frac{15}{8}(3.5)^{-7/2}\). Then \(|R_2(3.5)|\le\frac{M}{3!}(0.5)^3\).</p><p>For above or below, use the sign of \(R_2(3.5)=\frac{f'''(c)}{3!}(3.5-4)^3\): negative times negative is positive, so \(f(3.5)>T_2(3.5)\), and the graph of \(T_2\) is below.</p>`},
 app:{source:HW(12)+' · Problem 2',
  prompt:R`Consider the function \(f(x)=x^{-1/2}\).<br>(a) Compute \(T_2(x)\) centered at \(a=4\).<br>(b) Use Taylor's Inequality to give a bound on the error in approximating \((3.5)^{-1/2}\) with \(T_2(3.5)\). Use the smallest valid \(M\) on \([3.5,4]\); an exact expression or 3 significant figures is fine.<br>(c) Will the graph of \(T_2(x)\) be below or above the graph of \(f(x)\) at the point \(x=3.5\)?`,
  parts:[{k:'T',label:R`(a) \(T_2(x)=\)`,kind:'expr',ans:'1/2-(x-4)/16+3(x-4)^2/256',vars:['x'],sol:'1/2-(x-4)/16+3(x-4)^2/256',xwide:true},
   {k:'B',label:R`(b) error \(\le\)`,kind:'number',ans:5/(128*Math.pow(3.5,3.5)),sol:'5/(128*3.5^(7/2))',xwide:true},
   {k:'c',label:R`(c) \(T_2\) is`,kind:'choice',options:['below f at x = 3.5','above f at x = 3.5'],ans:0}],
  solution:R`<p>(a) \(f(4)=\frac12\); \(f'(x)=-\frac12x^{-3/2}\), so \(f'(4)=-\frac1{16}\); \(f''(x)=\frac34x^{-5/2}\), so \(f''(4)=\frac{3}{128}\). Then \(T_2(x)=\frac12-\frac{x-4}{16}+\frac{3}{256}(x-4)^2\).</p><p>(b) \(|f'''(x)|=\frac{15}{8}x^{-7/2}\) is decreasing, so on \([3.5,4]\), \(M=\frac{15}{8}(3.5)^{-7/2}\). Then \(|R_2(3.5)|\le\dfrac{M}{3!}(0.5)^3=\dfrac{5}{128\,(3.5)^{7/2}}\approx4.87\times10^{-4}\).</p><p>(c) \(R_2(3.5)=\frac{f'''(c)}{3!}(3.5-4)^3\) with \(f'''(c)\lt0\) and \((-0.5)^3\lt0\), so \(R_2(3.5)>0\): \(f(3.5)>T_2(3.5)\). The graph of \(T_2\) is <b>below</b>. (Numerically \(T_2(3.5)\approx0.53418\) and \((3.5)^{-1/2}\approx0.53452\).)</p>`}},

{id:'tay-sin-pi4',topic:'taylor',title:'sin x centered at pi/4',
 concept:{q:R`How do the derivatives of \(\sin x\) at \(\frac\pi4\) organize its Taylor series, and how do you prove the series equals \(\sin x\) for every \(x\)?`,
  rubric:['The derivatives cycle sin, cos, -sin, -cos; at pi/4 both sin and cos equal sqrt(2)/2, so the coefficients are sqrt(2)/2 over k! with signs +, +, -, -','So the series splits into two alternating series, one in the even powers and one in the odd powers of (x - pi/4)','Every derivative is bounded by M = 1, so Taylor\'s Inequality gives |R_n(x)| <= |x - pi/4|^(n+1)/(n+1)!, which tends to 0 for each fixed x; the series equals sin x for all real x'],
  model:R`<p>The derivatives cycle \(\sin,\cos,-\sin,-\cos\), and at \(\frac\pi4\) both \(\sin\) and \(\cos\) equal \(\frac{\sqrt2}{2}\). So the coefficients are \(\frac{\sqrt2}{2}\cdot\frac{1}{k!}\) with signs \(+,+,-,-,\dots\): the even powers form one alternating series and the odd powers another.</p><p>Every derivative satisfies \(|f^{(k)}|\le1\), so \(|R_n(x)|\le\frac{|x-\pi/4|^{n+1}}{(n+1)!}\to0\) for each fixed \(x\). The series equals \(\sin x\) everywhere.</p>`},
 app:{source:HW(12)+' · Problem 3',
  prompt:R`Consider the function \(f(x)=\sin(x)\).<br>(a) Write down a formula for the Taylor series of \(f\) centered at \(x=\frac\pi4\). (Hint: it might be easiest to write it as the sum of two alternating series.) To check your formula, enter its degree 3 Taylor polynomial \(T_3(x)\).<br>(b) For what values of \(x\) does the Taylor series of \(f\) centered at \(x=\frac\pi4\) converge to \(\sin(x)\)? (An interval, like [-1, 1).)`,
  parts:[{k:'T',label:R`(a) \(T_3(x)=\)`,kind:'expr',ans:'sqrt(2)/2(1+(x-pi/4)-(x-pi/4)^2/2-(x-pi/4)^3/6)',vars:['x'],sol:'sqrt(2)/2(1+(x-pi/4)-(x-pi/4)^2/2-(x-pi/4)^3/6)',xwide:true},
   {k:'I',label:'(b)',kind:'custom',check:interval({lo:-Infinity,hi:Infinity,loIn:false,hiIn:false}),sol:'(-inf, inf)'}],
  solution:R`<p>(a) \(\sin x=\dfrac{\sqrt2}{2}\left[\displaystyle\sum_{n=0}^\infty\frac{(-1)^n\left(x-\frac\pi4\right)^{2n}}{(2n)!}+\sum_{n=0}^\infty\frac{(-1)^n\left(x-\frac\pi4\right)^{2n+1}}{(2n+1)!}\right]\), so \(T_3(x)=\dfrac{\sqrt2}{2}\left[1+\left(x-\tfrac\pi4\right)-\dfrac{\left(x-\frac\pi4\right)^2}{2}-\dfrac{\left(x-\frac\pi4\right)^3}{6}\right]\).</p><p>(b) <b>All real \(x\)</b>. Fix \(x\). Every derivative of \(\sin\) has size at most \(1\), so \(|R_n(x)|\le\dfrac{|x-\pi/4|^{n+1}}{(n+1)!}\to0\) as \(n\to\infty\). Hence the series converges to \(\sin x\) at every \(x\).</p>`}},

{id:'tay-high-derivs',topic:'taylor',title:'High derivatives from a Maclaurin series',
 concept:{q:R`Given a function's Maclaurin series, how do you read off \(f^{(k)}(0)\)? Why are all the odd derivatives at \(0\) zero for \(\sum(-1)^n\frac{x^{2n}}{2n}\)?`,
  rubric:['By the Uniqueness Theorem the given series is the Taylor series, so the coefficient of x^k equals f^(k)(0)/k!','So f^(k)(0) = k! times the coefficient of x^k, and a power that does not appear has coefficient 0','Only even powers x^(2n) appear, so every odd derivative at 0 is 0; for k = 2026, n = 1013 and the coefficient is (-1)^1013/2026'],
  model:R`<p>The coefficient of \(x^k\) in the Maclaurin series is \(\frac{f^{(k)}(0)}{k!}\) (Uniqueness Theorem), so \(f^{(k)}(0)=k!\cdot c_k\). Here only even powers \(x^{2n}\) appear, so every odd derivative at \(0\) is \(0\). For an even \(k=2n\), \(c_k=\frac{(-1)^n}{2n}\).</p>`},
 app:{source:HW(12)+' · Problem 4',
  prompt:R`The Maclaurin series of a smooth function \(f(x)\) is given by \(M(x)=\displaystyle\sum_{n=1}^\infty(-1)^n\frac{x^{2n}}{2n}\).<br>(a) Find the degree three Taylor polynomial \(T_3(x)\) of \(f\) centered at \(x=0\).<br>(b) What is the value of \(f^{(5)}(0)\)?<br>(c) What is the value of \(f^{(2026)}(0)\)? (Exact: factorials are fine, like 7!.)`,
  parts:[{k:'T',label:R`(a) \(T_3(x)=\)`,kind:'expr',ans:'-x^2/2',vars:['x'],sol:'-x^2/2'},
   {k:'f5',label:R`(b) \(f^{(5)}(0)=\)`,kind:'number',ans:0,sol:'0'},
   {k:'f',label:R`(c) \(f^{(2026)}(0)=\)`,kind:'custom',check:exactly([-bigFact(2025),1n]),sol:'-2025!'}],
  solution:R`<p>(a) The only power of degree at most \(3\) is the \(n=1\) term, \(-\frac{x^2}{2}\). So \(T_3(x)=-\dfrac{x^2}{2}\); the \(x^0\), \(x^1\), and \(x^3\) coefficients are \(0\).</p><p>(b) No odd powers appear, so the coefficient of \(x^5\) is \(0\) and \(f^{(5)}(0)=5!\cdot0=0\).</p><p>(c) \(x^{2026}\) is the \(n=1013\) term, with coefficient \(\frac{(-1)^{1013}}{2026}=-\frac{1}{2026}\). So \(f^{(2026)}(0)=2026!\cdot\left(-\frac{1}{2026}\right)=-2025!\). (In fact \(f(x)=-\frac12\ln(1+x^2)\).)</p>`}},

{id:'tay-cubic-at-1',topic:'taylor',title:'The Taylor series of a polynomial',
 concept:{q:R`What does the Taylor series of a polynomial look like, and why does it equal the polynomial for every \(x\)?`,
  rubric:['All derivatives past the degree are 0, so the Taylor series of x^3 at any center stops after (x-a)^3: it is a finite sum','For n >= 3 the remainder R_n is identically 0, since the (n+1)st derivative in Lagrange\'s formula is 0','So the series equals the polynomial for every real x; it is the same polynomial rewritten in powers of (x - a)'],
  model:R`<p>For \(x^3\) the fourth and later derivatives are \(0\), so the Taylor series at \(1\) stops at \((x-1)^3\). For \(n\ge3\), Lagrange's formula gives \(R_n(x)=0\) exactly, so the series equals \(x^3\) for every \(x\). It is just \(x^3\) rewritten in powers of \(x-1\).</p>`},
 app:{source:HW(13)+' · Problem 1',
  prompt:R`Consider the function \(f(x)=x^3\).<br>(a) Find the Taylor series of \(f\) centered at \(x=1\), \(\sum c_n(x-1)^n\). Give \(c_0,c_1,c_2,c_3\) (every later coefficient is \(0\)).<br>(b) For what values of \(x\) does the Taylor series of \(f\) centered at \(x=1\) converge to \(x^3\)? (An interval.)`,
  parts:[{k:'c0',label:R`(a) \(c_0=\)`,kind:'number',ans:1,sol:'1'},{k:'c1',label:R`\(c_1=\)`,kind:'number',ans:3,sol:'3'},
   {k:'c2',label:R`\(c_2=\)`,kind:'number',ans:3,sol:'3'},{k:'c3',label:R`\(c_3=\)`,kind:'number',ans:1,sol:'1'},
   {k:'I',label:'(b)',kind:'custom',check:interval({lo:-Infinity,hi:Infinity,loIn:false,hiIn:false}),sol:'(-inf, inf)'}],
  solution:R`<p>(a) \(f(1)=1\), \(f'(1)=3\), \(f''(1)=6\), \(f'''(1)=6\), and \(f^{(k)}=0\) for \(k\ge4\). Dividing by \(k!\): \(x^3=1+3(x-1)+3(x-1)^2+(x-1)^3\).</p><p>(b) <b>All real \(x\)</b>: the remainder \(R_n\) is \(0\) for \(n\ge3\). Expanding \((1+(x-1))^3\) by the binomial theorem gives the same sum.</p>`}},

/* ================================================================ power series */
{id:'pow-odd-powers',topic:'power',title:'Radius and interval with odd powers of x - 2',
 concept:{q:R`How do you find the radius and the interval of convergence of \(\sum\frac{(x-2)^{2n+1}}{3n+1}\)? What changes because the power is \(2n+1\) rather than \(n\), and what does the formula sheet not give you?`,
  rubric:['Ratio Test on the absolute values, keeping the full power: the ratio tends to |x-2|^2','Absolute convergence when |x-2|^2 < 1, that is |x-2| < 1, so R = 1','The Ratio Test says nothing at the endpoints; substitute x = 1 and x = 3 into the original series and test each one (the formula sheet gives radii, not intervals): both give plus or minus the sum of 1/(3n+1), which diverges, so I = (1, 3)'],
  model:R`<p>Ratio Test: \(\left|\frac{a_{n+1}}{a_n}\right|=\frac{3n+1}{3n+4}|x-2|^2\to|x-2|^2\). Keep the whole power: it is \(|x-2|^2\), not \(|x-2|\). Absolute convergence for \(|x-2|^2\lt1\), that is \(|x-2|\lt1\), so \(R=1\).</p><p>The Ratio Test says nothing at the endpoints, so substitute \(x=1\) and \(x=3\) into the series and test each one with its own theorem. The exam formula sheet gives radii, never endpoints.</p>`},
 app:{source:PF+' · Question 1',
  prompt:R`Consider the power series \(\displaystyle\sum_{n=1}^\infty\frac{(x-2)^{2n+1}}{3n+1}\).<br>(a) Find the radius of convergence, \(R\), of the power series.<br>(b) Find the interval of convergence, \(I\), of the power series.`,
  parts:[{k:'R',label:R`(a) \(R=\)`,kind:'number',ans:1,sol:'1'},
   {k:'I',label:R`(b) \(I=\)`,kind:'choice',options:[R`\((-1,1)\)`,R`\((1,3)\)`,R`\(x=2\)`,R`\([-1,1)\)`,R`\([1,3)\)`,R`\(\left(-\tfrac13,\tfrac13\right)\)`,R`\((-\infty,\infty)\)`,R`\([1,3]\)`,R`\((-2,2)\)`],ans:1}],
  solution:R`<p>(a) \(\left|\dfrac{a_{n+1}}{a_n}\right|=\dfrac{|x-2|^{2n+3}}{3n+4}\cdot\dfrac{3n+1}{|x-2|^{2n+1}}=\dfrac{3n+1}{3n+4}|x-2|^2\to|x-2|^2\). By the Ratio Test the series converges absolutely for \(|x-2|\lt1\) and diverges for \(|x-2|>1\). So \(R=1\).</p><p>(b) At \(x=3\): \(\sum\frac{1}{3n+1}\), and \(\frac{1}{3n+1}\sim\frac13\cdot\frac1n\), so it diverges by the Asymptotic Comparison Test with the harmonic series. At \(x=1\): \((-1)^{2n+1}=-1\), so the series is \(-\sum\frac{1}{3n+1}\), which also diverges (it is not alternating). So \(I=(1,3)\).</p>`}},

{id:'pow-sin-x2',topic:'power',title:'Integrating a series term by term, then the AST remainder',
 concept:{q:R`How do you get the Maclaurin series of \(\int\sin(x^2)\,dx\)? And how do you decide how many terms of \(\int_0^1\sin(x^2)\,dx\) guarantee an error of at most \(\frac{1}{1000}\)?`,
  rubric:['Substitute x^2 into the sine series, then integrate term by term (valid inside the radius of convergence, here infinite), keeping the + C','On [0, 1] the result is an alternating numerical series whose terms 1/((4n+3)(2n+1)!) are positive, decreasing, and tend to 0, so the AST conditions hold','By the Alternating Series Remainder Theorem the error is at most the first omitted term: stop as soon as the next term is <= 1/1000'],
  model:R`<p>\(\sin u=\sum\frac{(-1)^nu^{2n+1}}{(2n+1)!}\) with \(u=x^2\) gives \(\sin(x^2)=\sum\frac{(-1)^nx^{4n+2}}{(2n+1)!}\) for all \(x\). Term-by-term integration, valid inside the radius (here \(\infty\)), gives \(C+\sum\frac{(-1)^nx^{4n+3}}{(4n+3)(2n+1)!}\).</p><p>On \([0,1]\) this becomes \(\frac13-\frac1{42}+\frac1{1320}-\cdots\), alternating with decreasing terms. The Alternating Series Remainder Theorem bounds the error by the first omitted term, so stop as soon as the next term is at most \(\frac{1}{1000}\).</p>`},
 app:{source:PF+' · Question 9',
  prompt:R`(a) Find the Maclaurin series of \(\displaystyle\int\sin(x^2)\,dx\). Writing it as \(C+\displaystyle\sum_{n=0}^\infty t_n\), enter the general term \(t_n\) (in \(n\) and \(x\)).<br>(b) What is the first partial sum \(S_n\) that approximates \(\displaystyle\int_0^1\sin(x^2)\,dx\) with error less than or equal to \(\frac{1}{1000}\)?`,
  parts:[{k:'t',label:R`(a) \(t_n=\)`,kind:'custom',check:v=>checkExprInt(v,e=>Math.pow(-1,e.n)*Math.pow(e.x,4*e.n+3)/((4*e.n+3)*fact(2*e.n+1)),['n','x'],{domain:{n:[0,8],x:[0.8,1.6]}}),sol:'(-1)^n x^(4n+3)/((4n+3)(2n+1)!)',xwide:true},
   {k:'S',label:'(b)',kind:'choice',options:[R`\(1-\frac16+\frac1{120}-\frac1{5040}\)`,R`\(\frac12-\frac1{24}+\frac1{720}\)`,R`\(1-\frac16+\frac1{120}\)`,R`\(\frac13-\frac1{42}+\frac1{1320}\)`,R`\(\frac12-\frac1{24}+\frac1{720}-\frac1{40320}\)`,R`\(\frac13-\frac1{42}\)`],ans:5}],
  solution:R`<p>(a) \(\displaystyle\int\sin(x^2)\,dx=C+\sum_{n=0}^\infty\frac{(-1)^nx^{4n+3}}{(4n+3)(2n+1)!}=C+\frac{x^3}{3}-\frac{x^7}{42}+\frac{x^{11}}{1320}-\cdots\), for all \(x\).</p><p>(b) \(\displaystyle\int_0^1\sin(x^2)\,dx=\frac13-\frac1{42}+\frac1{1320}-\frac1{75600}+\cdots\) The terms are positive in size, decreasing, and tend to \(0\), so by the Alternating Series Remainder Theorem a partial sum is off by at most the first omitted term. Stopping after \(\frac13\) leaves \(\frac1{42}\), too big. Stopping after \(\frac13-\frac1{42}\) leaves \(\frac{1}{1320}\le\frac{1}{1000}\). So the first partial sum that works is \(\dfrac13-\dfrac1{42}\). Adding \(\frac1{1320}\) is also accurate enough, but it is not the first.</p>`}},

{id:'pow-product-arctan-exp',topic:'power',title:'The degree 3 polynomial of a product',
 concept:{q:R`How do you find the degree \(3\) Maclaurin polynomial of a product like \(\arctan(x)e^x\) without differentiating three times?`,
  rubric:['Write each factor\'s series up to degree 3: arctan x = x - x^3/3 + ..., e^x = 1 + x + x^2/2 + x^3/6 + ...','Multiply and keep only the products of total degree at most 3','A degree 3 polynomial has terms up to x^3 only; a longer polynomial is not the degree 3 Maclaurin polynomial'],
  model:R`<p>Multiply the known series and keep only products of total degree at most \(3\): \(\arctan x=x-\frac{x^3}{3}+\cdots\) and \(e^x=1+x+\frac{x^2}{2}+\frac{x^3}{6}+\cdots\). The products for each power are \(x\cdot1\); \(x\cdot x\); and \(x\cdot\frac{x^2}{2}\) with \(-\frac{x^3}{3}\cdot1\).</p><p>A degree \(3\) polynomial stops at \(x^3\): an answer with \(x^4\) or higher terms is not \(T_3\).</p>`},
 app:{source:PF+' · Question 12',
  prompt:R`Which of the following is the degree 3 Maclaurin polynomial of \(f(x)=\arctan(x)e^x\)?`,
  parts:[{k:'T',label:R`\(T_3(x)=\)`,kind:'choice',options:[R`\(x+x^2+\dfrac{x^3}{6}\)`,R`\(x+x^2+\dfrac{2x^3}{3}+\dfrac{2x^4}{3}-\dfrac{x^5}{3}-\dfrac{x^6}{3}\)`,R`\(x+x^2+\dfrac{2x^3}{3}\)`,R`\(x+x^2+\dfrac{x^3}{6}-\dfrac{x^4}{6}-\dfrac{x^5}{6}-\dfrac{x^6}{18}\)`],ans:0}],
  solution:R`<p>\(\left(x-\frac{x^3}{3}\right)\left(1+x+\frac{x^2}{2}+\frac{x^3}{6}\right)\) up to degree \(3\): \(x+x^2+\left(\frac12-\frac13\right)x^3=x+x^2+\dfrac{x^3}{6}\). The longer options carry degree \(4\) to \(6\) terms, so they are not degree \(3\) polynomials.</p>`}},

{id:'pow-e2x',topic:'power',title:'Substituting into the e to the x series, then a numerical sum',
 concept:{q:R`How do you get the series of \(e^{2x}\) from the series of \(e^x\)? And how do you recognize a numerical series like \(2+\frac{4}{2!}+\frac{8}{3!}+\cdots\) as a known series at a specific \(x\)?`,
  rubric:['Substitute 2x for x in e^x = sum x^n/n!: the whole 2x is raised to the n, giving sum (2x)^n/n! = sum 2^n x^n/n!, valid for all x','Match the numerical series term by term with a known series at an allowed input: 2^n/n! is the e^x term at x = 2','Adjust for missing terms: this series starts at n = 1, so its sum is e^2 minus the n = 0 term, 1'],
  model:R`<p>Substitute \(2x\) for \(x\): \(e^{2x}=\sum\frac{(2x)^n}{n!}\), with the whole \(2x\) raised to the \(n\). For a numerical series, match the summand to a known series at a specific input: \(\frac{2^n}{n!}\) is the \(e^x\) term at \(x=2\). Then account for missing terms: if the \(n=0\) term \(1\) is absent, subtract it.</p>`},
 app:{source:QZ(13)+' · Problem 2 (from WebAssign)',
  prompt:R`(a) The Maclaurin series for \(e^x\) is \(\displaystyle\sum_{n=0}^\infty\frac{x^n}{n!}\). Which one of the following is the Maclaurin series of \(e^{2x}\)?<br>(b) Find the sum of the series \(2+\dfrac{4}{2!}+\dfrac{8}{3!}+\dfrac{16}{4!}+\cdots\)`,
  parts:[{k:'s',label:'(a)',kind:'choice',options:[R`\(\displaystyle\sum_{n=0}^\infty\frac{x^{2n}}{n!}\)`,R`\(\displaystyle\sum_{n=0}^\infty\frac{(2x)^n}{(2n)!}\)`,R`\(\displaystyle\sum_{n=0}^\infty\frac{x^n}{n!}\)`,R`\(\displaystyle\sum_{n=0}^\infty\frac{x^{2n}}{(2n)!}\)`,R`\(\displaystyle\sum_{n=0}^\infty\frac{(2x)^n}{n!}\)`,R`\(\displaystyle\sum_{n=0}^\infty\frac{x^n}{2^n\cdot n!}\)`],ans:4},
   {k:'v',label:'(b) sum =',kind:'number',ans:Math.exp(2)-1,sol:'e^2-1'}],
  solution:R`<p>(a) \(e^{2x}=\displaystyle\sum_{n=0}^\infty\frac{(2x)^n}{n!}\).</p><p>(b) The terms are \(\frac{2^n}{n!}\) for \(n=1,2,3,\dots\) (the first is \(\frac{2}{1!}=2\)). The full series \(\sum_{n=0}^\infty\frac{2^n}{n!}=e^2\) also has the \(n=0\) term, which is \(1\). So the sum is \(e^2-1\).</p>`}},

{id:'pow-diff-geometric',topic:'power',title:'Differentiating a geometric series',
 concept:{q:R`How do you get the Maclaurin series of \(\frac{1}{(4+x)^2}\) from a geometric series, and what happens to the radius when you differentiate term by term?`,
  rubric:['Write 1/(4+x) = (1/4) times 1/(1 - (-x/4)) = sum (-1)^n x^n / 4^(n+1), valid for |x| < 4','The derivative of 1/(4+x) is -1/(4+x)^2, so differentiate the series term by term and multiply by -1','Term-by-term differentiation keeps the radius, R = 4; only the endpoint behavior can change'],
  model:R`<p>Factor out \(4\) to reach the geometric form: \(\frac{1}{4+x}=\frac14\cdot\frac{1}{1-(-x/4)}=\sum_{n\ge0}\frac{(-1)^nx^n}{4^{n+1}}\), for \(\left|\frac x4\right|\lt1\). Since \(\frac{d}{dx}\frac{1}{4+x}=-\frac{1}{(4+x)^2}\), differentiate term by term and change the sign.</p><p>Term-by-term differentiation and integration keep the radius, here \(R=4\). Only the endpoint behavior can change.</p>`},
 app:{source:QZ(15)+' · Problem 1 (from WebAssign)',
  prompt:R`(a) Use term by term differentiation to find the Maclaurin series of \(f(x)=\dfrac{1}{(4+x)^2}\). Writing it as \(\displaystyle\sum_{n=0}^\infty c_nx^n\), give \(c_n\).<br>(b) Determine its radius of convergence.`,
  parts:[{k:'c',label:R`(a) \(c_n=\)`,kind:'custom',check:seqExpr(e=>Math.pow(-1,e.n)*(e.n+1)/Math.pow(4,e.n+2),0),sol:'(-1)^n (n+1)/4^(n+2)',xwide:true},
   {k:'R',label:'(b)',kind:'choice',options:[R`\(R=1/4\)`,R`\(R=\infty\)`,R`\(R=1/16\)`,R`\(R=0\)`,R`\(R=4\)`,R`\(R=16\)`],ans:4}],
  solution:R`<p>(a) \(\dfrac{1}{4+x}=\displaystyle\sum_{n=0}^\infty\frac{(-1)^nx^n}{4^{n+1}}\) for \(|x|\lt4\). Differentiating, \(-\dfrac{1}{(4+x)^2}=\displaystyle\sum_{n=1}^\infty\frac{(-1)^nnx^{n-1}}{4^{n+1}}\). Change the sign and shift the index down by one: \(\dfrac{1}{(4+x)^2}=\displaystyle\sum_{n=0}^\infty\frac{(-1)^n(n+1)x^n}{4^{n+2}}=\frac1{16}-\frac{2x}{64}+\frac{3x^2}{256}-\cdots\)</p><p>(b) Differentiation keeps the radius of the geometric series: \(R=4\).</p>`}},

{id:'pow-exp-ln-product',topic:'power',title:'A product polynomial, then integrate it',
 concept:{q:R`To approximate \(\int_0^1e^x\ln(1+x)\,dx\) with a degree \(3\) Maclaurin polynomial, what do you approximate first, and why is integrating the polynomial legitimate?`,
  rubric:['Find the degree 3 polynomial of the integrand e^x ln(1+x) by multiplying the two series and keeping products of total degree <= 3','Then integrate that polynomial over [0, 1] in the usual way','A polynomial can be integrated anywhere; the result approximates the integral because the polynomial approximates the integrand on [0, 1] (how accurately needs a separate bound)'],
  model:R`<p>Approximate the integrand first: multiply \(e^x=1+x+\frac{x^2}2+\cdots\) by \(\ln(1+x)=x-\frac{x^2}{2}+\frac{x^3}{3}-\cdots\), keeping total degree at most \(3\). Then integrate that polynomial over \([0,1]\). Integrating a polynomial is always allowed, and the result approximates the integral because \(T_3\) approximates the integrand on \([0,1]\).</p>`},
 app:{source:QZ(15)+' · Problem 2',
  prompt:R`Recall that \(e^x=\displaystyle\sum_{n=0}^\infty\frac{x^n}{n!}\) for all \(x\) and \(\ln(1+x)=\displaystyle\sum_{n=0}^\infty(-1)^n\frac{x^{n+1}}{n+1}\) for \(-1\lt x\le1\).<br>(a) Find the degree 3 Maclaurin polynomial of \(e^x\cdot\ln(1+x)\).<br>(b) Use this polynomial to provide an approximation for \(\displaystyle\int_0^1e^x\cdot\ln(1+x)\,dx\).`,
  parts:[{k:'T',label:R`(a) \(T_3(x)=\)`,kind:'expr',ans:'x+x^2/2+x^3/3',vars:['x'],sol:'x+x^2/2+x^3/3'},
   {k:'v',label:'(b)',kind:'choice',options:[R`\(\frac34\)`,R`\(\frac{11}{6}\)`,R`\(\frac43\)`,R`\(\frac78\)`,R`\(\frac{13}{12}\)`,R`\(\frac{17}{8}\)`],ans:0}],
  solution:R`<p>(a) Degree \(1\): \(1\cdot x\). Degree \(2\): \(1\cdot\left(-\frac{x^2}{2}\right)+x\cdot x=\frac{x^2}{2}\). Degree \(3\): \(1\cdot\frac{x^3}{3}+x\cdot\left(-\frac{x^2}{2}\right)+\frac{x^2}{2}\cdot x=\frac{x^3}{3}\). So \(T_3(x)=x+\dfrac{x^2}{2}+\dfrac{x^3}{3}\).</p><p>(b) \(\displaystyle\int_0^1\left(x+\frac{x^2}{2}+\frac{x^3}{3}\right)dx=\frac12+\frac16+\frac1{12}=\frac34\).</p>`}},

{id:'pow-coeff-105',topic:'power',title:'One coefficient of a product, and the 105th derivative',
 concept:{q:R`How do you find the coefficient of one high power, like \(x^{105}\), in \((1+x^8)\sin(x)\) without writing out the series? How does it give \(f^{(105)}(0)\)?`,
  rubric:['Distribute: the coefficient of x^105 in (1 + x^8) sin x is the coefficient of x^105 in sin x plus the coefficient of x^97 in sin x','In sin x = sum (-1)^n x^(2n+1)/(2n+1)!, x^105 is n = 52 (sign +) and x^97 is n = 48 (sign +)','By the Uniqueness Theorem the coefficient is f^(105)(0)/105!, so f^(105)(0) = 105! times the coefficient'],
  model:R`<p>Distribute: \(x^{105}\) comes from \(1\cdot x^{105}\) and from \(x^8\cdot x^{97}\). In \(\sin x=\sum\frac{(-1)^nx^{2n+1}}{(2n+1)!}\), \(2n+1=105\) gives \(n=52\) and \(2n+1=97\) gives \(n=48\), both with sign \(+\). So the coefficient is \(\frac{1}{105!}+\frac{1}{97!}\).</p><p>That coefficient equals \(\frac{f^{(105)}(0)}{105!}\) (Uniqueness Theorem), so multiply by \(105!\).</p>`},
 app:{source:HW(13)+' · Problem 2',
  prompt:R`Find the coefficient of \(x^{105}\) in the Maclaurin series of \(f(x)=(1+x^8)\sin(x)\). Then use it to determine \(f^{(105)}(0)\). (Exact values: factorials are fine.)`,
  parts:[{k:'c',label:'coefficient =',kind:'custom',check:exactly([bigFact(105)/bigFact(97)+1n,bigFact(105)]),sol:'1/105!+1/97!',xwide:true},
   {k:'d',label:R`\(f^{(105)}(0)=\)`,kind:'custom',check:exactly([1n+bigFact(105)/bigFact(97),1n]),sol:'1+105!/97!',xwide:true}],
  solution:R`<p>\(x^{105}\) arises from \(1\cdot\frac{x^{105}}{105!}\) (\(n=52\), sign \((-1)^{52}=+\)) and from \(x^8\cdot\frac{x^{97}}{97!}\) (\(n=48\), sign \(+\)). The coefficient is \(\dfrac{1}{105!}+\dfrac{1}{97!}\).</p><p>Then \(f^{(105)}(0)=105!\left(\dfrac{1}{105!}+\dfrac{1}{97!}\right)=1+\dfrac{105!}{97!}=1+98\cdot99\cdots105\approx1.12\times10^{16}\).</p>`}},

{id:'pow-intervals-derivs',topic:'power',title:'Intervals of F, F prime, and F double prime',
 concept:{q:R`Term-by-term differentiation keeps the radius of convergence. Why do you still have to recheck the endpoints after differentiating?`,
  rubric:['The radius is the same for F, F\' and F\'\' (here R = 1, by the Ratio Test)','Differentiating multiplies the n-th coefficient by n, which can turn a convergent endpoint series into a divergent one','So each endpoint is tested again on each series: F has [-1, 1], F\' has [-1, 1), F\'\' has (-1, 1)'],
  model:R`<p>Differentiation keeps \(R\), but it multiplies the \(n\)th coefficient by \(n\), making the endpoint series larger: \(\sum\frac{1}{n^2}\) converges, while \(\sum\frac1n\) does not. So test each endpoint again for each series.</p>`},
 app:{source:HW(13)+' · Problem 3',
  prompt:R`Let \(F(x)=\displaystyle\sum_{n=1}^\infty\frac{x^n}{n^2}\). Find the interval of convergence of (a) \(F(x)\), (b) \(F'(x)\), (c) \(F''(x)\). Write intervals like [-1, 1).`,
  parts:[{k:'a',label:'(a)',kind:'custom',check:interval({lo:-1,hi:1,loIn:true,hiIn:true}),sol:'[-1,1]'},
   {k:'b',label:'(b)',kind:'custom',check:interval({lo:-1,hi:1,loIn:true,hiIn:false}),sol:'[-1,1)'},
   {k:'c',label:'(c)',kind:'custom',check:interval({lo:-1,hi:1,loIn:false,hiIn:false}),sol:'(-1,1)'}],
  solution:R`<p>Ratio Test: \(\frac{n^2}{(n+1)^2}|x|\to|x|\), so \(R=1\) for all three.</p><p>(a) At \(x=\pm1\): \(\sum\frac{(\pm1)^n}{n^2}\) converges absolutely (\(p=2\)). \(I=[-1,1]\).</p><p>(b) \(F'(x)=\sum_{n\ge1}\frac{x^{n-1}}{n}\). At \(x=1\): the harmonic series, divergent. At \(x=-1\): \(\sum\frac{(-1)^{n-1}}{n}\) converges by the AST. \(I=[-1,1)\).</p><p>(c) \(F''(x)=\sum_{n\ge2}\frac{(n-1)x^{n-2}}{n}\). At \(x=\pm1\) the terms have size \(\frac{n-1}{n}\to1\ne0\), so both diverge by the Divergence Test. \(I=(-1,1)\).</p>`}},

{id:'pow-pf-series',topic:'power',title:'Partial fractions, then two geometric series',
 concept:{q:R`How do partial fractions turn \(\frac{4x}{1+2x-3x^2}\) into a power series, and what decides where the result is valid?`,
  rubric:['Factor 1 + 2x - 3x^2 = (1 - x)(1 + 3x) and decompose into A/(1-x) + B/(1+3x)','Each piece is a geometric series: 1/(1-x) = sum x^n for |x| < 1, and 1/(1+3x) = sum (-3x)^n for |x| < 1/3','The combined series is valid where both are, |x| < 1/3, and the coefficients combine: c_n = A + B(-3)^n'],
  model:R`<p>Factor \(1+2x-3x^2=(1-x)(1+3x)\) and decompose into \(\frac{A}{1-x}+\frac{B}{1+3x}\). Each piece is geometric: \(\frac1{1-x}=\sum x^n\) for \(|x|\lt1\), and \(\frac1{1+3x}=\sum(-3x)^n\) for \(|x|\lt\frac13\). The sum is valid where both are, \(|x|\lt\frac13\), and the coefficients add.</p>`},
 app:{source:HW(13)+' · Problem 4',
  prompt:R`The goal is a power series representation of \(\dfrac{4x}{1+2x-3x^2}\).<br>(a) Decompose \(\dfrac{4x}{1+2x-3x^2}\) into partial fractions, in the form \(\dfrac{A}{1-x}+\dfrac{B}{1+3x}\).<br>(b) Find a power series representation \(\displaystyle\sum_{n=0}^\infty c_nx^n\) using your decomposition, and say where it is valid.`,
  parts:[{k:'A',label:R`(a) \(A=\)`,kind:'number',ans:1,sol:'1'},{k:'B',label:R`\(B=\)`,kind:'number',ans:-1,sol:'-1'},
   {k:'c',label:R`(b) \(c_n=\)`,kind:'custom',check:seqExpr(e=>1-Math.pow(-3,e.n),0),sol:'1-(-3)^n'},
   {k:'R',label:R`valid for \(|x|\lt\)`,kind:'number',ans:1/3,sol:'1/3'}],
  solution:R`<p>(a) \(4x=A(1+3x)+B(1-x)\). At \(x=1\): \(4=4A\), so \(A=1\). At \(x=-\frac13\): \(-\frac43=\frac43B\), so \(B=-1\). So \(\dfrac{4x}{1+2x-3x^2}=\dfrac{1}{1-x}-\dfrac{1}{1+3x}\).</p><p>(b) \(\displaystyle\sum_{n=0}^\infty x^n-\sum_{n=0}^\infty(-3)^nx^n=\sum_{n=0}^\infty\big(1-(-3)^n\big)x^n=4x-8x^2+28x^3-\cdots\), valid for \(|x|\lt\frac13\), where both geometric series converge.</p>`}},

{id:'pow-sum-nxn',topic:'power',title:'Summing n over 3 to the n with a differentiated geometric series',
 concept:{q:R`How do you find the exact sum of \(\sum\frac{n}{3^n}\) from the geometric series, and why must \(x=\frac13\) be inside the interval of convergence?`,
  rubric:['Differentiate 1/(1-x) = sum x^n term by term: 1/(1-x)^2 = sum n x^(n-1), valid for |x| < 1','Multiply by x: sum n x^n = x/(1-x)^2','Substitute x = 1/3, which is allowed because 1/3 is inside (-1, 1), where the series equals the function: the sum is (1/3)/(2/3)^2 = 3/4'],
  model:R`<p>Differentiate \(\frac1{1-x}=\sum_{n\ge0}x^n\) term by term: \(\frac1{(1-x)^2}=\sum_{n\ge1}nx^{n-1}\) for \(|x|\lt1\). Multiply by \(x\): \(\sum nx^n=\frac{x}{(1-x)^2}\). Then substitute \(x=\frac13\). That is allowed only because \(\frac13\) is inside \((-1,1)\), where the series equals the function.</p>`},
 app:{source:HW(13)+' · Problem 5',
  prompt:R`We know that \(\dfrac{1}{1-x}=\displaystyle\sum_{n=0}^\infty x^n\) for \(-1\lt x\lt1\). (The sheet prints this sum from \(n=1\), a typo: the geometric series for \(\frac1{1-x}\) starts at \(n=0\).)<br>(a) Find the sum of the series \(\displaystyle\sum_{n=1}^\infty nx^{n-1}\) for \(-1\lt x\lt1\).<br>(b) Use part (a) to find the sum of the series \(\displaystyle\sum_{n=1}^\infty nx^n\) for \(-1\lt x\lt1\).<br>(c) Use part (b) to compute the exact value of the series \(\displaystyle\sum_{n=1}^\infty\frac{n}{3^n}\).`,
  parts:[{k:'a',label:'(a)',kind:'expr',ans:'1/(1-x)^2',vars:['x'],domain:{x:[-0.9,0.9]},sol:'1/(1-x)^2'},
   {k:'b',label:'(b)',kind:'expr',ans:'x/(1-x)^2',vars:['x'],domain:{x:[-0.9,0.9]},sol:'x/(1-x)^2'},
   {k:'c',label:'(c)',kind:'number',ans:0.75,sol:'3/4'}],
  solution:R`<p>(a) Differentiate term by term, which is allowed inside the radius: \(\displaystyle\sum_{n=1}^\infty nx^{n-1}=\frac{d}{dx}\frac{1}{1-x}=\frac{1}{(1-x)^2}\).</p><p>(b) Multiply by \(x\): \(\displaystyle\sum_{n=1}^\infty nx^n=\frac{x}{(1-x)^2}\).</p><p>(c) At \(x=\frac13\): \(\displaystyle\sum_{n=1}^\infty\frac{n}{3^n}=\frac{1/3}{(2/3)^2}=\frac34\).</p>`}},

{id:'pow-lnln-integral',topic:'power',title:'An exact integral from a series',
 concept:{q:R`How can a power series compute \(\int_0^1\ln(x)\ln(1-x)\,dx\) exactly? Name each step and what justifies it.`,
  rubric:['Expand ln(1-x) = -sum x^n/n (valid for -1 <= x < 1) and integrate term by term against ln x','Each term needs integration by parts: the integral from 0 to 1 of x^n ln x dx is -1/(n+1)^2, using that x^(n+1) ln x tends to 0 as x tends to 0+','So the integral is sum 1/(n(n+1)^2); partial fractions 1/n - 1/(n+1) - 1/(n+1)^2 split it into a telescoping series (sum 1) minus (pi^2/6 - 1), giving 2 - pi^2/6'],
  model:R`<p>Write \(\ln(1-x)=-\sum_{n\ge1}\frac{x^n}{n}\) and integrate term by term against \(\ln x\). Each term needs integration by parts: \(\int_0^1x^n\ln x\,dx=-\frac{1}{(n+1)^2}\), because \(x^{n+1}\ln x\to0\) as \(x\to0^+\). That gives \(\sum\frac{1}{n(n+1)^2}\).</p><p>Partial fractions: \(\frac{1}{n(n+1)^2}=\frac1n-\frac1{n+1}-\frac{1}{(n+1)^2}\). The first two telescope to \(1\), and \(\sum_{n\ge1}\frac{1}{(n+1)^2}=\frac{\pi^2}{6}-1\).</p>`},
 app:{source:HW(15)+' · Problem 1',
  prompt:R`The goal is the exact value of \(\displaystyle\int_0^1\ln(x)\ln(1-x)\,dx\).<br>(a) Use the Maclaurin series of \(\ln(1-x)\) to rewrite the integral as a power series and integrate term by term (hint: integration by parts). The key step: give \(\displaystyle\int_0^1x^n\ln(x)\,dx\) for \(n\ge1\).<br>(b) Use part (a) to write \(\displaystyle\int_0^1\ln(x)\ln(1-x)\,dx=\sum_{n=1}^\infty b_n\) as a series, and give \(b_n\).<br>(c) Use part (b) and the fact that \(\displaystyle\sum_{k=1}^\infty\frac{1}{k^2}=\frac{\pi^2}{6}\) to find the exact value. (Hint: partial fractions, and observe a lot of cancellation.)`,
  parts:[{k:'a',label:R`(a) \(\displaystyle\int_0^1x^n\ln x\,dx=\)`,kind:'custom',check:seqExpr(e=>-1/((e.n+1)*(e.n+1))),sol:'-1/(n+1)^2'},
   {k:'b',label:R`(b) \(b_n=\)`,kind:'custom',check:seqExpr(e=>1/(e.n*(e.n+1)*(e.n+1))),sol:'1/(n(n+1)^2)'},
   {k:'v',label:'(c) value =',kind:'number',ans:2-PI*PI/6,sol:'2-pi^2/6'}],
  solution:R`<p>(a) By parts with \(u=\ln x\), \(dv=x^n\,dx\): \(\int x^n\ln x\,dx=\frac{x^{n+1}\ln x}{n+1}-\frac{x^{n+1}}{(n+1)^2}+C\). On \([0,1]\) the first part vanishes at both ends (\(x^{n+1}\ln x\to0\) as \(x\to0^+\)), so \(\int_0^1x^n\ln x\,dx=-\dfrac{1}{(n+1)^2}\).</p><p>(b) \(\ln(1-x)=-\sum_{n\ge1}\frac{x^n}{n}\), so \(\displaystyle\int_0^1\ln x\ln(1-x)\,dx=-\sum_{n=1}^\infty\frac1n\left(-\frac{1}{(n+1)^2}\right)=\sum_{n=1}^\infty\frac{1}{n(n+1)^2}\).</p><p>(c) \(\dfrac{1}{n(n+1)^2}=\dfrac1n-\dfrac1{n+1}-\dfrac{1}{(n+1)^2}\). The first two telescope to \(1\), and \(\sum_{n=1}^\infty\frac{1}{(n+1)^2}=\frac{\pi^2}{6}-1\). So the integral is \(1-\left(\frac{\pi^2}{6}-1\right)=2-\dfrac{\pi^2}{6}\approx0.355\).</p>`}},

/* ================================================================ ODEs solved with power series */
{id:'ode-recursion',topic:'odes',title:'A recursion from a second order ODE',
 concept:{q:R`Walk through the power series method for \(y''-xy'+y=0\): how do you line up the powers of \(x\), and how do the initial conditions start the recursion?`,
  rubric:['Write y = sum c_n x^n and reindex y\'\' as sum (n+2)(n+1) c_(n+2) x^n, so every sum has x^n','x y\' = sum n c_n x^n already has x^n; collect the coefficient of x^n and set it to 0: (n+2)(n+1) c_(n+2) - n c_n + c_n = 0','c_0 = y(0) and c_1 = y\'(0); the recursion skips one index, so the even and odd coefficients are separate chains, and here c_1 = 0 makes every odd one 0'],
  model:R`<p>Put \(y=\sum c_nx^n\). Reindex \(y''=\sum_{n\ge0}(n+2)(n+1)c_{n+2}x^n\), and note \(xy'=\sum nc_nx^n\) already has \(x^n\). Collecting \(x^n\): \((n+2)(n+1)c_{n+2}-(n-1)c_n=0\).</p><p>Start from \(c_0=y(0)\) and \(c_1=y'(0)\). The recursion jumps by two, so the evens come from \(c_0\) and the odds from \(c_1\). Count nonzero terms separately from the degree.</p>`},
 app:{source:PF+' · Question 8',
  prompt:R`Consider the differential equation \(y''-xy'+y=0\) with \(y(0)=2\), \(y'(0)=0\).<br>(a) Suppose that \(y(x)=\displaystyle\sum_{n=0}^\infty c_nx^n\). Use the differential equation to find a recursive relation for the coefficients, in the form \(c_{n+2}=k(n)\,c_n\). Give \(k(n)\).<br>(b) Find the first 3 nonzero terms in the Maclaurin polynomial for the solution to the given differential equation.`,
  parts:[{k:'k',label:R`(a) \(k(n)=\)`,kind:'custom',check:seqExpr(e=>(e.n-1)/((e.n+2)*(e.n+1)),0),sol:'(n-1)/((n+2)(n+1))',xwide:true},
   {k:'T',label:'(b)',kind:'expr',ans:'2-x^2-x^4/12',vars:['x'],sol:'2-x^2-x^4/12'}],
  solution:R`<p>(a) \(\displaystyle\sum_{n=0}^\infty\Big[(n+2)(n+1)c_{n+2}-nc_n+c_n\Big]x^n=0\), so \(c_{n+2}=\dfrac{(n-1)\,c_n}{(n+2)(n+1)}\).</p><p>(b) \(c_0=2\), \(c_1=0\). Evens: \(c_2=\frac{(-1)(2)}{2\cdot1}=-1\), \(c_4=\frac{(1)(-1)}{4\cdot3}=-\frac1{12}\). Odds: \(c_3=\frac{0\cdot c_1}{3\cdot2}=0\), and every odd coefficient is \(0\). So \(y\approx2-x^2-\dfrac{x^4}{12}\).</p>`}},

{id:'ode-logistic',topic:'odes',title:'A logistic model and its T3',
 concept:{q:R`For the logistic equation \(\frac{dP}{dt}=2P\left(1-\frac{P}{3500}\right)\), how do you read off where \(P\) increases? And how do you get \(T_3\) of \(P(t)\) without solving the equation?`,
  rubric:['P increases where dP/dt > 0: for 0 < P < 3500 both factors are positive; for P > 3500 the second factor is negative, so P decreases; P = 0 and P = 3500 (the carrying capacity) are constant solutions','The ODE gives P\'(0) directly from P(0); differentiate the ODE with the chain rule to get P\'\' and P\'\'\' in terms of P and P\'','T_3(t) = P(0) + P\'(0) t + P\'\'(0)/2 t^2 + P\'\'\'(0)/6 t^3'],
  model:R`<p>\(P\) increases where \(\frac{dP}{dt}>0\). Both factors are positive for \(0\lt P\lt3500\). For \(P>3500\) the factor \(1-\frac{P}{3500}\) is negative, so \(P\) decreases. \(P=0\) and \(P=3500\), the carrying capacity, are constant solutions.</p><p>For \(T_3\): the ODE gives \(P'(0)\) from \(P(0)\). Differentiate the ODE with the chain rule to get \(P''=P'\left(2-\frac{P}{875}\right)\), then again for \(P'''\). Evaluate at \(t=0\) and divide by \(k!\).</p>`},
 app:{source:HW(15)+' · Problem 2',
  prompt:R`A population \(P\ge0\) is modeled by the differential equation \(\dfrac{dP}{dt}=2P\left(1-\dfrac{P}{3500}\right)\).<br>(a) For what values of \(P\) is the population increasing?<br>(b) For what values of \(P\) is the population decreasing?<br>(c) If the initial population is \(100\) people, use the differential equation to find \(T_3(t)\) (centered at \(0\)) of the function \(P(t)\). Exact fractions.`,
  parts:[{k:'inc',label:'(a)',kind:'custom',check:interval({lo:0,hi:3500,loIn:false,hiIn:false}),sol:'0<P<3500',placeholder:'like 0 < P < 10'},
   {k:'dec',label:'(b)',kind:'custom',check:interval({lo:3500,hi:Infinity,loIn:false,hiIn:false}),sol:'P>3500',placeholder:'like P > 10'},
   {k:'T',label:R`(c) \(T_3(t)=\)`,kind:'expr',ans:'100+1360t/7+8976t^2/49+555424t^3/5145',vars:['t'],domain:{t:[-1,1]},sol:'100+1360t/7+8976t^2/49+555424t^3/5145',xwide:true}],
  solution:R`<p>(a) \(0\lt P\lt3500\): both \(2P\) and \(1-\frac{P}{3500}\) are positive.</p><p>(b) \(P>3500\): there \(1-\frac{P}{3500}\lt0\). (\(P=0\) and \(P=3500\) stay constant.)</p><p>(c) Write \(P'=2P-\frac{P^2}{1750}\). Then \(P''=2P'-\frac{PP'}{875}=P'\left(2-\frac{P}{875}\right)\) and \(P'''=P''\left(2-\frac{P}{875}\right)-\frac{(P')^2}{875}\). At \(t=0\): \(P=100\), \(P'=200-\frac{40}{7}=\frac{1360}{7}\), and \(2-\frac{100}{875}=\frac{66}{35}\), so \(P''=\frac{1360}{7}\cdot\frac{66}{35}=\frac{17952}{49}\) and \(P'''=\frac{17952}{49}\cdot\frac{66}{35}-\frac{(1360/7)^2}{875}=\frac{1110848}{1715}\).<br>So \(T_3(t)=100+\dfrac{1360}{7}t+\dfrac{8976}{49}t^2+\dfrac{555424}{5145}t^3\approx100+194.3t+183.2t^2+108.0t^3\).</p>`}},

{id:'ode-bessel0',topic:'odes',title:'The Bessel function of order 0',
 concept:{q:R`In \(x^2y''+xy'+x^2y=0\), the term \(x^2y\) shifts powers up by two. How do you collect the coefficient of \(x^m\), and what recursion results?`,
  rubric:['x^2 y\'\' = sum m(m-1) c_m x^m and x y\' = sum m c_m x^m keep the power x^m; x^2 y = sum c_(m-2) x^m after reindexing','Collecting x^m: m(m-1) c_m + m c_m + c_(m-2) = m^2 c_m + c_(m-2) = 0, so c_m = -c_(m-2)/m^2 for m >= 2','c_0 = y(0) = 1 and c_1 = y\'(0) = 0, so the odd coefficients vanish, c_2 = -1/4 and c_4 = 1/64'],
  model:R`<p>Here \(x^2y''=\sum m(m-1)c_mx^m\) and \(xy'=\sum mc_mx^m\) keep the power \(x^m\), while \(x^2y=\sum c_{m-2}x^m\) after reindexing. Collecting \(x^m\): \(m^2c_m+c_{m-2}=0\), so \(c_m=-\frac{c_{m-2}}{m^2}\) for \(m\ge2\). With \(c_0=1\) and \(c_1=0\), only even powers survive.</p>`},
 app:{source:HW(15)+' · Problem 3',
  prompt:R`The Bessel function of order \(n\) is a solution of \(x^2y''+xy'+(x^2-n^2)y=0\) with \(y(0)=1\), \(y'(0)=0\). Consider the Bessel function of order \(0\), the solution of \(x^2y''+xy'+x^2y=0\) with \(y(0)=1\), \(y'(0)=0\). Writing \(y=\sum c_mx^m\), give the recursion \(c_m=k(m)\,c_{m-2}\) for \(m\ge2\). Then use the differential equation to find the degree 4 Maclaurin polynomial of the Bessel function of order 0.`,
  parts:[{k:'k',label:R`\(k(m)=\)`,kind:'custom',check:v=>checkExprInt(v,e=>-1/(e.m*e.m),['m'],{domain:{m:[2,12]}}),sol:'-1/m^2'},
   {k:'T',label:R`\(T_4(x)=\)`,kind:'expr',ans:'1-x^2/4+x^4/64',vars:['x'],sol:'1-x^2/4+x^4/64'}],
  solution:R`<p>With \(y=\sum c_mx^m\): \(\displaystyle\sum m(m-1)c_mx^m+\sum mc_mx^m+\sum c_{m-2}x^m=0\), so \(m^2c_m=-c_{m-2}\) for \(m\ge2\) (and \(1^2c_1=0\)): \(c_m=-\dfrac{c_{m-2}}{m^2}\).</p><p>\(c_0=1\), \(c_1=0\), \(c_2=-\frac14\), \(c_3=0\), \(c_4=-\frac{c_2}{16}=\frac1{64}\). So \(T_4(x)=1-\dfrac{x^2}{4}+\dfrac{x^4}{64}\).</p>`}},

{id:'ode-5xy',topic:'odes',title:'A power series solution of a first order ODE',
 concept:{q:R`In \(y'=5xy\), the right side shifts the power up by one. How does that produce a recursion that skips an index, and how do you recognize the closed form of the solution?`,
  rubric:['y\' = sum (n+1) c_(n+1) x^n and 5xy = sum 5 c_(n-1) x^n after reindexing; matching x^0 gives c_1 = 0','For n >= 1, c_(n+1) = 5 c_(n-1)/(n+1), so the odd coefficients vanish and c_(2n) = 5^n c_0/(2^n n!)','The series is c_0 times sum (5x^2/2)^n/n!, the e^u series with u = 5x^2/2, so y = c_0 e^(5x^2/2)'],
  model:R`<p>\(y'=\sum_{n\ge0}(n+1)c_{n+1}x^n\) and \(5xy=\sum_{n\ge1}5c_{n-1}x^n\). The \(x^0\) coefficient gives \(c_1=0\), and then \(c_{n+1}=\frac{5c_{n-1}}{n+1}\): the odd coefficients vanish. The evens are \(c_{2n}=\frac{5^nc_0}{2^nn!}\), which is the \(e^u\) series with \(u=\frac{5x^2}{2}\).</p>`},
 app:{source:'WebAssign ODEs and Taylor Series · Problem 6',
  prompt:R`Use power series to solve \(y'=5xy\). Use \(c\) for \(c_0\): write \(y(x)=\displaystyle\sum_{n=0}^\infty t_n\) and give the general term \(t_n\), in \(n\), \(x\), and \(c\).`,
  parts:[{k:'t',label:R`\(t_n=\)`,kind:'custom',check:v=>checkExprInt(v,e=>e.c*Math.pow(5,e.n)*Math.pow(e.x,2*e.n)/(Math.pow(2,e.n)*fact(e.n)),['n','x','c'],{domain:{n:[0,10],x:[0.5,1.2],c:[0.5,2]}}),sol:'c 5^n x^(2n)/(2^n n!)',xwide:true}],
  solution:R`<p>\(\displaystyle\sum_{n=0}^\infty(n+1)c_{n+1}x^n=\sum_{n=1}^\infty5c_{n-1}x^n\). At \(x^0\): \(c_1=0\). For \(n\ge1\): \(c_{n+1}=\dfrac{5c_{n-1}}{n+1}\). So every odd coefficient is \(0\), \(c_2=\frac52c\), \(c_4=\frac54c_2=\frac{5^2}{2^2\cdot2!}c\), and in general \(c_{2n}=\dfrac{5^n\,c}{2^nn!}\).</p><p>\(y=\displaystyle\sum_{n=0}^\infty\frac{c\,5^nx^{2n}}{2^nn!}=c\,e^{5x^2/2}\), which separation of variables confirms.</p>`}},

/* ================================================================ complex numbers (arguments in [0, 2pi), any equivalent angle accepted) */
{id:'cx-power-48',topic:'complex',title:'Polar form, then a large power',
 concept:{q:R`How do you write \(1+i\) as \(re^{i\theta}\) with \(\theta\) in \([0,2\pi)\), and why does polar form make \((1+i)^{48}\) easy?`,
  rubric:['r = |z| = sqrt(1^2 + 1^2) = sqrt 2, and the argument comes from the quadrant: 1 + i is in the first quadrant, so theta = pi/4','Powers in polar form: (r e^(i theta))^n = r^n e^(i n theta), raising the modulus and multiplying the angle','(sqrt 2)^48 = 2^24 and 48 pi/4 = 12 pi, a whole number of turns, so the power is the real number 2^24'],
  model:R`<p>\(r=|1+i|=\sqrt2\), and \(1+i\) is in the first quadrant on the line \(y=x\), so \(\theta=\frac\pi4\): \(1+i=\sqrt2\,e^{i\pi/4}\).</p><p>Powers multiply the angle: \((re^{i\theta})^n=r^ne^{in\theta}\). So \((1+i)^{48}=2^{24}e^{12\pi i}\), and \(12\pi\) is a whole number of turns, so the result is the real number \(2^{24}\).</p>`},
 app:{source:PF+' · Question 2',
  prompt:R`Consider the complex number \(z=1+i\).<br>(a) Write \(z=1+i\) in complex exponential polar form \(r\cdot e^{i\theta}\), with \(\theta\) in \([0,2\pi)\).<br>(b) Write \((1+i)^{48}\) in rectangular form \(a+bi\). You may leave your answer in exact form (powers, fractions) without simplification.`,
  parts:[{k:'r',label:R`(a) \(r=\)`,kind:'number',ans:Math.SQRT2,sol:'sqrt(2)'},{k:'th',label:R`\(\theta=\)`,kind:'custom',check:angle(PI/4),sol:'pi/4'},
   {k:'w',label:R`(b) \((1+i)^{48}=\)`,kind:'custom',check:cx(Math.pow(2,24),0),sol:'2^24'}],
  solution:R`<p>(a) \(r=\sqrt{1+1}=\sqrt2\), first quadrant, \(\theta=\arctan1=\frac\pi4\): \(z=\sqrt2\,e^{i\pi/4}\).</p><p>(b) \((1+i)^{48}=(\sqrt2)^{48}e^{i\cdot48\pi/4}=2^{24}e^{12\pi i}=2^{24}(\cos12\pi+i\sin12\pi)=2^{24}+0i\).</p>`}},

{id:'cx-polar-ops',topic:'complex',title:'Products, quotients, and reciprocals in polar form',
 concept:{q:R`In polar form, what happens to the modulus and the argument when you multiply, divide, or take a reciprocal? Why must you check the quadrant to find the argument of \(4\sqrt3-4i\)?`,
  rubric:['Multiplication multiplies the moduli and adds the arguments; division divides the moduli and subtracts the arguments','The reciprocal of r e^(i theta) is (1/r) e^(-i theta)','arctan(b/a) only returns angles in (-pi/2, pi/2); 4 sqrt 3 - 4i is in the fourth quadrant, so its argument in [0, 2pi) is 11pi/6 (the same direction as -pi/6)'],
  model:R`<p>\(z_1z_2=r_1r_2e^{i(\theta_1+\theta_2)}\), \(\frac{z_1}{z_2}=\frac{r_1}{r_2}e^{i(\theta_1-\theta_2)}\), and \(\frac1z=\frac1re^{-i\theta}\). Find each modulus and argument once. The rest is arithmetic on angles, reduced into \([0,2\pi)\) at the end.</p><p>For the argument, locate the quadrant first: \(4\sqrt3-4i\) is in quadrant IV, so \(\theta=\frac{11\pi}{6}\), the same direction as \(-\frac\pi6\).</p>`},
 app:{source:HW(15)+' · Problem 4',
  prompt:R`Let \(z=4\sqrt3-4i\) and \(w=8i\). Find the polar form \(re^{i\theta}\), with \(\theta\) in \([0,2\pi)\), of<br>(a) \(zw\)<br>(b) \(z/w\)<br>(c) \(1/z\)`,
  parts:[{k:'r1',label:R`(a) \(r=\)`,kind:'number',ans:64,sol:'64'},{k:'t1',label:R`\(\theta=\)`,kind:'custom',check:angle(PI/3),sol:'pi/3'},
   {k:'r2',label:R`(b) \(r=\)`,kind:'number',ans:1,sol:'1'},{k:'t2',label:R`\(\theta=\)`,kind:'custom',check:angle(4*PI/3),sol:'4pi/3'},
   {k:'r3',label:R`(c) \(r=\)`,kind:'number',ans:0.125,sol:'1/8'},{k:'t3',label:R`\(\theta=\)`,kind:'custom',check:angle(PI/6),sol:'pi/6'}],
  solution:R`<p>\(|z|=\sqrt{48+16}=8\), quadrant IV, so \(\arg z=\frac{11\pi}{6}\). \(|w|=8\) and \(\arg w=\frac\pi2\).</p><p>(a) \(zw=64\,e^{i(11\pi/6+\pi/2)}=64\,e^{i\,7\pi/3}=64\,e^{i\pi/3}\).</p><p>(b) \(\dfrac zw=1\cdot e^{i(11\pi/6-\pi/2)}=e^{i\,4\pi/3}\).</p><p>(c) \(\dfrac1z=\dfrac18e^{-i\,11\pi/6}=\dfrac18e^{i\pi/6}\).</p>`}},

{id:'cx-cube-roots',topic:'complex',title:'The cube roots of 4 + 4 sqrt 3 i',
 concept:{q:R`State the \(n\)th roots formula. Why do you have to add \(2k\pi\) to the angle before dividing by \(n\)?`,
  rubric:['Write z = r e^(i theta); its n distinct n-th roots are r^(1/n) e^(i(theta + 2k pi)/n) for k = 0, 1, ..., n-1','The angles theta + 2k pi all describe the same z, but after dividing by n they point in different directions; dividing a single argument by n finds only one root','The roots share the modulus r^(1/n) and are spaced 2pi/n apart on a circle'],
  model:R`<p>If \(z=re^{i\theta}\ne0\), its \(n\) distinct \(n\)th roots are \(w_k=r^{1/n}e^{i(\theta+2k\pi)/n}\), \(k=0,\dots,n-1\). The angles \(\theta,\theta+2\pi,\theta+4\pi,\dots\) all describe the same \(z\), but after dividing by \(n\) they point in different directions. Dividing one angle by \(n\) finds only one root.</p><p>The roots share the modulus \(r^{1/n}\) and sit \(\frac{2\pi}{n}\) apart on a circle.</p>`},
 app:{source:HW(15)+' · Problem 5',
  fig:{style:'max-width:320px',opts:{xmin:-2.6,xmax:2.6,ymin:-2.6,ymax:2.6},draw(p,solved){
    p.text([2.15,0],'Re',{dy:-6,font:SMALL});p.text([0,2.3],'Im',{dx:6,font:SMALL});
    if(solved){p.param(t=>[2*Math.cos(t),2*Math.sin(t)],0,TAU,{n:120,width:1.2,color:EDGE,dash:[5,4]});
      [1,7,13].forEach((k,i)=>{const a=k*PI/9;p.point([2*Math.cos(a),2*Math.sin(a)],{color:C.d,label:'w'+i});});}}},
  prompt:R`Let \(z=4+4\sqrt3\,i\).<br>(a) Find the cube roots of \(z\): give their common modulus and their arguments in \([0,2\pi)\).<br>(b) Sketch the roots from part (a) in the complex plane. (The figure plots them once you finish.)`,
  parts:[{k:'m',label:'(a) modulus =',kind:'number',ans:2,sol:'2'},
   {k:'a',label:'arguments =',kind:'custom',check:angles([PI/9,7*PI/9,13*PI/9]),sol:'pi/9, 7pi/9, 13pi/9',placeholder:'comma-separated'}],
  solution:R`<p>(a) \(|z|=\sqrt{16+48}=8\), first quadrant, \(\arg z=\arctan\sqrt3=\frac\pi3\): \(z=8e^{i\pi/3}\). The cube roots are \(2e^{i(\pi/3+2k\pi)/3}\), \(k=0,1,2\): modulus \(2\), arguments \(\frac\pi9,\frac{7\pi}{9},\frac{13\pi}{9}\).</p><p>(b) Three points on the circle of radius \(2\), \(\frac{2\pi}{3}\) apart, the first at \(\frac\pi9\) (\(20^\circ\)). Check: \(\left(2e^{i\pi/9}\right)^3=8e^{i\pi/3}=z\).</p>`}},

{id:'cx-roots-unity',topic:'complex',title:'Roots of unity',
 concept:{q:R`What are the solutions of \(w^n=1\), and how does multiplying two of them work in polar form?`,
  rubric:['1 = e^(i 0), so the n-th roots of unity are w_k = e^(2 pi i k/n) for k = 0, ..., n-1','They have modulus 1 and are equally spaced, 2pi/n apart, on the unit circle, starting at w_0 = 1','Multiplication adds arguments: w_j w_k = e^(2 pi i (j+k)/n), which is the root with index j + k reduced mod n'],
  model:R`<p>Write \(1=1\cdot e^{i0}\) in the roots formula: \(w_k=e^{2\pi ik/n}\), \(k=0,\dots,n-1\). They lie on the unit circle, \(\frac{2\pi}{n}\) apart, starting at \(w_0=1\).</p><p>Multiplying adds arguments, so \(w_jw_k=e^{2\pi i(j+k)/n}\), which is \(w_{j+k}\) with the index reduced mod \(n\): an angle past \(2\pi\) wraps around.</p>`},
 app:{source:FR+' · Section 26 example',
  prompt:R`Solve \(w^5=1\), the \(n=5\) example on the review sheet, with \(w_k=e^{2\pi ik/5}\).<br>(a) Give the common modulus of the roots and their arguments in \([0,2\pi)\).<br>(b) The product \(w_2w_4\) is one of the roots \(w_k\). Which \(k\)?`,
  parts:[{k:'m',label:'(a) modulus =',kind:'number',ans:1,sol:'1'},
   {k:'a',label:'arguments =',kind:'custom',check:angles([0,2*PI/5,4*PI/5,6*PI/5,8*PI/5]),sol:'0, 2pi/5, 4pi/5, 6pi/5, 8pi/5',xwide:true,placeholder:'comma-separated'},
   {k:'k',label:R`(b) \(k=\)`,kind:'number',ans:1,sol:'1'}],
  solution:R`<p>(a) \(w_k=e^{2\pi ik/5}\), \(k=0,1,2,3,4\): modulus \(1\), arguments \(0,\frac{2\pi}{5},\frac{4\pi}{5},\frac{6\pi}{5},\frac{8\pi}{5}\). They form a regular pentagon on the unit circle with a vertex at \(1\).</p><p>(b) \(w_2w_4=e^{2\pi i\cdot6/5}=e^{2\pi i}\,e^{2\pi i/5}=w_1\), so \(k=1\). Multiplication adds arguments, and \(\frac{12\pi}{5}\) wraps around to \(\frac{2\pi}{5}\).</p>`}}
);
})();
