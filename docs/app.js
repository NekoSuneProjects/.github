"use strict";
const $ = id => document.getElementById(id);
const grid = $("wallet-grid"), search = $("search"), count = $("result-count");
let wallets = [], toastTimer;
const typeLabels = {address:"Wallet address",account:"Account name",handle:"Handle"};
function announce(message) {
  const toast = $("toast"); toast.textContent = message; toast.classList.add("visible");
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove("visible"), 3500);
}
function selectValue(element) {
  const selection = window.getSelection();
  if (!selection) return;
  const range = document.createRange(); range.selectNodeContents(element);
  selection.removeAllRanges(); selection.addRange(range);
}
async function copyValue(wallet, button, valueNode) {
  let copied = false;
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(wallet.value);
      copied = true;
    }
  } catch (_) { /* Try the selection-based fallback. */ }
  if (!copied) {
    const field = document.createElement("textarea");
    field.value = wallet.value; field.setAttribute("readonly", "");
    field.style.cssText = "position:fixed;left:-9999px;top:0;";
    document.body.append(field); field.focus(); field.select();
    try { copied = document.execCommand("copy"); } catch (_) { copied = false; }
    field.remove(); button.focus();
  }
  if (!copied) {
    valueNode.focus(); selectValue(valueNode);
    announce("Copy unavailable. The value is selected; copy it manually.");
    return;
  }
  button.classList.add("copied"); button.querySelector("span").textContent = "Copied!";
  announce(wallet.symbol + " " + typeLabels[wallet.type].toLowerCase() + " copied.");
  clearTimeout(button._resetTimer);
  button._resetTimer = setTimeout(() => { button.classList.remove("copied"); button.querySelector("span").textContent = "Copy"; }, 1800);
}
function createWallet(wallet) {
  const card = $("wallet-template").content.firstElementChild.cloneNode(true);
  const icon = card.querySelector(".coin-icon");
  icon.textContent = wallet.icon;
  if (/^#[0-9a-f]{6}$/i.test(wallet.color)) icon.style.setProperty("--coin-color", wallet.color);
  card.querySelector("h3").textContent = wallet.name;
  card.querySelector(".coin-meta").textContent = wallet.symbol + " · " + typeLabels[wallet.type];
  const value = card.querySelector(".wallet-value"); value.textContent = wallet.value;
  value.setAttribute("aria-label", wallet.name + " " + typeLabels[wallet.type].toLowerCase() + ": " + wallet.value);
  const note = card.querySelector(".network-note");
  if (wallet.network) note.textContent = "Network: " + wallet.network;
  else if (["USDC","USDT","BNB"].includes(wallet.symbol)) {
    note.textContent = "Network not confirmed — verify before sending."; note.classList.add("unconfirmed");
  } else note.textContent = "Verify the supported network before sending.";
  const button = card.querySelector("button");
  button.setAttribute("aria-label", "Copy " + wallet.name + " " + typeLabels[wallet.type].toLowerCase());
  button.addEventListener("click", () => copyValue(wallet, button, value));
  return card;
}
function render() {
  const query = search.value.trim().toLowerCase();
  const matches = wallets.filter(w => [w.name,w.symbol,w.value,w.network || ""].join(" ").toLowerCase().includes(query));
  grid.replaceChildren(...matches.map(createWallet));
  count.textContent = matches.length + " of " + wallets.length + " donation methods";
  $("empty").hidden = matches.length !== 0;
}
function validWallet(w) {
  return w && ["name","symbol","value","icon","color"].every(k => typeof w[k] === "string" && w[k].trim()) &&
    Object.prototype.hasOwnProperty.call(typeLabels,w.type) && (w.network === null || typeof w.network === "string");
}
async function load() {
  search.disabled = true; $("retry").disabled = true; $("error").hidden = true; $("empty").hidden = true;
  grid.replaceChildren(); count.textContent = "Loading donation wallets…";
  try {
    const response = await fetch("./donations.json", {cache:"no-cache"});
    if (!response.ok) throw new Error("HTTP " + response.status);
    const data = await response.json();
    if (!Array.isArray(data.wallets) || !data.wallets.length || !data.wallets.every(validWallet)) throw new Error("Invalid wallet data");
    const sponsor = new URL(data.sponsorUrl);
    if (sponsor.origin !== "https://github.com" || !sponsor.pathname.startsWith("/sponsors/")) throw new Error("Invalid sponsor link");
    $("hero-sponsor").href = sponsor.href; $("footer-sponsor").href = sponsor.href;
    wallets = data.wallets; search.disabled = false; render();
  } catch (error) {
    wallets = []; count.textContent = "Wallets unavailable"; $("error").hidden = false; console.error(error);
  } finally { $("retry").disabled = false; }
}
search.addEventListener("input", render);
$("clear").addEventListener("click", () => {search.value = "";render();search.focus();});
$("retry").addEventListener("click", load);
load();
