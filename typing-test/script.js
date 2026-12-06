const passages = [
  "Kecepatan bukan segalanya. Temukan ritme yang nyaman, jaga fokus, dan biarkan setiap jari bergerak dengan percaya diri.",
  "Kebiasaan kecil yang dilakukan setiap hari dapat membawa perubahan besar. Mulailah sekarang dan nikmati setiap prosesnya.",
  "Teknologi membantu kita bekerja lebih cepat, tetapi ide terbaik tetap lahir dari rasa ingin tahu dan keberanian untuk mencoba.",
  "Pagi yang tenang adalah waktu yang tepat untuk menyusun rencana, menikmati secangkir kopi, dan memulai hari dengan semangat.",
  "Belajar hal baru memang membutuhkan waktu. Terus berlatih, rayakan kemajuan kecil, dan jangan takut membuat kesalahan."
];

const typingText = document.querySelector("#typing-text");
const typingInput = document.querySelector("#typing-input");
const typingArea = document.querySelector("#typing-area");
const focusHint = document.querySelector("#focus-hint");
const timerDisplay = document.querySelector("#timer");
const wpmDisplay = document.querySelector("#wpm");
const accuracyDisplay = document.querySelector("#accuracy");
const errorsDisplay = document.querySelector("#errors");
const progressFill = document.querySelector("#progress-fill");
const wordCount = document.querySelector("#word-count");
const resultCard = document.querySelector("#result-card");
const resultCopy = document.querySelector("#result-copy");
const durationButtons = document.querySelectorAll(".mode-button");
const restartButton = document.querySelector("#restart-button");
const resultRestartButton = document.querySelector("#result-restart");
const themeToggle = document.querySelector("#theme-toggle");
const themeIcon = document.querySelector("#theme-icon");
const themeLabel = document.querySelector("#theme-label");

let duration = 30;
let passage = "";
let typed = "";
let startedAt = null;
let timerId = null;
let finished = false;
let previousPassage = "";

function choosePassage() {
  const choices = passages.filter((item) => item !== previousPassage);
  passage = choices[Math.floor(Math.random() * choices.length)];
  previousPassage = passage;
}

function renderPassage() {
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < passage.length; index += 1) {
    const character = document.createElement("span");
    character.textContent = passage[index];

    if (index < typed.length) {
      character.classList.add(typed[index] === passage[index] ? "correct" : "incorrect");
    } else if (index === typed.length && !finished) {
      character.classList.add("current");
    }

    fragment.append(character);
  }

  typingText.replaceChildren(fragment);
}

function getElapsedSeconds() {
  if (startedAt === null) return 0;
  return Math.max(0, (Date.now() - startedAt) / 1000);
}

function updateStats() {
  const correctCount = [...typed].reduce(
    (total, character, index) => total + Number(character === passage[index]),
    0
  );
  const errors = typed.length - correctCount;
  const accuracy = typed.length === 0 ? 100 : Math.round((correctCount / typed.length) * 100);
  const elapsed = getElapsedSeconds();
  const wpm = elapsed === 0 ? 0 : Math.round(correctCount / 5 / (elapsed / 60));
  const remaining = Math.max(0, duration - Math.floor(elapsed));
  const typedWords = typed.trim() === "" ? 0 : typed.trim().split(/\s+/).length;
  const totalWords = passage.trim().split(/\s+/).length;

  wpmDisplay.textContent = String(wpm);
  accuracyDisplay.textContent = String(accuracy);
  errorsDisplay.textContent = String(errors);
  timerDisplay.innerHTML = `${remaining}<small> dtk</small>`;
  timerDisplay.classList.toggle("urgent", remaining <= 5 && startedAt !== null);
  progressFill.style.width = `${Math.min(100, (typed.length / passage.length) * 100)}%`;
  wordCount.textContent = `${typedWords} / ${totalWords} kata`;

  return { wpm, accuracy, remaining };
}

function finishTest() {
  if (finished) return;
  finished = true;
  clearInterval(timerId);
  typingInput.disabled = true;
  typingArea.classList.remove("is-focused");
  const { wpm, accuracy } = updateStats();
  renderPassage();
  resultCopy.textContent = `Kamu mengetik ${wpm} WPM dengan akurasi ${accuracy}%.`;
  resultCard.hidden = false;
  resultCard.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function startTimer() {
  if (startedAt !== null) return;
  startedAt = Date.now();
  typingArea.classList.add("is-started");
  timerId = window.setInterval(() => {
    const { remaining } = updateStats();
    if (remaining <= 0) finishTest();
  }, 100);
}

function handleInput() {
  if (finished) return;
  typed = typingInput.value.slice(0, passage.length);
  typingInput.value = typed;

  if (typed.length > 0) startTimer();

  renderPassage();
  const { remaining } = updateStats();
  if (typed.length === passage.length || remaining <= 0) finishTest();
}

function resetTest() {
  clearInterval(timerId);
  timerId = null;
  startedAt = null;
  typed = "";
  finished = false;
  typingInput.disabled = false;
  typingInput.value = "";
  typingArea.classList.remove("is-focused", "is-started");
  resultCard.hidden = true;
  choosePassage();
  renderPassage();
  updateStats();
}

typingArea.addEventListener("click", () => {
  if (finished) return;
  typingInput.focus();
});

typingInput.addEventListener("focus", () => typingArea.classList.add("is-focused"));
typingInput.addEventListener("blur", () => typingArea.classList.remove("is-focused"));
typingInput.addEventListener("input", handleInput);

durationButtons.forEach((button) => {
  button.addEventListener("click", () => {
    duration = Number(button.dataset.duration);
    durationButtons.forEach((item) => {
      const active = item === button;
      item.classList.toggle("active", active);
      item.setAttribute("aria-pressed", String(active));
    });
    resetTest();
  });
});

restartButton.addEventListener("click", resetTest);
resultRestartButton.addEventListener("click", resetTest);
themeToggle.addEventListener("click", () => {
  const isLight = document.documentElement.dataset.theme !== "light";
  document.documentElement.dataset.theme = isLight ? "light" : "dark";
  themeIcon.textContent = isLight ? "☾" : "☼";
  themeLabel.textContent = isLight ? "Gelap" : "Terang";
  const nextTheme = isLight ? "gelap" : "terang";
  themeToggle.setAttribute("aria-label", `Aktifkan tema ${nextTheme}`);
  themeToggle.title = `Aktifkan tema ${nextTheme}`;
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") resetTest();
});

resetTest();
