// Garaj yükseltmelerinin arabaya etkisi (yalnız şehirde uygulanır; main.js applySpec).
// base: aracın vehicles.js'teki spec'i · P: setSpec(base) sonrası etkin değerler · u: {m,s,d,on} seviyeler 0–3
// Yükseltme yoksa hiçbir değer değişmez (sürüş hissi aynı kalır).
// devir tavanını k kat yükselt: tork eğrisi aynı şekliyle daha yüksek devre uzar (son hız artar)
const revUp = (m, k) => { m.tq = m.tq.map(([r,t]) => [r*k, t]); m.redline *= k; m.shiftUp *= k; m.shiftDown *= k; };
export function upgradeSpec(base, P, u){
  const mod = { ...base, tq: P.tq, redline: P.redline, shiftUp: P.shiftUp, shiftDown: P.shiftDown };
  if(u.m){   // motor: her seviye +%6 tork, +%4 devir tavanı (→ daha yüksek son hız), elektronik sınır +%6
    mod.tq = mod.tq.map(([r,t]) => [r, t*(1+0.06*u.m)]); revUp(mod, 1+0.04*u.m);
    if(P.vmax) mod.vmax = P.vmax*(1+0.06*u.m);
  }
  if(u.s){   // şanzıman: hızlı vites geçişi; benzinli araçta her seviye en üste +1 uzun vites (kalkış aynı kalır, son hız artabilir)
    mod.shiftTime = P.shiftTime*[1,0.75,0.55,0.4][u.s];
    if(!P.ev && P.gears.length>1){ const gN=P.gears[P.gears.length-1]; mod.gears=[...P.gears]; for(let k=1;k<=u.s;k++) mod.gears.push(+(gN*Math.pow(0.9,k)).toFixed(3)); }
    else { mod.final = P.final*(1+0.03*u.s); revUp(mod, 1+0.03*u.s); }   // elektrikli: tek vites; daha çabuk hızlanır, son hız düşmez
  }
  if(u.d && u.on) mod.muRear = P.muRear*[1,0.93,0.86,0.79][u.d];
  return mod;
}
