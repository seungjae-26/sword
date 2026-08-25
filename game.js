diff --git a/game.js b/game.js
new file mode 100644
index 0000000000000000000000000000000000000000..01477e9f86c09032f90b26132cf09d8b96495db3
--- /dev/null
+++ b/game.js
@@ -0,0 +1,55 @@
+const STORAGE_KEY = "sword-forge-save-v1";
+const initialState = { level: 0, gold: 1000, history: [] };
+
+let state = loadGame();
+const elements = {
+  level: document.querySelector("#level"), gold: document.querySelector("#gold"), chance: document.querySelector("#chance"),
+  cost: document.querySelector("#cost"), name: document.querySelector("#sword-name"), history: document.querySelector("#history"),
+  message: document.querySelector("#message"), sword: document.querySelector("#sword"), enhance: document.querySelector("#enhance")
+};
+
+function loadGame() {
+  try {
+    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
+    if (saved && Number.isInteger(saved.level) && Number.isFinite(saved.gold) && Array.isArray(saved.history)) return saved;
+  } catch (_) { /* Start a new game if a corrupt save is encountered. */ }
+  return { ...initialState };
+}
+function saveGame() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
+function getChance() { return Math.max(15, 95 - state.level * 5); }
+function getCost() { return 100 + state.level * 125; }
+function swordName() {
+  if (state.level >= 10) return "찬란한 전설의 검";
+  if (state.level >= 7) return "용맹한 기사단의 검";
+  if (state.level >= 4) return "빛나는 강철의 검";
+  if (state.level >= 1) return "단단한 철제 검";
+  return "낡은 견습생의 검";
+}
+function render() {
+  const cost = getCost();
+  elements.level.textContent = state.level;
+  elements.gold.textContent = `${state.gold.toLocaleString()} G`;
+  elements.chance.textContent = `${getChance()}%`;
+  elements.cost.textContent = `${cost.toLocaleString()} G`;
+  elements.name.textContent = swordName();
+  elements.sword.classList.toggle("legendary", state.level >= 10);
+  elements.enhance.disabled = state.gold < cost;
+  elements.enhance.textContent = state.gold < cost ? "골드가 부족합니다" : "검 강화하기";
+  elements.history.innerHTML = state.history.length ? state.history.map(item => `<li>${item}</li>`).join("") : "<li>아직 강화 기록이 없습니다.</li>";
+}
+function setMessage(text, type = "") { elements.message.textContent = text; elements.message.className = `message ${type}`; }
+function enhance() {
+  const cost = getCost();
+  if (state.gold < cost) return;
+  state.gold -= cost;
+  const success = Math.random() * 100 < getChance();
+  if (success) { state.level += 1; setMessage(`성공! 검이 +${state.level} 강화되었습니다.`, "success"); state.history.unshift(`+${state.level} 강화 성공 · ${cost.toLocaleString()} G 사용`); }
+  else { state.level = Math.max(0, state.level - 1); setMessage(`강화 실패… 검이 +${state.level}로 하락했습니다.`, "fail"); state.history.unshift(`강화 실패 · ${cost.toLocaleString()} G 사용`); }
+  state.history = state.history.slice(0, 8); saveGame(); render();
+}
+document.querySelector("#enhance").addEventListener("click", enhance);
+document.querySelector("#reset").addEventListener("click", () => {
+  if (!confirm("저장된 진행 상황을 지우고 새로 시작할까요?")) return;
+  state = { ...initialState }; localStorage.removeItem(STORAGE_KEY); setMessage("새 게임을 시작했습니다."); render();
+});
+render();
