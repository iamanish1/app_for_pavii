const APP_CONFIG = {
  audio: {
    ambientSrc: "i-found-a-love.mp3",
    catchSrc: "assets/catch.mp3",
    enabledByDefault: false,
  },
  game: {
    duration: 40,
    spawnEveryMs: 980,
    minFallSpeed: 0.85,
    maxFallSpeed: 1.75,
    moveStep: 17,
    catchDistance: 54,
    itemTypes: ["♡", "✿", "✦", "✉", "❀"],
  },
  scenes: [
    {
      eyebrow: "A gentle beginning",
      title: "A Little World for You",
      paragraphs: [
        "I made this gently, just for you.",
        "No pressure. No expectations. Just something from my heart.",
      ],
      button: "Enter",
    },
    {
      eyebrow: "A quiet pause",
      title: "Just a few calm steps together",
      paragraphs: [
        "I didn't make this to fix everything instantly.",
        "I made it because you matter to me.",
      ],
      button: "Walk with me",
    },
    {
      eyebrow: "What I treasure",
      title: "You bring a softness with you",
      paragraphs: [
        "You're someone I genuinely value. Not only in the easy moments, but for who you are.",
        "There's something about you that makes life feel softer.",
      ],
      button: "Continue",
    },
    {
      eyebrow: "What I needed to face",
      title: "I want to speak with care",
      paragraphs: [
        "I've been thinking about what happened.",
        "I know I hurt you. And I know you didn't deserve that.",
        "I could have handled things better. With more calm. With more care. With more understanding.",
      ],
      button: "Keep going",
    },
    {
      eyebrow: "What I want to grow into",
      title: "More honest, more steady, more kind",
      paragraphs: [
        "I don't just want to say sorry.",
        "I want to be better in how I listen, how I respond, and how I show up for you.",
        "I'm not asking for everything to feel okay instantly. I just want to build things back with honesty and care.",
      ],
      button: "A little lightness",
    },
    {
      eyebrow: "A small game for your smile",
      title: "Little Things I Like About You",
      paragraphs: [
        "Catch the little falling pieces. Each one carries something soft I wanted to tell you.",
      ],
      button: "Start",
      endText: "These are only small pieces of what I feel about you.",
    },
    {
      eyebrow: "The warmest part",
      title: "Still, gently, with heart",
      paragraphs: [
        "I know trust isn't rebuilt in a moment. But I want to rebuild it slowly, honestly, and with care.",
        "You're really important to me.",
        "And no matter how small this world is, it was made with all my heart.",
      ],
      flowerSurpriseButton: "Click Me For A Special Surprise",
      surpriseButton: "one last thing...",
      surpriseMessage: "Thank you for staying till the end.",
    },
  ],
  compliments: [
    "your smile stays with me",
    "you matter more than you know",
    "you make life softer",
    "my favorite kind of warmth",
    "your heart is beautiful",
    "you're easy to care about",
    "you make ordinary moments special",
    "I like the way you exist in my life",
    "I'm learning to love you better",
    "you are deeply precious to me",
  ],
};

const state = {
  currentScene: 0,
  audioEnabled: APP_CONFIG.audio.enabledByDefault,
  audioPrimed: false,
  audioPriming: false,
  gameRunning: false,
  gameFinished: false,
  score: 0,
  timer: APP_CONFIG.game.duration,
  basketX: 0.5,
  basketRenderX: 0.5,
  activeItems: [],
  animationFrame: null,
  timerIntervalId: null,
  complimentIndex: 0,
  itemId: 0,
  lastFrameTime: 0,
  spawnAccumulator: 0,
  pressedKeys: {
    left: false,
    right: false,
  },
};

