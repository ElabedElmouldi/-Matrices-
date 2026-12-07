(function(){
const $ = id => document.getElementById(id);
const state = {A:[[1,2],[3,4]], B:[[5,6],[7,8]], step:0, animation:null};
function matrixFromGrid(prefix){
  const rows = [...document.querySelectorAll(`#${prefix}Grid input`)];
  const r = Number($(prefix+"Rows").value), c = Number($(prefix+"Cols").value);
  const vals = [];
  for(let i=0;i<r;i++){ const row=[]; for(let j=0;j<c;j++){const v=Number($(prefix+"Grid").querySelector(`[data-r="${i}"][data-c="${j}"]`).value); if(!Number.isFinite(v)) throw Error("Valeur numérique invalide."); row.push(v);} vals.push(row); }
  return vals;
}
function buildGrid(prefix, data){
  const r=Number($(prefix+"Rows").value), c=Number($(prefix+"Cols").value);
  let html="";
  for(let i=0;i<r;i++) for(let j=0;j<c;j++){
    const val=(data && data[i] && data[i][j]!==undefined)?data[i][j]:0;
    html+=`<input type="number" step="any" value="${val}" data-r="${i}" data-c="${j}" aria-label="Ligne ${i+1}, colonne ${j+1}">`;
  }
  $(prefix+"Grid").style.gridTemplateColumns=`repeat(${c}, minmax(42px,1fr))`;
  $(prefix+"Grid").innerHTML=html;
}
function pretty(A){return A.map(row=>row.map(x=>Number(x.toFixed(5))).join("\t")).join("\n")}
function renderTransform(A, type){
  const box=$("transformView"); let B;
  if(type==="transpose") B=A[0].map((_,j)=>A.map(r=>r[j]));
  else if(type==="scale") B=A.map(r=>r.map(x=>2*x));
  else B=A.map(r=>r.slice().reverse());
  box.innerHTML=`<div class="transform-stage"><div><b>Matrice initiale A</b><pre>${pretty(A)}</pre></div><div class="transform-arrow">→</div><div><b>Résultat</b><pre>${pretty(B)}</pre></div></div><p class="transform-caption">${type==="transpose"?"La transposée échange lignes et colonnes.":type==="scale"?"Chaque élément est multiplié par 2.":"L'ordre des colonnes est inversé pour illustrer une permutation."}</p>`;
}
function animateGauss(){
  const A=[[2,1],[1,-1]], b=[5,1], M=[[2,1,5],[1,-1,1]];
  const stages=[
    ["Matrice augmentée", "[ 2   1 | 5 ]\n[ 1  -1 | 1 ]", "On regroupe les coefficients et les seconds membres."],
    ["Échange des lignes", "[ 1  -1 | 1 ]\n[ 2   1 | 5 ]", "On place un pivot pratique en première position."],
    ["Élimination", "[ 1  -1 | 1 ]\n[ 0   3 | 3 ]", "L₂ ← L₂ − 2L₁ : le coefficient sous le pivot devient nul."],
    ["Remontée", "y = 1\nx − y = 1", "La deuxième équation donne y=1, puis x=2."]
  ];
  const idx=state.step%stages.length, s=stages[idx];
  $("gaussAnimation").innerHTML=`<div class="animation-count">ÉTAPE ${idx+1} / ${stages.length}</div><h4>${s[0]}</h4><pre class="animated-matrix">${s[1]}</pre><p>${s[2]}</p><div class="animation-track"><span style="width:${(idx+1)/stages.length*100}%"></span></div>`;
  $("gaussStepLabel").textContent=`Étape ${idx+1} sur ${stages.length}`;
}
function recordProgress(key){
  let done=JSON.parse(localStorage.getItem("ucMatlabDone")||"[]");
  if(!done.includes(key))done.push(key);
  localStorage.setItem("ucMatlabDone",JSON.stringify(done));
  updateProgress();
}
function updateProgress(){
  let done=JSON.parse(localStorage.getItem("ucMatlabDone")||"[]");
  $("v2Progress").textContent=done.length;
  $("v2ProgressBar").style.width=Math.min(100,done.length/8*100)+"%";
}
function checkPractice(){
  const answer=$("practiceAnswer").value.trim().toLowerCase().replace(/\s/g,"");
  const feedback=$("practiceFeedback");
  if(["2","[2]","2.0"].includes(answer)){
    feedback.className="practice-feedback success";feedback.textContent="Correct ! A(2,1) désigne la 2e ligne et la 1re colonne. La valeur est 2.";recordProgress("indexing");
  }else{feedback.className="practice-feedback error";feedback.textContent="Réessayez : repérez d'abord la deuxième ligne, puis la première colonne.";}
}
document.addEventListener("DOMContentLoaded",()=>{
  if(!$("advancedLab"))return;
  buildGrid("editA",state.A);buildGrid("editB",state.B);
  $("rebuildA").addEventListener("click",()=>buildGrid("editA"));
  $("rebuildB").addEventListener("click",()=>buildGrid("editB"));
  $("editorCalc").addEventListener("click",()=>{
    try{
      const A=matrixFromGrid("editA"), B=matrixFromGrid("editB"), op=$("editorOperation").value;
      let R, label;
      if(op==="add"){if(A.length!==B.length||A[0].length!==B[0].length)throw Error("A et B doivent avoir les mêmes dimensions.");R=A.map((r,i)=>r.map((x,j)=>x+B[i][j]));label="Addition A+B";}
      else if(op==="sub"){if(A.length!==B.length||A[0].length!==B[0].length)throw Error("A et B doivent avoir les mêmes dimensions.");R=A.map((r,i)=>r.map((x,j)=>x-B[i][j]));label="Soustraction A−B";}
      else if(op==="had"){if(A.length!==B.length||A[0].length!==B[0].length)throw Error("A et B doivent avoir les mêmes dimensions.");R=A.map((r,i)=>r.map((x,j)=>x*B[i][j]));label="Produit terme à terme A.*B";}
      else {if(A[0].length!==B.length)throw Error("Dimensions incompatibles pour A×B.");R=A.map(r=>B[0].map((_,j)=>r.reduce((s,x,k)=>s+x*B[k][j],0)));label="Produit matriciel A×B";}
      $("editorResult").innerHTML=`<b>${label}</b><pre>${pretty(R)}</pre>`;recordProgress("editor");
    }catch(e){$("editorResult").textContent="Erreur : "+e.message;}
  });
  $("transformType").addEventListener("change",()=>{try{renderTransform(matrixFromGrid("editA"),$("transformType").value)}catch(e){$("transformView").textContent=e.message}});
  $("showTransform").addEventListener("click",()=>{try{renderTransform(matrixFromGrid("editA"),$("transformType").value);recordProgress("transform")}catch(e){$("transformView").textContent=e.message}});
  $("gaussNext").addEventListener("click",()=>{state.step++;animateGauss();recordProgress("gauss-animation")});
  $("gaussReset").addEventListener("click",()=>{state.step=0;animateGauss()});
  $("practiceCheck").addEventListener("click",checkPractice);
  document.querySelectorAll(".v2-exercise-check").forEach(btn=>btn.addEventListener("click",()=>{
    const group=btn.dataset.group, chosen=document.querySelector(`input[name="${group}"]:checked`), out=$(btn.dataset.output);
    if(!chosen){out.textContent="Sélectionnez une réponse.";out.className="practice-feedback error";return}
    const ok=chosen.value===btn.dataset.answer;out.textContent=ok?btn.dataset.explanation:"Ce n'est pas la bonne réponse. Relisez le rappel puis réessayez.";out.className="practice-feedback "+(ok?"success":"error");
    if(ok)recordProgress(group);
  }));
  updateProgress();animateGauss();renderTransform(state.A,"transpose");
});
})();