(function(){
  const $=id=>document.getElementById(id);
  const parse=(s)=>s.trim().split(/[;\n]+/).map(r=>r.trim().split(/[ ,]+/).filter(Boolean).map(Number));
  const mul=(A,x)=>[A[0][0]*x[0]+A[0][1]*x[1],A[1][0]*x[0]+A[1][1]*x[1]];
  const add=(x,y,k=1)=>[x[0]+k*y[0],x[1]+k*y[1]];
  const f=(A,x)=>mul(A,x);
  const fmt=x=>Number(x).toFixed(6);
  function run(){
    const A=parse($('odeA').value), X=parse($('odeX0').value).flat();
    const tf=Number($('odeTf').value), h=Number($('odeH').value);
    if(A.length!==2||A.some(r=>r.length!==2)||A.flat().some(v=>!Number.isFinite(v))||X.length!==2||X.some(v=>!Number.isFinite(v))||!Number.isFinite(tf)||!Number.isFinite(h)||tf<=0||h<=0||h>1||tf/h>1000){$('odeStatus').textContent='Paramètres invalides';$('odeResult').textContent='A doit être 2×2, x₀ doit contenir deux valeurs, tf et h doivent être positifs, h≤1 et le nombre de pas ≤1000.';return;}
    const n=Math.ceil(tf/h); let e=X.slice(), r=X.slice(), rows=[];
    rows.push(`<tr><th>t</th><th>Euler x₁</th><th>Euler x₂</th><th>RK4 x₁</th><th>RK4 x₂</th></tr>`);
    for(let i=0;i<=n;i++){
      const t=Math.min(i*h,tf);
      if(i===0||i===n||i%Math.max(1,Math.floor(n/10))===0) rows.push(`<tr><td>${fmt(t)}</td><td>${fmt(e[0])}</td><td>${fmt(e[1])}</td><td>${fmt(r[0])}</td><td>${fmt(r[1])}</td></tr>`);
      if(i===n) break;
      const dt=Math.min(h,tf-t);
      const fe=f(A,e); e=add(e,fe,dt);
      const k1=f(A,r), k2=f(A,add(r,k1,dt/2)), k3=f(A,add(r,k2,dt/2)), k4=f(A,add(r,k3,dt));
      r=[r[0]+dt*(k1[0]+2*k2[0]+2*k3[0]+k4[0])/6,r[1]+dt*(k1[1]+2*k2[1]+2*k3[1]+k4[1])/6];
    }
    $('odeStatus').textContent=`${n} pas calculés`;
    $('odeResult').innerHTML=`<p><b>État final Euler :</b> [${fmt(e[0])} ; ${fmt(e[1])}]</p><p><b>État final RK4 :</b> [${fmt(r[0])} ; ${fmt(r[1])}]</p><div style="overflow-x:auto"><table class="result-table">${rows.join('')}</table></div>`;
  }
  $('odeRun').addEventListener('click',run);
})();