const elements = {
  scenes: Array.from(document.querySelectorAll(".scene")),
  progressDots: document.getElementById("progress-dots"),
  audioToggle: document.getElementById("audio-toggle"),
  ambientAudio: document.getElementById("ambient-audio"),
  catchAudio: document.getElementById("catch-audio"),
  starsLayer: document.getElementById("stars-layer"),
  particlesLayer: document.getElementById("particles-layer"),
  scoreValue: document.getElementById("score-value"),
  timerValue: document.getElementById("timer-value"),
  arena: document.getElementById("game-arena"),
  basket: document.getElementById("basket"),
  complimentLayer: document.getElementById("compliment-layer"),
  gameHint: document.getElementById("game-hint"),
  gameActions: document.getElementById("game-actions"),
  gameEnding: document.getElementById("game-ending"),
  gameEndingText: document.getElementById("game-ending-text"),
  gameStartButton: document.getElementById("game-start-button"),
  playAgainButton: document.getElementById("play-again-button"),
  gameContinueButton: document.getElementById("game-continue-button"),
  restartStoryButton: document.getElementById("restart-story-button"),
  replayGameButton: document.getElementById("replay-game-button"),
  flowerSurpriseButton: document.getElementById("flower-surprise-button"),
  flowerOverlay: document.getElementById("flower-overlay"),
  flowerOverlayClose: document.getElementById("flower-overlay-close"),
  flowerOverlayCloseZone: document.getElementById("flower-overlay-close-zone"),
  flowerOverlayMessage: document.getElementById("flower-overlay-message"),
  flowerSurprise: document.getElementById("flower-surprise"),
  surpriseButton: document.getElementById("surprise-button"),
  surpriseMessage: document.getElementById("surprise-message"),
  touchControls: Array.from(document.querySelectorAll("[data-move]")),
  nextButtons: Array.from(document.querySelectorAll("[data-action='next']")),
};

function init() {
  populateScenes();
  createProgressDots();
  createBackgroundDecor();
  setupAudio();
  attachEvents();
  updateScene(0);
  resetGameUI();
}

function populateScenes() {
  APP_CONFIG.scenes.forEach((scene, index) => {
    const eyebrow = document.getElementById(`scene-${index}-eyebrow`);
    const title = document.getElementById(`scene-${index}-title`);
    const copy = document.getElementById(`scene-${index}-copy`);
    const button = document.getElementById(`scene-${index}-button`);

    if (eyebrow) eyebrow.textContent = scene.eyebrow;
    if (title) title.textContent = scene.title;
    if (copy) copy.innerHTML = scene.paragraphs.map((paragraph) => `<p>${paragraph}</p>`).join("");
    if (button && scene.button) button.textContent = scene.button;
  });

  elements.gameEndingText.textContent = APP_CONFIG.scenes[5].endText;
  elements.flowerSurpriseButton.textContent = APP_CONFIG.scenes[6].flowerSurpriseButton;
  elements.surpriseButton.textContent = APP_CONFIG.scenes[6].surpriseButton;
  elements.surpriseMessage.textContent = APP_CONFIG.scenes[6].surpriseMessage;
}

function createProgressDots() {
  elements.progressDots.innerHTML = "";

  APP_CONFIG.scenes.forEach((scene, index) => {
    const dot = document.createElement("button");
    dot.type = "button";
    dot.className = "progress__dot";
    dot.setAttribute("aria-label", `Go to chapter ${index + 1}`);
    dot.addEventListener("click", () => {
      if (index > state.currentScene) {
        return;
      }

      updateScene(index);
    });
    elements.progressDots.appendChild(dot);
  });
}

function createBackgroundDecor() {
  const starCount = window.innerWidth < 640 ? 60 : 100;
  const particleCount = window.innerWidth < 640 ? 16 : 26;

  elements.starsLayer.innerHTML = "";
  elements.particlesLayer.innerHTML = "";

  for (let i = 0; i < starCount; i += 1) {
    const star = document.createElement("span");
    star.className = "star";
    star.style.left = `${Math.random() * 100}%`;
    star.style.top = `${Math.random() * 100}%`;
    star.style.setProperty("--size", `${Math.random() * 2.6 + 1}px`);
    star.style.setProperty("--opacity", `${Math.random() * 0.65 + 0.25}`);
    star.style.setProperty("--duration", `${Math.random() * 4 + 3}s`);
    star.style.setProperty("--delay", `${Math.random() * 3}s`);
    elements.starsLayer.appendChild(star);
  }

  for (let i = 0; i < particleCount; i += 1) {
    const particle = document.createElement("span");
    particle.className = "particle";
    particle.style.left = `${Math.random() * 100}%`;
    particle.style.setProperty("--size", `${Math.random() * 10 + 10}px`);
    particle.style.setProperty("--drift", `${(Math.random() - 0.5) * 160}px`);
    particle.style.setProperty("--duration", `${Math.random() * 10 + 14}s`);
    particle.style.setProperty("--delay", `${Math.random() * 10}s`);
    elements.particlesLayer.appendChild(particle);
  }
}

