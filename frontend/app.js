const mockData = [
  {
    id: "snes",
    name: "Super Nintendo",
    roms: [
      {
        id: "smw",
        name: "Super Mario World (USA)",
        format: "SFC",
        size: "512 KB",
        coverTag: "MARIO WORLD",
        lastPlayed: "ontem",
      },
      {
        id: "metroid",
        name: "Super Metroid",
        format: "SFC",
        size: "3 MB",
        coverTag: "METROID",
        lastPlayed: "há 3 dias",
      },
      {
        id: "chrono",
        name: "Chrono Trigger",
        format: "SFC",
        size: "4 MB",
        coverTag: "CHRONO",
        lastPlayed: "há 1 semana",
      },
    ],
  },
  {
    id: "genesis",
    name: "Mega Drive",
    roms: [
      {
        id: "sonic2",
        name: "Sonic the Hedgehog 2",
        format: "BIN",
        size: "1 MB",
        coverTag: "SONIC 2",
        lastPlayed: "hoje",
      },
      {
        id: "streets2",
        name: "Streets of Rage 2",
        format: "BIN",
        size: "2 MB",
        coverTag: "RAGE 2",
        lastPlayed: "há 2 dias",
      },
      {
        id: "shinobi3",
        name: "Shinobi III",
        format: "MD",
        size: "2 MB",
        coverTag: "SHINOBI",
        lastPlayed: "há 6 dias",
      },
    ],
  },
  {
    id: "neogeo",
    name: "Neo Geo",
    roms: [
      {
        id: "kof98",
        name: "The King of Fighters '98",
        format: "ZIP",
        size: "78 MB",
        coverTag: "KOF 98",
        lastPlayed: "há 4 dias",
      },
      {
        id: "mslug3",
        name: "Metal Slug 3",
        format: "ZIP",
        size: "85 MB",
        coverTag: "MSLUG 3",
        lastPlayed: "há 9 dias",
      },
      {
        id: "samsho2",
        name: "Samurai Shodown II",
        format: "ZIP",
        size: "64 MB",
        coverTag: "SAMSHO II",
        lastPlayed: "há 12 dias",
      },
    ],
  },
  {
    id: "ps1",
    name: "PlayStation 1",
    roms: [
      {
        id: "re2",
        name: "Resident Evil 2",
        format: "CHD",
        size: "585 MB",
        coverTag: "RE2",
        lastPlayed: "há 5 dias",
      },
      {
        id: "mgs",
        name: "Metal Gear Solid",
        format: "CHD",
        size: "620 MB",
        coverTag: "MGS",
        lastPlayed: "há 2 semanas",
      },
    ],
  },
];

const state = {
  selectedSystemId: mockData[0].id,
  selectedRomId: null,
  query: "",
  liveCastOn: false,
};

const systemsList = document.getElementById("systemsList");
const romsList = document.getElementById("romsList");
const librarySubtitle = document.getElementById("librarySubtitle");
const searchInput = document.getElementById("searchInput");
const statusBar = document.getElementById("statusBar");
const liveChip = document.getElementById("liveChip");
const launchBtn = document.getElementById("launchBtn");
const streamBtn = document.getElementById("streamBtn");
const clockEl = document.getElementById("clock");

const gameTitle = document.getElementById("gameTitle");
const gameMeta = document.getElementById("gameMeta");
const coverLabel = document.getElementById("coverLabel");
const metaSystem = document.getElementById("metaSystem");
const metaFormat = document.getElementById("metaFormat");
const metaSize = document.getElementById("metaSize");
const metaLastPlayed = document.getElementById("metaLastPlayed");

function selectedSystem() {
  return mockData.find((s) => s.id === state.selectedSystemId) ?? mockData[0];
}

function filteredRoms() {
  const query = state.query.trim().toLowerCase();
  const list = selectedSystem().roms;
  if (!query) return list;
  return list.filter((rom) => rom.name.toLowerCase().includes(query));
}

function selectedRom() {
  return filteredRoms().find((r) => r.id === state.selectedRomId) ?? null;
}

function setStatus(message, level = "ok") {
  statusBar.textContent = message;
  statusBar.classList.remove("ok", "warn", "err");
  statusBar.classList.add(level);
}

