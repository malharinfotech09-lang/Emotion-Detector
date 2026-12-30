"use strict";
const $ = id => document.getElementById(id);
const message = $("message");
const negations = new Set(["not","never","no","don't","isn't","wasn't","aren't","can't","didn't","hardly"]);
const boosters = new Set(["very","really","extremely","so","super","too","absolutely"]);
const tokenize = text => text.toLowerCase().replaceAll("’","'").match(/[a-z]+(?:'[a-z]+)?/g) || [];
const example = {joy:"I am so happy and excited today!",sadness:"I feel sad and lonely today.",anger:"I am furious and frustrated!",fear:"I feel nervous and scared about tomorrow.",surprise:"Wow! I am shocked and surprised!",calm:"I feel calm, peaceful and relaxed."};
let lexicon, entries, timer, sequence = 0, lastMood = "";
let apiAvailable = ["localhost","127.0.0.1"].includes(location.hostname);
const keys = () => Object.keys(lexicon).filter(key => key !== "neutral");

function detectLocal(text) {
  const tokens = tokenize(text), scores = Object.fromEntries(keys().map(key => [key,0])), matches = [];
  for(let i=0;i<tokens.length;) {
    const entry=entries.find(({phrase})=>phrase.every((word,j)=>tokens[i+j]===word));
    if(!entry){i++;continue;}
    const context=tokens.slice(Math.max(0,i-2),i);
    if(!context.some(word=>negations.has(word))){
      const weight=entry.weight*(context.some(word=>boosters.has(word))?1.5:1);
      scores[entry.emotion]+=weight;
      matches.push({word:entry.phrase.join(" "),emotion:entry.emotion,weight});
    }
    i+=entry.phrase.length;
  }
  const total=Object.values(scores).reduce((a,b)=>a+b,0);
  const emotion=total?keys().reduce((a,b)=>scores[b]>scores[a]?b:a):"neutral";
  const shares=Object.fromEntries(keys().map(key=>[key,total?Math.round(scores[key]/total*1000)/10:0]));
  return {emotion,...lexicon[emotion],scores:shares,matches,word_count:tokens.length};
}
function updateCounts(){
  $("wordCount").textContent=tokenize(message.value).length+" words";
  $("charCount").textContent=message.value.length.toLocaleString("en-US")+" / 2,000";
}
function burst(){
  if(window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  for(let i=0;i<24;i++){
    const c=document.createElement("i"),a=i*Math.PI*2/24,r=65+Math.random()*100;
    c.className="confetti";c.style.background=lexicon[keys()[i%keys().length]].color;
    c.style.setProperty("--x",Math.cos(a)*r+"px");c.style.setProperty("--y",Math.sin(a)*r+"px");
    $("stage").append(c);setTimeout(()=>c.remove(),950);
  }
}
function render(result,force=false){
  const current=result?.emotion||"";
  $("result").style.setProperty("--mood",result?.color||"#adbacd");
  $("status").textContent=result?"DETECTED":"READY";
  $("emotionName").textContent=result?.label||"Waiting for words";
  $("emotionDescription").textContent=result?.description||"Type something to discover its emotion.";
  $("emoji").textContent=result?.emoji||"💭";
  $("signal").textContent=!result?"No text":current==="neutral"?"No strong matches":"Share of matched weight";
  for(const key of keys()){
    const score=result?.scores[key]||0;
    $("fill-"+key).style.width=score+"%";
    $("pct-"+key).textContent=Math.round(score)+"%";
    $("sample-"+key).classList.toggle("active",key===current);
  }
  const words=[...new Set((result?.matches||[]).map(m=>m.word))];
  $("keywordList").replaceChildren();
  $("keywords").hidden=!words.length;
  for(const word of words){const chip=document.createElement("span");chip.className="chip";chip.textContent=word;$("keywordList").append(chip);}
  if(current&&current!=="neutral"&&(force||current!==lastMood)){
    burst();
    $("emoji").style.animation="none";void $("emoji").offsetWidth;$("emoji").style.animation="";
  }
  lastMood=current;
}
async function analyze(force=false){
  if(!lexicon)return;
  const id=++sequence,text=message.value.trim();
  updateCounts();
  if(!text){render(null);return;}
  render(detectLocal(text),force);
  if(apiAvailable){
    try{
      const response=await fetch("/api/analyze",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});
      if(!response.ok)throw Error("API unavailable");
      const data=await response.json();
      if(id===sequence&&message.value.trim()===text)render(data);
    }catch{apiAvailable=false;}
  }
}
function sample(text){message.value=text;clearTimeout(timer);analyze(true);}
async function init(){
  try{
    const response=await fetch("./lexicon.json?v=4");if(!response.ok)throw Error("Lexicon unavailable");
    lexicon=await response.json();
    entries=Object.entries(lexicon).flatMap(([emotion,mood])=>Object.entries(mood.words).map(([word,weight])=>({phrase:word.split(" "),emotion,weight}))).sort((a,b)=>b.phrase.length-a.phrase.length);
    for(const key of keys()){
      const mood=lexicon[key];
      const row=document.createElement("div");row.className="bar-row";
      row.style.setProperty("--bar",mood.color);
      row.innerHTML='<span class="bar-label">'+mood.emoji+' '+mood.label+'</span><div class="track"><div class="fill" id="fill-'+key+'"></div></div><span class="pct" id="pct-'+key+'">0%</span>';
      $("bars").append(row);
      const b=document.createElement("button");b.type="button";b.className="sample";b.id="sample-"+key;
      b.style.setProperty("--sample",mood.color);b.innerHTML='<span>'+mood.emoji+'</span>'+mood.label;
      b.addEventListener("click",()=>sample(example[key]));$("samples").append(b);
    }
    message.addEventListener("input",()=>{sequence++;updateCounts();clearTimeout(timer);timer=setTimeout(analyze,120);});
    $("analyze").addEventListener("click",()=>{clearTimeout(timer);analyze(true);});
    $("clear").addEventListener("click",()=>{sample("");message.focus();});
    analyze();
  }catch{
    $("emotionName").textContent="Unable to load the detector";
    $("emotionDescription").textContent="Run python app.py or serve the docs folder using a web server.";
  }
}
init();