function setupAudio() {
  elements.ambientAudio.src = APP_CONFIG.audio.ambientSrc;
  elements.catchAudio.src = APP_CONFIG.audio.catchSrc;
  elements.ambientAudio.preload = "auto";
  elements.catchAudio.preload = "auto";
  elements.ambientAudio.load();
  elements.catchAudio.load();
  updateAudioButton();
}

function attachEvents() {
  document.addEventListener("pointerdown", primeAudioOnFirstInteraction, { passive: true });
  document.addEventListener("keydown", primeAudioOnFirstInteraction);

  elements.nextButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateScene(Math.min(state.currentScene + 1, APP_CONFIG.scenes.length - 1));
    });
  });

  elements.audioToggle.addEventListener("click", toggleAudio);
  elements.gameStartButton.addEventListener("click", startGame);
  elements.playAgainButton.addEventListener("click", startGame);
  elements.gameContinueButton.addEventListener("click", () => updateScene(6));
  elements.restartStoryButton.addEventListener("click", restartStory);
  elements.replayGameButton.addEventListener("click", () => {
    updateScene(5);
    startGame();
  });
  elements.flowerSurpriseButton.addEventListener("click", triggerFlowerSurprise);
  elements.flowerOverlayClose.addEventListener("click", closeFlowerSurprise);
  elements.flowerOverlayCloseZone.addEventListener("click", closeFlowerSurprise);
  elements.surpriseButton.addEventListener("click", () => {
    elements.surpriseMessage.classList.toggle("is-hidden");
  });

  document.addEventListener("keydown", handleKeyDown);
  document.addEventListener("keyup", handleKeyUp);
  window.addEventListener("resize", handleResize);

  elements.touchControls.forEach((button) => {
    const direction = button.dataset.move;
    button.addEventListener("pointerdown", () => {
      setPressedDirection(direction, true);
      elements.arena.focus({ preventScroll: true });
    });
    button.addEventListener("pointerup", () => setPressedDirection(direction, false));
    button.addEventListener("pointerleave", () => setPressedDirection(direction, false));
    button.addEventListener("pointercancel", () => setPressedDirection(direction, false));
  });
}

function updateScene(index) {
  const leavingGameScene = state.currentScene === 5 && index !== 5;
  state.currentScene = index;

  elements.scenes.forEach((sceneElement, sceneIndex) => {
    sceneElement.classList.toggle("scene--active", sceneIndex === index);
  });

  Array.from(elements.progressDots.children).forEach((dot, dotIndex) => {
    dot.classList.toggle("is-active", dotIndex === index);
    dot.classList.toggle("is-complete", dotIndex < index);
  });

  if (index !== 5) {
    pauseGame();
  }

  if (leavingGameScene) {
    resetGameUI();
  }

  if (index === 6) {
    elements.surpriseMessage.classList.add("is-hidden");
  }

  if (index !== 6) {
    resetFlowerSurprise();
  }

  if (index === 5) {
    updateGameHint();
    window.setTimeout(() => {
      elements.arena.focus({ preventScroll: true });
    }, 120);
  }

  if (state.audioEnabled && index > 0) {
    attemptAmbientPlayback();
  }
}

function toggleAudio() {
  state.audioEnabled = !state.audioEnabled;
  updateAudioButton();

  if (!state.audioEnabled) {
    elements.ambientAudio.pause();
    return;
  }

  attemptAmbientPlayback();
}

