const $ = id => document.getElementById(id);
const fmt = (n, d=6) => Number.isFinite(n) ? n.toLocaleString('es-ES',{maximumFractionDigits:d}) : '—';
const pct = n => `${fmt(n,4)} %`;

function calcError(){
  const xa=Number($('xa').value), xv=Number($('xv').value);
  if(!Number.isFinite(xa)||!Number.isFinite(xv)||xv===0){$('errorResult').innerHTML='<b>Introduce valores válidos.</b>';return;}
  const ea=Math.abs(xv-xa), er=ea/Math.abs(xv), ep=er*100;
  $('errorResult').innerHTML=`<div class="result-title">Resultado</div><div class="steps">
    <div><b>Paso 1 · Datos:</b> xₐ = ${fmt(xa)} ; xᵥ = ${fmt(xv)}</div>
    <div><b>Paso 2 · Error absoluto:</b> Eₐ = |${fmt(xv)} − ${fmt(xa)}| = <span class="number">${fmt(ea)} unidades</span></div>
    <div><b>Paso 3 · Error relativo:</b> Eᵣ = ${fmt(ea)} / |${fmt(xv)}| = ${fmt(er,6)}</div>
    <div><b>Paso 4 · Error porcentual:</b> Eᵣ(%) = ${fmt(er,6)} × 100 = <span class="number">${pct(ep)}</span></div>
  </div>`;
}
$('calcError').onclick=calcError;

function calcArea(){
  const x=Number($('side').value), dx=Math.abs(Number($('sideErr').value));
  if(x<=0||dx<0){$('areaResult').innerHTML='<b>Introduce valores válidos.</b>';return;}
  const A=x*x, deriv=2*x, dA=Math.abs(deriv)*dx, er=dA/A*100;
  $('areaResult').innerHTML=`<div class="result-title">Procedimiento</div><div class="steps">
  <div><b>1 · Función:</b> A = x² = ${fmt(A,4)} cm²</div>
  <div><b>2 · Derivada:</b> A′(x) = 2x = ${fmt(deriv,4)}</div>
  <div><b>3 · Propagación:</b> ΔA ≈ |2x|Δx = |${fmt(deriv,4)}|(${fmt(dx,4)})</div>
  <div><b>4 · Error propagado:</b> <span class="number">${fmt(dA,5)} cm²</span></div>
  <div><b>5 · Error relativo propagado:</b> <span class="number">${pct(er)}</span></div>
  </div>`;
}
$('calcArea').onclick=calcArea;

function taylorExp(x,n){
  let s=0, fact=1, pow=1;
  for(let k=0;k<=n;k++){
    if(k>0){fact*=k;pow*=x;}
    s+=pow/fact;
  }
  return s;
}
let taylorChart;
function drawTaylor(){
  const degree=Number($('degree').value), xEval=Number($('taylorX').value);
  $('degreeOut').value=degree;
  const labels=[], real=[], poly=[];
  for(let x=-1.5;x<=1.5;x+=.05){labels.push(x.toFixed(2));real.push(Math.exp(x));poly.push(taylorExp(x,degree));}
  const ctx=$('taylorChart').getContext('2d');
  if(taylorChart)taylorChart.destroy();
  taylorChart=new Chart(ctx,{type:'line',data:{labels,datasets:[
    {label:'eˣ (real)',data:real,borderWidth:3,pointRadius:0},
    {label:`Taylor grado ${degree}`,data:poly,borderWidth:2,pointRadius:0,borderDash:[6,5]}
  ]},options:{responsive:true,interaction:{intersect:false,mode:'index'},plugins:{legend:{position:'bottom'}},scales:{x:{title:{display:true,text:'x'}},y:{title:{display:true,text:'f(x)'}}}}});
}
$('degree').oninput=drawTaylor;$('taylorX').oninput=drawTaylor;

function calcTaylor(){
  const x=Number($('expX').value), real=Math.exp(x), p1=1+x, p2=1+x+x*x/2;
  const e1=Math.abs(real-p1), e2=Math.abs(real-p2);
  $('taylorResult').innerHTML=`<div class="result-title">Procedimiento para x = ${fmt(x)}</div><div class="steps">
  <div><b>Valor real:</b> e^${fmt(x)} = <span class="number">${fmt(real,8)}</span></div>
  <div><b>P₁(x):</b> 1 + x = <span class="number">${fmt(p1,8)}</span></div>
  <div><b>P₂(x):</b> 1 + x + x²/2 = <span class="number">${fmt(p2,8)}</span></div></div>`;
  $('comparisonRows').innerHTML=`
  <div class="comparison-row"><span>Valor real</span><span>${fmt(real,8)}</span><span>—</span><span>—</span></div>
  <div class="comparison-row"><span>Taylor grado 1</span><span>${fmt(p1,8)}</span><span>${fmt(e1,8)}</span><span>${pct(e1/real*100)}</span></div>
  <div class="comparison-row"><span>Taylor grado 2</span><span>${fmt(p2,8)}</span><span>${fmt(e2,8)}</span><span class="good">${pct(e2/real*100)}</span></div>`;
  const bound=Math.exp(Math.abs(x))*Math.abs(x)**3/6;
  $('lagrangeBound').textContent=fmt(bound,8);
  $('lagrangeReal').textContent=fmt(e2,8);
  $('lagrangeRatio').textContent=e2===0?'0':fmt(bound/e2,3)+'×';
}
$('calcTaylor').onclick=calcTaylor;

