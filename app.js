"use strict";

const L={0:"0001101",1:"0011001",2:"0010011",3:"0111101",4:"0100011",5:"0110001",6:"0101111",7:"0111011",8:"0110111",9:"0001011"};
const G={0:"0100111",1:"0110011",2:"0011011",3:"0100001",4:"0011101",5:"0111001",6:"0000101",7:"0010001",8:"0001001",9:"0010111"};
const R={0:"1110010",1:"1100110",2:"1101100",3:"1000010",4:"1011100",5:"1001110",6:"1010000",7:"1000100",8:"1001000",9:"1110100"};
const PARITY={0:"LLLLLL",1:"LLGLGG",2:"LLGGLG",3:"LLGGGL",4:"LGLLGG",5:"LGGLLG",6:"LGGGLL",7:"LGLGLG",8:"LGLGGL",9:"LGGLGL"};

function checkDigit(firstTwelve){
  const sum=[...firstTwelve].reduce((total,digit,i)=>total+Number(digit)*(i%2===0?1:3),0);
  return String((10-(sum%10))%10);
}

function encodeEan13(code){
  const parity=PARITY[code[0]];
  let bits="101";
  for(let i=1;i<=6;i++)bits+=parity[i-1]==="L"?L[code[i]]:G[code[i]];
  bits+="01010";
  for(let i=7;i<=12;i++)bits+=R[code[i]];
  return bits+"101";
}

function barcodeSvg(code){
  const bits=encodeEan13(code);
  const bars=[...bits].map((bit,i)=>{
    if(bit!=="1")return "";
    const guard=i<3||(i>=45&&i<50)||i>=92;
    return `<rect x="${9+i}" y="4" width="1" height="${guard?48:43}" fill="black"/>`;
  }).join("");
  return `<svg class="barcode-svg" viewBox="0 0 113 66" role="img" aria-label="EAN-13 ${code}"><rect width="113" height="66" fill="white" rx="2"/>${bars}<text x="5.8" y="62" font-size="7" font-family="monospace">${code[0]}</text><text x="14" y="62" font-size="7" font-family="monospace" letter-spacing="2.12">${code.slice(1,7)}</text><text x="59.5" y="62" font-size="7" font-family="monospace" letter-spacing="2.12">${code.slice(7)}</text></svg>`;
}

const $=(id)=>document.getElementById(id);
const inputs=[$("plu"),$("price"),$("weight")];

function calculate(){
  const plu=$("plu").value.replace(/\D/g,"").slice(0,5);
  $("plu").value=plu;
  const unitPrice=Number($("price").value.replace(",","."));
  const kg=Number($("weight").value.replace(",","."));
  const valid=plu.length===5&&Number.isFinite(unitPrice)&&unitPrice>0&&Number.isFinite(kg)&&kg>0;
  if(!valid){$("result").hidden=true;$("invalid").hidden=false;return;}
  const cents=Math.round((unitPrice*kg+Number.EPSILON)*100);
  if(cents>99999){$("result").hidden=true;$("invalid").hidden=false;return;}
  const centsField=String(cents).padStart(5,"0");
  const payload=`20${plu}${centsField}`;
  const check=checkDigit(payload);
  const code=payload+check;
  $("amount").textContent=new Intl.NumberFormat("it-IT",{style:"currency",currency:"EUR"}).format(cents/100);
  $("code").textContent=code;
  $("out-plu").textContent=plu;
  $("cents").textContent=centsField;
  $("check").textContent=check;
  $("barcode").innerHTML=barcodeSvg(code);
  $("result").hidden=false;
  $("invalid").hidden=true;
}

inputs.forEach((input)=>input.addEventListener("input",calculate));
$("copy").addEventListener("click",async()=>{
  const code=$("code").textContent;
  try{await navigator.clipboard.writeText(code);$("copy-label").textContent="Copied!";setTimeout(()=>{$("copy-label").textContent="Copy";},1400);}catch{ /* Clipboard can be unavailable outside HTTPS. */ }
});

calculate();
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
