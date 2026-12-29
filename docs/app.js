"use strict";
const $ = id => document.getElementById(id);
const message = $("message");
let lexicon, entries, timer, sequence = 0, apiAvailable = location.hostname === "localhost" || location.hostname === "127.0.0.1";
const negations = new Set(["not","never","no","don't","isn't","wasn't","aren't","can't","didn't","hardly"]);
const boosters = new Set(["very","really","extremely","so","super","too","absolutely"]);
const tokenize = text => text.toLowerCase().replaceAll("’","'").match(/[a-z]+(?:'[a-z]+)?/g) || [];
const keys = () => Object.keys(lexicon).filter(key => key !== "neutral");
const percent = value => Math.round(value) + "%";

function detectLocal(text) {
  const tokens = tokenize(text);
  const scores = Object.fromEntries(keys().map(key => [key, 0]));
  const matches = [];
  for (let i = 0; i < tokens.length;) {
    const entry = entries.find(({phrase}) => phrase.every((word, j) => tokens[i+j] === word));
    if (!entry) { i++; continue; }
    const context = tokens.slice(Math.max(0,i-2),i);
    if (!context.some(word => negations.has(word))) {
      const weight = entry.weight * (context.some(word => boosters.has(word)) ? 1.5 : 1);
      scores[entry.emotion] += weight;
      matches.push({word:entry.phrase.join(" "), emotion:entry.emotion, weight});
    }
    i += entry.phrase.length;
  }
  const total = Object.values(scores).reduce((a,b) => a + b, 0);
  const emotion = total ? keys().reduce((a,b) => scores[b] > scores[a] ? b : a) : "neutral";
  const shares = Object.fromEntries(keys().map(key => [key,total ? Math.round(scores[key]/total*1000)/10 : 0]));
  return {emotion, ...lexicon[emotion], scores:shares, matches, word_count:tokens.length, signal:shares[emotion] || 0};
}

function updateCounts() {
  $("wordCount").textContent = tokenize(message.value).length + " words";
  $("charCount").textContent = message.value.length.toLocaleString("en-US") + " / 2,000";
}

function render(result) {
  const ready = !result;
  const current = ready ? "" : result.emotion;
  $("resultPanel").style.setProperty("--mood", ready ? "#a398c6" : result.color);
  $("resultTag").textContent = ready ? "READY" : "DETECTED";
  $("emotionName").textContent = ready ? "Waiting for words" : result.label;
  $("emotionDescription").textContent = ready ? "Type a thought to discover its emotion." : result.description;
  const emoji = ready ? "💭" : result.emoji;
  if ($("emoji").textContent !== emoji) {
    $("emoji").textContent = emoji;
    $("emoji").classList.remove("pop");
    void $("emoji").offsetWidth;
    $("emoji").classList.add("pop");
  }
  $("signal").textContent = ready ? "No text yet" : current === "neutral" ? "No strong matches" : percent(result.signal) + " of matched weight";
  for (const key of keys()) {
    const score = result?.scores[key] || 0;
    $("fill-" + key).style.width = score + "%";
    $("value-" + key).textContent = percent(score);
    $("mood-" + key).classList.toggle("active", key === current);
  }
  $("keywordList").replaceChildren();
  const words = [...new Set((result?.matches || []).map(match => match.word))];
  $("keywords").hidden = !words.length;
  for(const word of words) {
    const item = document.createElement("span");
    item.className = "keyword"; item.textContent = word;
    $("keywordList").append(item);
  }
}
async function analyze() {
  if (!lexicon) return;
  const id = ++sequence, text = message.value.trim();
  updateCounts();
  if (!text) { render(null); return; }
  // Immediate browser analysis, optionally confirmed by the Python API.
  render(detectLocal(text));
  if (apiAvailable) {
    try {
      const response = await fetch("/api/analyze", {method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({text})});
      if (!response.ok) throw Error("API unavailable");
      const data = await response.json();
      if (id === sequence && message.value.trim() === text) render(data);
    } catch { apiAvailable = false; }
  }
}
function sample(text) {
  message.value = text;
  clearTimeout(timer);
  analyze();
}
const example = {joy:"I am happy and excited! What an amazing day.",sadness:"I feel lonely and disappointed.",anger:"I am furious and frustrated.",fear:"I am scared and nervous about tomorrow.",surprise:"Wow, I am shocked! This was unexpected.",calm:"I feel peaceful and relaxed."};
async function init() {
  try {
    const response = await fetch("./lexicon.json");
    if (!response.ok) throw Error("Cannot load lexicon");
    lexicon = await response.json();
    entries = Object.entries(lexicon).flatMap(([emotion,mood]) => Object.entries(mood.words).map(([word,weight]) => ({phrase:word.split(" "),emotion,weight}))).sort((a,b)=>b.phrase.length-a.phrase.length);
    for (const key of keys()) {
      const mood = lexicon[key];
      const row = document.createElement("div");
      row.className = "bar-row";
      row.innerHTML = '<span>'+mood.emoji+' '+mood.label+'</span><div class="bar-track"><div class="bar-fill" id="fill-'+key+'"></div></div><span class="bar-value" id="value-'+key+'">0%</span>';
      row.style.setProperty("--bar", mood.color);
      $("bars").append(row);
      const card = document.createElement("button");
      card.type = "button"; card.id = "mood-"+key; card.className = "mood-card";
      card.style.setProperty("--card-color", mood.color);
      card.innerHTML = '<span>'+mood.emoji+'</span><strong>'+mood.label+'</strong>';
      card.addEventListener("click", () => sample(example[key]));
      $("moodGrid").append(card);
    }
    message.addEventListener("input", () => { sequence++; updateCounts(); clearTimeout(timer); timer=setTimeout(analyze,120); });
    $("analyze").addEventListener("click", () => { clearTimeout(timer); analyze(); });
    $("clear").addEventListener("click", () => { sample(""); message.focus(); });
    document.querySelectorAll("[data-text]").forEach(button => button.addEventListener("click", () => sample(button.dataset.text)));
    render(null);
    if (message.value) analyze();
  } catch {
    $("emotionName").textContent = "Unable to load the detector";
    $("emotionDescription").textContent = "Run python app.py or serve the docs folder using a web server.";
  }
}
init();