function calcPendulum(){
  const L=Number($('L').value), dL=Math.abs(Number($('dL').value)), T=Number($('T').value), dT=Math.abs(Number($('dT').value)), ref=Number($('gRef').value);
  if(L<=0||T<=0||dL<0||dT<0||ref<=0){$('pendulumResult').innerHTML='<b>Revisa los datos.</b>';return;}
  const g=4*Math.PI**2*L/T**2, ea=Math.abs(ref-g), ep=ea/ref*100;
  const dgdL=4*Math.PI**2/T**2, dgdT=-8*Math.PI**2*L/T**3;
  const dg=Math.abs(dgdL)*dL+Math.abs(dgdT)*dT, propPct=dg/g*100;
  const diff=Math.abs(dg-ea), ratio=ea?dg/ea:Infinity;
  let conclusion=dg>=ea*.75&&dg<=ea*1.25
    ? 'La incertidumbre propagada es comparable con la discrepancia observada.'
    : dg>ea
      ? 'La incertidumbre propagada es mayor que la discrepancia observada; el resultado es compatible dentro de la incertidumbre estimada.'
      : 'La incertidumbre propagada es menor que la discrepancia observada; por sí sola no explica completamente la diferencia.';
  $('pendulumResult').innerHTML=`<div class="result-title">Resultado experimental</div><div class="steps">
    <div><b>1 · Valor experimental:</b> g = 4π²L/T² = <span class="number">${fmt(g,8)} m/s²</span></div>
    <div><b>2 · Error absoluto:</b> |${fmt(ref)} − ${fmt(g,8)}| = <span class="number">${fmt(ea,8)} m/s²</span></div>
    <div><b>3 · Error relativo porcentual:</b> <span class="number">${pct(ep)}</span></div>
    <div><b>4 · ∂g/∂L:</b> ${fmt(dgdL,8)} s⁻²</div>
    <div><b>5 · ∂g/∂T:</b> ${fmt(dgdT,8)} m/s³</div>
    <div><b>6 · Propagación:</b> Δg ≈ |∂g/∂L|ΔL + |∂g/∂T|ΔT = <span class="number">${fmt(dg,8)} m/s²</span></div>
    <div><b>7 · Error relativo propagado:</b> <span class="number">${pct(propPct)}</span></div>
  </div>`;
  $('pendulumAnalysis').innerHTML=`
  <div class="analysis-card"><small>DISCREPANCIA</small><b>${fmt(ea,6)} m/s²</b><p>Diferencia entre el valor de referencia y el experimental.</p></div>
  <div class="analysis-card"><small>INCERTIDUMBRE</small><b>${fmt(dg,6)} m/s²</b><p>Estimación de primer orden usando las derivadas parciales.</p></div>
  <div class="analysis-card"><small>INTERPRETACIÓN</small><b>${conclusion}</b><p>Comparación automática entre la incertidumbre y la discrepancia.</p></div>`;
}
$('calcPendulum').onclick=calcPendulum;

let pendChart;
function calcPendTaylor(){
  const L=Number($('LT').value), T=Number($('TT').value), a=2;
  if(L<=0||T<=0){$('pendTaylorResult').innerHTML='<b>Introduce valores positivos.</b>';return;}
  const C=4*Math.PI**2*L, g0=C/a**2, gp=-2*C/a**3;
  const approx=g0+gp*(T-a), exact=C/T**2, error=Math.abs(exact-approx);
  $('pendTaylorResult').innerHTML=`<div class="result-title">Taylor de grado 1</div><div class="steps">
  <div><b>1:</b> g(2) = <span class="number">${fmt(g0,8)}</span></div>
  <div><b>2:</b> g′(2) = <span class="number">${fmt(gp,8)}</span></div>
  <div><b>3:</b> P₁(T) = ${fmt(g0,6)} + (${fmt(gp,6)})(T − 2)</div>
  <div><b>4:</b> P₁(${fmt(T)}) = <span class="number">${fmt(approx,8)}</span></div>
  <div><b>5:</b> Fórmula exacta = <span class="number">${fmt(exact,8)}</span></div>
  <div><b>6:</b> Error absoluto = <span class="number">${fmt(error,10)}</span></div>
  </div>`;
  const labels=[], exacts=[], approxes=[];
  for(let t=1.5;t<=2.5;t+=.02){labels.push(t.toFixed(2));exacts.push(C/t**2);approxes.push(g0+gp*(t-2));}
  if(pendChart)pendChart.destroy();
  pendChart=new Chart($('pendTaylorChart'),{type:'line',data:{labels,datasets:[
    {label:'g(T) exacta',data:exacts,borderWidth:3,pointRadius:0},
    {label:'Taylor grado 1',data:approxes,borderWidth:2,pointRadius:0,borderDash:[6,5]}
  ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{position:'bottom'}},scales:{x:{title:{display:true,text:'T (s)'}},y:{title:{display:true,text:'g (m/s²)'}}}}});
}
$('calcPendTaylor').onclick=calcPendTaylor;