function updateAudioButton() {
  elements.audioToggle.textContent = state.audioEnabled ? "Sound On" : "Sound Off";
  elements.audioToggle.setAttribute("aria-pressed", String(state.audioEnabled));
}

function attemptAmbientPlayback() {
  elements.ambientAudio.volume = 0.22;
  elements.ambientAudio.play().catch(() => {
    state.audioEnabled = false;
    updateAudioButton();
  });
}

function primeAudioOnFirstInteraction() {
  if (state.audioPrimed || state.audioPriming) {
    return;
  }

  state.audioPriming = true;
  elements.ambientAudio.muted = true;
  elements.ambientAudio.volume = 0;

  elements.ambientAudio.play()
    .then(() => {
      elements.ambientAudio.pause();
      elements.ambientAudio.currentTime = 0;
      elements.ambientAudio.muted = false;
      elements.ambientAudio.volume = 0.22;
      state.audioPrimed = true;
    })
    .catch(() => {
      elements.ambientAudio.muted = false;
      elements.ambientAudio.volume = 0.22;
    })
    .finally(() => {
      state.audioPriming = false;
      document.removeEventListener("pointerdown", primeAudioOnFirstInteraction);
      document.removeEventListener("keydown", primeAudioOnFirstInteraction);
    });
}

function handleKeyDown(event) {
  if (!elements.flowerOverlay.classList.contains("is-hidden") && event.key === "Escape") {
    closeFlowerSurprise();
    return;
  }

  if (state.currentScene !== 5) {
    return;
  }

  if (event.key === "ArrowLeft") {
    event.preventDefault();
    setPressedDirection("left", true);
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    setPressedDirection("right", true);
  }
}

function handleKeyUp(event) {
  if (event.key === "ArrowLeft") {
    setPressedDirection("left", false);
  }

  if (event.key === "ArrowRight") {
    setPressedDirection("right", false);
  }
}

function handleResize() {
  createBackgroundDecor();
  renderBasket();
}

function resetGameUI() {
  state.score = 0;
  state.timer = APP_CONFIG.game.duration;
  state.basketX = 0.5;
  state.basketRenderX = 0.5;
  state.gameFinished = false;
  state.complimentIndex = 0;
  state.lastFrameTime = 0;
  state.spawnAccumulator = 0;
  elements.scoreValue.textContent = "0";
  elements.timerValue.textContent = String(APP_CONFIG.game.duration);
  elements.gameActions.classList.remove("is-hidden");
  elements.gameEnding.classList.add("is-hidden");
  elements.gameStartButton.textContent = APP_CONFIG.scenes[5].button;
  clearPressedDirections();
  updateGameHint();
  clearArenaItems();
  renderBasket();
}

function startGame() {
  clearArenaItems();
  stopGameLoops();
  resetGameUI();
  state.gameRunning = true;
  elements.gameActions.classList.add("is-hidden");
  updateGameHint();
  elements.arena.focus({ preventScroll: true });

  state.timerIntervalId = window.setInterval(() => {
    state.timer -= 1;
    elements.timerValue.textContent = String(Math.max(state.timer, 0));

    if (state.timer <= 0) {
      finishGame();
    }
  }, 1000);

  state.animationFrame = window.requestAnimationFrame(gameLoop);
}

function pauseGame() {
  clearPressedDirections();
  state.gameRunning = false;
  stopGameLoops();
  updateGameHint();
}

function finishGame() {
  state.gameRunning = false;
  state.gameFinished = true;
  clearPressedDirections();
  stopGameLoops();
  elements.gameEnding.classList.remove("is-hidden");
  elements.gameActions.classList.add("is-hidden");
  updateGameHint();
}

function restartStory() {
  pauseGame();
  resetGameUI();
  updateScene(0);
}

function stopGameLoops() {
  if (state.timerIntervalId) {
    window.clearInterval(state.timerIntervalId);
    state.timerIntervalId = null;
  }

  if (state.animationFrame) {
    window.cancelAnimationFrame(state.animationFrame);
    state.animationFrame = null;
  }
}