function refreshClock() {
  const now = new Date();
  clockEl.textContent = now.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

function ensureRomSelection() {
  const list = filteredRoms();
  if (list.length === 0) {
    state.selectedRomId = null;
    return;
  }

  if (!state.selectedRomId || !list.some((r) => r.id === state.selectedRomId)) {
    state.selectedRomId = list[0].id;
  }
}

function renderSystems() {
  systemsList.innerHTML = "";
  mockData.forEach((system) => {
    const btn = document.createElement("button");
    btn.className = "system-btn";
    if (system.id === state.selectedSystemId) btn.classList.add("active");

    btn.innerHTML = `<strong>${system.name}</strong><span>${system.roms.length} ROMs</span>`;
    btn.addEventListener("click", () => {
      state.selectedSystemId = system.id;
      state.selectedRomId = null;
      ensureRomSelection();
      render();
      setStatus(`Sistema ativo: ${system.name}`, "ok");
    });

    systemsList.appendChild(btn);
  });
}

function renderRoms() {
  const system = selectedSystem();
  const list = filteredRoms();

  librarySubtitle.textContent = `${system.name} // ${list.length} resultado(s)`;

  romsList.innerHTML = "";
  if (list.length === 0) {
    const empty = document.createElement("div");
    empty.className = "rom-item";
    empty.innerHTML = `<strong>Nenhuma ROM encontrada</strong><div class="meta">Ajuste sua busca.</div>`;
    romsList.appendChild(empty);
    return;
  }

  list.forEach((rom) => {
    const item = document.createElement("button");
    item.type = "button";
    item.className = "rom-item";
    if (rom.id === state.selectedRomId) item.classList.add("active");

    item.innerHTML = `
      <div>
        <strong>${rom.name}</strong>
        <div class="meta">${rom.format} • ${rom.size}</div>
      </div>
      <div class="meta">${rom.lastPlayed}</div>
    `;

    item.addEventListener("click", () => {
      state.selectedRomId = rom.id;
      renderDetails();
      renderRoms();
      setStatus(`ROM selecionada: ${rom.name}`, "ok");
    });

    romsList.appendChild(item);
  });
}

function renderDetails() {
  const rom = selectedRom();
  const system = selectedSystem();

  if (!rom) {
    gameTitle.textContent = "Selecione um jogo";
    gameMeta.textContent = "Escolha uma ROM para ver detalhes e lançar.";
    coverLabel.textContent = "SEM CAPA";
    metaSystem.textContent = "-";
    metaFormat.textContent = "-";
    metaSize.textContent = "-";
    metaLastPlayed.textContent = "-";
    launchBtn.disabled = true;
    return;
  }

  gameTitle.textContent = rom.name;
  gameMeta.textContent = "MVP UI em modo mock. Pronto para conectar na API C.";
  coverLabel.textContent = rom.coverTag;
  metaSystem.textContent = system.name;
  metaFormat.textContent = rom.format;
  metaSize.textContent = rom.size;
  metaLastPlayed.textContent = rom.lastPlayed;
  launchBtn.disabled = false;
}

function renderLiveChip() {
  liveChip.textContent = `LIVE CAST: ${state.liveCastOn ? "ON" : "OFF"}`;
  liveChip.style.color = state.liveCastOn ? "var(--success)" : "var(--accent-2)";
}

function render() {
  ensureRomSelection();
  renderSystems();
  renderRoms();
  renderDetails();
  renderLiveChip();
}

function launchSelectedRom() {
  const rom = selectedRom();
  const system = selectedSystem();
  if (!rom) {
    setStatus("Selecione uma ROM antes de iniciar launch.", "warn");
    return;
  }

  setStatus(`Launch iniciado: ${system.name} -> ${rom.name}`, "warn");
  window.setTimeout(() => {
    setStatus(`Launch finalizado com sucesso: ${rom.name}`, "ok");
  }, 920);
}

function toggleLiveCast() {
  state.liveCastOn = !state.liveCastOn;
  renderLiveChip();
  setStatus(
    state.liveCastOn
      ? "Live Cast ativado (simulado)."
      : "Live Cast desativado (simulado).",
    "ok"
  );
}

launchBtn.addEventListener("click", launchSelectedRom);
streamBtn.addEventListener("click", toggleLiveCast);

searchInput.addEventListener("input", (event) => {
  state.query = event.target.value;
  state.selectedRomId = null;
  render();
});

document.addEventListener("keydown", (event) => {
  const targetTag = event.target.tagName.toLowerCase();
  const editing = targetTag === "input" || targetTag === "textarea";

  if (!editing && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Enter", "l", "L"].includes(event.key)) {
    event.preventDefault();
  }

  if (event.key === "Escape") {
    state.query = "";
    searchInput.value = "";
    render();
    setStatus("Busca limpa.", "ok");
    return;
  }

  if (event.key === "Enter" && !editing) {
    launchSelectedRom();
    return;
  }

  if ((event.key === "l" || event.key === "L") && !editing) {
    toggleLiveCast();
    return;
  }

  const romList = filteredRoms();
  const currentIndex = romList.findIndex((r) => r.id === state.selectedRomId);

  if (event.key === "ArrowDown" && !editing) {
    if (!romList.length) return;
    const nextIndex = currentIndex < romList.length - 1 ? currentIndex + 1 : 0;
    state.selectedRomId = romList[nextIndex].id;
    renderRoms();
    renderDetails();
    return;
  }

  if (event.key === "ArrowUp" && !editing) {
    if (!romList.length) return;
    const nextIndex = currentIndex > 0 ? currentIndex - 1 : romList.length - 1;
    state.selectedRomId = romList[nextIndex].id;
    renderRoms();
    renderDetails();
    return;
  }

  if (event.key === "ArrowRight" && !editing) {
    const currentSystemIndex = mockData.findIndex((s) => s.id === state.selectedSystemId);
    const next = (currentSystemIndex + 1) % mockData.length;
    state.selectedSystemId = mockData[next].id;
    state.selectedRomId = null;
    render();
    return;
  }

  if (event.key === "ArrowLeft" && !editing) {
    const currentSystemIndex = mockData.findIndex((s) => s.id === state.selectedSystemId);
    const next = (currentSystemIndex - 1 + mockData.length) % mockData.length;
    state.selectedSystemId = mockData[next].id;
    state.selectedRomId = null;
    render();
  }
});

refreshClock();
window.setInterval(refreshClock, 1000);
render();
setStatus("MVP UI pronto em modo mock. Próximo passo: plugar API C.", "ok");