function calcSim(){
  const fn=$('simFn').value,x=Number($('simX').value),dx=Math.abs(Number($('simDx').value));
  let y,dy,deriv,name;
  if(fn==='square'){y=x*x;deriv=2*x;name='y = x²';}
  if(fn==='sqrt'){if(x<0){$('simResult').innerHTML='<b>√x requiere x ≥ 0.</b>';return;}y=Math.sqrt(x);deriv=1/(2*Math.sqrt(x));name='y = √x';}
  if(fn==='exp'){y=Math.exp(x);deriv=Math.exp(x);name='y = eˣ';}
  if(fn==='inverse'){if(x===0){$('simResult').innerHTML='<b>1/x no está definida en x = 0.</b>';return;}y=1/x;deriv=-1/x**2;name='y = 1/x';}
  dy=Math.abs(deriv)*dx;
  $('simResult').innerHTML=`<div class="result-title">${name}</div><div class="steps">
  <div><b>Valor:</b> y = <span class="number">${fmt(y,8)}</span></div>
  <div><b>Derivada:</b> |f′(x)| = ${fmt(Math.abs(deriv),8)}</div>
  <div><b>Incertidumbre:</b> Δx = ${fmt(dx,6)}</div>
  <div><b>Error propagado:</b> Δy ≈ |f′(x)|Δx = <span class="number">${fmt(dy,8)}</span></div>
  <div><b>Interpretación:</b> el resultado puede variar aproximadamente ±${fmt(dy,6)} por la incertidumbre indicada.</div></div>`;
}
$('calcSim').onclick=calcSim;

const questions=[
 {q:'Una medición tiene valor verdadero 12.5 cm y valor aproximado 12.4 cm. ¿Cuál es el error absoluto?',o:['0.01 cm','0.1 cm','1 cm','12.45 cm'],a:1,e:'Eₐ = |12.5 − 12.4| = 0.1 cm.'},
 {q:'¿Qué herramienta permite acotar el error de truncamiento de una serie de Taylor?',o:['Regla de tres','Residuo de Lagrange','Error absoluto','Integral definida'],a:1,e:'El residuo de Lagrange proporciona una cota superior del error de truncamiento.'},
 {q:'Para y=f(x), ¿cuál es la aproximación de primer orden para propagar una incertidumbre?',o:['Δy ≈ |f′(x)|Δx','Δy = f(x)+x','Δy ≈ x/Δx','Δy = f′(x)+Δx'],a:0,e:'La aproximación diferencial de primer orden es Δy ≈ |f′(x)|Δx.'},
 {q:'En el péndulo g=4π²L/T², manteniendo L fijo, ¿de qué variable depende g en la integración con Taylor?',o:['Solo de L','Solo de T','De π únicamente','De ΔL'],a:1,e:'Se considera g(T)=4π²L/T² con L constante.'}
];
let qi=0;
function renderQuiz(){
 const q=questions[qi];
 $('quiz').innerHTML=`<div class="quiz-q">${qi+1}/${questions.length}. ${q.q}</div>
 <div class="quiz-options">${q.o.map((x,i)=>`<button data-i="${i}">${x}</button>`).join('')}</div>
 <div id="feedback"></div>`;
 document.querySelectorAll('.quiz-options button').forEach(b=>b.onclick=()=>{
   const ok=Number(b.dataset.i)===q.a;
   $('feedback').innerHTML=`<div class="quiz-feedback">${ok?'✅ <b>Correcto.</b> ':'❌ <b>Revisa.</b> '}${q.e}${qi<questions.length-1?' <button class="btn ghost" id="nextQ">Siguiente</button>':''}</div>`;
   if($('nextQ'))$('nextQ').onclick=()=>{qi++;renderQuiz();}
 });
}
renderQuiz();

window.addEventListener('load',()=>{
  calcError();calcArea();calcTaylor();calcPendulum();calcPendTaylor();calcSim();drawTaylor();
  if(window.MathJax) MathJax.typesetPromise();
});