function spawnItem() {
  const item = {
    id: state.itemId,
    x: Math.random() * 0.88 + 0.04,
    y: -48,
    speed: randomBetween(APP_CONFIG.game.minFallSpeed, APP_CONFIG.game.maxFallSpeed),
    symbol: APP_CONFIG.game.itemTypes[Math.floor(Math.random() * APP_CONFIG.game.itemTypes.length)],
  };

  state.itemId += 1;

  const itemElement = document.createElement("div");
  itemElement.className = "game-item";
  itemElement.dataset.id = String(item.id);
  itemElement.textContent = item.symbol;
  item.element = itemElement;
  elements.arena.appendChild(itemElement);
  state.activeItems.push(item);
}

function gameLoop(timestamp) {
  if (!state.gameRunning) {
    return;
  }

  if (!state.lastFrameTime) {
    state.lastFrameTime = timestamp;
  }

  const deltaMs = Math.min(timestamp - state.lastFrameTime, 32);
  state.lastFrameTime = timestamp;
  state.spawnAccumulator += deltaMs;

  while (state.spawnAccumulator >= APP_CONFIG.game.spawnEveryMs) {
    spawnItem();
    state.spawnAccumulator -= APP_CONFIG.game.spawnEveryMs;
  }

  const arenaRect = elements.arena.getBoundingClientRect();
  updateBasketPosition(deltaMs);
  const basketCenter = state.basketRenderX * arenaRect.width;

  state.activeItems = state.activeItems.filter((item) => {
    const itemElement = item.element;
    if (!itemElement || !itemElement.isConnected) {
      return false;
    }

    item.y += item.speed * (deltaMs / 16.67);
    const xPx = item.x * arenaRect.width;
    itemElement.style.transform = `translate3d(${xPx}px, ${item.y}px, 0)`;

    const itemCenterY = item.y + 21;
    const caught = Math.abs(xPx + 21 - basketCenter) <= APP_CONFIG.game.catchDistance
      && itemCenterY >= arenaRect.height - 92;

    if (caught) {
      itemElement.remove();
      handleCatch(xPx);
      return false;
    }

    if (item.y > arenaRect.height + 50) {
      itemElement.remove();
      return false;
    }

    return true;
  });

  state.animationFrame = window.requestAnimationFrame(gameLoop);
}

function handleCatch(xPx) {
  state.score += 1;
  elements.scoreValue.textContent = String(state.score);
  showCompliment(xPx);
  playCatchSound();
}

function showCompliment(xPx) {
  const bubble = document.createElement("div");
  const compliment = APP_CONFIG.compliments[state.complimentIndex % APP_CONFIG.compliments.length];
  state.complimentIndex += 1;

  bubble.className = "compliment-bubble";
  bubble.textContent = compliment;
  bubble.style.left = `${Math.max(12, Math.min(xPx - 70, elements.arena.clientWidth - 180))}px`;
  bubble.style.top = `${Math.max(40, elements.arena.clientHeight - 150)}px`;
  elements.complimentLayer.appendChild(bubble);

  window.setTimeout(() => bubble.remove(), 2800);
}

function playCatchSound() {
  if (!state.audioEnabled) {
    return;
  }

  elements.catchAudio.currentTime = 0;
  elements.catchAudio.volume = 0.18;
  elements.catchAudio.play().catch(() => {});
}

function setPressedDirection(direction, isPressed) {
  if (state.currentScene !== 5) {
    return;
  }

  state.pressedKeys[direction] = isPressed;
}

function clearPressedDirections() {
  state.pressedKeys.left = false;
  state.pressedKeys.right = false;
}

function updateGameHint() {
  if (state.gameFinished) {
    elements.gameHint.textContent = "You can play again, or continue when you're ready.";
    return;
  }

  if (state.gameRunning) {
    elements.gameHint.textContent = "Use Left and Right arrow keys, or the touch buttons below, to glide the basket.";
    return;
  }

  elements.gameHint.textContent = "Press Start, then use your keyboard arrow keys or the touch buttons to move.";
}

function renderBasket() {
  const arenaWidth = Math.max(elements.arena.clientWidth, 1);
  const basketHalfWidth = elements.basket.offsetWidth / 2;
  const x = state.basketRenderX * arenaWidth - basketHalfWidth;
  elements.basket.style.transform = `translate3d(${x}px, 0, 0)`;
}

function updateBasketPosition(deltaMs) {
  const direction = (state.pressedKeys.right ? 1 : 0) - (state.pressedKeys.left ? 1 : 0);
  if (direction !== 0) {
    const arenaWidth = Math.max(elements.arena.clientWidth, 1);
    const step = (APP_CONFIG.game.moveStep * (deltaMs / 16.67)) / arenaWidth;
    state.basketX = clamp(state.basketX + step * direction, 0.08, 0.92);
  }

  const easing = Math.min(0.22 * (deltaMs / 16.67), 0.3);
  state.basketRenderX += (state.basketX - state.basketRenderX) * easing;

  renderBasket();
}

function clearArenaItems() {
  state.activeItems = [];
  elements.complimentLayer.innerHTML = "";
  elements.arena.querySelectorAll(".game-item").forEach((item) => item.remove());
}

function randomBetween(min, max) {
  return Math.random() * (max - min) + min;
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function triggerFlowerSurprise() {
  resetFlowerSurprise();
  elements.flowerOverlay.classList.remove("is-hidden");
  elements.flowerOverlay.setAttribute("aria-hidden", "false");
  elements.flowerSurprise.classList.add("is-active");

  const flowerCount = window.innerWidth < 640 ? 34 : 48;
  const petalColors = [
    "#ffd3e1",
    "#f8c7ff",
    "#ffd9b8",
    "#d8c8ff",
    "#ffe6f2",
  ];

  for (let index = 0; index < flowerCount; index += 1) {
    const flower = document.createElement("span");
    const isPetalOnly = index % 6 === 0;
    const size = isPetalOnly ? randomBetween(16, 24) : randomBetween(28, 46);
    const delay = randomBetween(0.03, 1.55).toFixed(2);
    const driftX = `${randomBetween(-110, 120).toFixed(0)}px`;
    const driftY = `${randomBetween(86, 190).toFixed(0)}px`;
    const rotateMid = `${randomBetween(-8, 10).toFixed(0)}deg`;
    const rotateEnd = `${randomBetween(-24, 28).toFixed(0)}deg`;

    flower.className = `flower-surprise__flower${isPetalOnly ? " flower-surprise__flower--petal" : ""}`;
    flower.style.setProperty("--x", `${randomBetween(8, 92).toFixed(1)}%`);
    flower.style.setProperty("--size", `${size.toFixed(0)}px`);
    flower.style.setProperty("--delay", `${delay}s`);
    flower.style.setProperty("--drift-x", driftX);
    flower.style.setProperty("--drift-y", driftY);
    flower.style.setProperty("--rotate-mid", rotateMid);
    flower.style.setProperty("--rotate-end", rotateEnd);
    flower.style.setProperty("--stem-tilt", `${randomBetween(-6, 8).toFixed(0)}deg`);
    flower.style.setProperty("--wind-duration", `${randomBetween(4.6, 6.8).toFixed(2)}s`);
    flower.style.setProperty("--petal", petalColors[index % petalColors.length]);
    elements.flowerSurprise.appendChild(flower);
  }

  window.setTimeout(() => {
    elements.flowerSurpriseButton.textContent = "Watch It Bloom Again";
  }, 600);

  window.setTimeout(() => {
    elements.flowerOverlayMessage.classList.remove("is-hidden");
  }, 1800);
}

function closeFlowerSurprise() {
  resetFlowerSurprise();
}

function resetFlowerSurprise() {
  elements.flowerOverlay.classList.add("is-hidden");
  elements.flowerOverlay.setAttribute("aria-hidden", "true");
  elements.flowerSurprise.classList.remove("is-active");
  elements.flowerSurprise.innerHTML = "";
  elements.flowerOverlayMessage.classList.add("is-hidden");
  elements.flowerSurpriseButton.textContent = APP_CONFIG.scenes[6].flowerSurpriseButton;
}

init();
