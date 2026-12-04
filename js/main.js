/* ==========================================================================
   GTA VI — LEONIDA & VICE CITY | ORTAK ETKİLEŞİMLİ JS DOSYASI
   ========================================================================== */

document.addEventListener("DOMContentLoaded", () => {
  initMobileNav();
  initThemeSwitcher();
  initToastSystem();
  initRadioWidget();
  initReleaseStatus();
  initCharactersPage();
  initMapPage();
  initVehiclesPage();
  initStoryTabs();
  initMediaPage();
});

/* --------------------------------------------------------------------------
   1. MOBİL MENÜ
   -------------------------------------------------------------------------- */
function initMobileNav() {
  const toggleBtn = document.getElementById("menuToggle");
  const navLinks = document.getElementById("navLinks");
  if (!toggleBtn || !navLinks) return;

  toggleBtn.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    toggleBtn.setAttribute("aria-expanded", String(isOpen));
  });
}

/* --------------------------------------------------------------------------
   2. CANLI NEON TEMA DEĞİŞTİRİCİ (Tüm 6 sayfada senkronize çalışır)
   -------------------------------------------------------------------------- */
function initThemeSwitcher() {
  const themes = [
    { id: "sunset", label: "Vice Sunset" },
    { id: "ocean", label: "Ocean Neon" },
    { id: "gold", label: "Miami Gold" }
  ];

  const savedTheme = localStorage.getItem("gta6_neon_theme") || "sunset";
  applyTheme(savedTheme);

  const btn = document.getElementById("themeSwitcher");
  if (!btn) return;

  updateThemeButtonLabel(btn, savedTheme, themes);

  btn.addEventListener("click", () => {
    const current = document.body.getAttribute("data-theme") || "sunset";
    const idx = themes.findIndex((t) => t.id === current);
    const next = themes[(idx + 1) % themes.length];
    applyTheme(next.id);
    localStorage.setItem("gta6_neon_theme", next.id);
    updateThemeButtonLabel(btn, next.id, themes);
    showToast(`Tema değiştirildi: ${next.label}`);
  });
}

function applyTheme(themeId) {
  if (themeId === "sunset") {
    document.body.removeAttribute("data-theme");
  } else {
    document.body.setAttribute("data-theme", themeId);
  }
}

function updateThemeButtonLabel(btn, themeId, themes) {
  const labelEl = btn.querySelector(".theme-name");
  const found = themes.find((t) => t.id === themeId);
  if (labelEl && found) {
    labelEl.textContent = found.label;
  }
}

/* --------------------------------------------------------------------------
   3. NEON BİLDİRİM (TOAST)
   -------------------------------------------------------------------------- */
let toastTimer = null;
function initToastSystem() {
  if (!document.getElementById("neonToast")) {
    const el = document.createElement("div");
    el.id = "neonToast";
    el.className = "toast";
    document.body.appendChild(el);
  }
}

function showToast(message) {
  const toast = document.getElementById("neonToast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toast.classList.remove("show");
  }, 2600);
}

/* --------------------------------------------------------------------------
   4. VICE CITY RADYO İSTASYONU (Web Audio API Canlı Ses Sentezleyici)
   -------------------------------------------------------------------------- */
function initRadioWidget() {
  const toggleBtn = document.getElementById("radioToggle");
  const nextBtn = document.getElementById("radioNext");
  const volumeSlider = document.getElementById("radioVolume");
  const stationName = document.getElementById("radioStation");
  const trackName = document.getElementById("radioTrack");
  const eqBars = document.getElementById("eqBars");

  if (!toggleBtn || !stationName || !trackName) return;

  const stations = [
    {
      station: "VICE FM 104.8",
      track: "Real Dimez — Neon Nights in Leonida",
      bpm: 118,
      wave: "triangle",
      bass: [110, 0, 110, 130.81, 146.83, 0, 164.81, 130.81],
      lead: [440, 523.25, 659.25, 587.33, 440, 659.25, 783.99, 659.25]
    },
    {
      station: "FLASHBACK 80s",
      track: "Ocean Drive Synthwave Mix",
      bpm: 108,
      wave: "sawtooth",
      bass: [82.41, 82.41, 98.0, 98.0, 110.0, 110.0, 98.0, 73.42],
      lead: [329.63, 392.0, 493.88, 659.25, 587.33, 493.88, 392.0, 440.0]
    },
    {
      station: "KEYS REGGAE 98.2",
      track: "Tropical Drift (Keys Edition)",
      bpm: 88,
      wave: "sine",
      bass: [98.0, 0, 123.47, 146.83, 0, 130.81, 110.0, 0],
      lead: [0, 392.0, 0, 493.88, 0, 440.0, 0, 349.23]
    },
    {
      station: "GELLHORN ROCK",
      track: "Highway Chase on Route 27",
      bpm: 132,
      wave: "square",
      bass: [73.42, 73.42, 87.31, 98.0, 73.42, 73.42, 110.0, 98.0],
      lead: [293.66, 349.23, 440.0, 392.0, 293.66, 523.25, 440.0, 349.23]
    }
  ];

  let currentIdx = 0;
  let playing = false;
  let audioCtx = null;
  let masterGain = null;
  let stepTimer = null;
  let step = 0;

  function ensureAudio() {
    const AudioContextClass = window.AudioContext || window.webkitAudioContext;
    if (!AudioContextClass) {
      showToast("Tarayıcınız Web Audio ses desteğini sağlamıyor.");
      return false;
    }
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
      masterGain = audioCtx.createGain();
      masterGain.gain.value = volumeSlider ? Number(volumeSlider.value) / 250 : 0.18;
      masterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === "suspended") {
      audioCtx.resume();
    }
    return true;
  }

  function playNote(freq, duration, waveType, gainLevel) {
    if (!audioCtx || !masterGain || !freq) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const filter = audioCtx.createBiquadFilter();
    const noteGain = audioCtx.createGain();

    osc.type = waveType;
    osc.frequency.setValueAtTime(freq, now);

    filter.type = "lowpass";
    filter.frequency.setValueAtTime(1600, now);

    noteGain.gain.setValueAtTime(0.001, now);
    noteGain.gain.exponentialRampToValueAtTime(gainLevel, now + 0.02);
    noteGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    filter.connect(noteGain);
    noteGain.connect(masterGain);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  function playKick() {
    if (!audioCtx || !masterGain) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(135, now);
    osc.frequency.exponentialRampToValueAtTime(42, now + 0.12);
    g.gain.setValueAtTime(0.45, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
    osc.connect(g);
    g.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  function playTuningStatic() {
    if (!audioCtx || !masterGain) return;
    const bufferSize = Math.floor(audioCtx.sampleRate * 0.14);
    const buffer = audioCtx.createBuffer(1, bufferSize, audioCtx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * 0.25;
    }
    const noise = audioCtx.createBufferSource();
    noise.buffer = buffer;
    const g = audioCtx.createGain();
    g.gain.setValueAtTime(0.25, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.01, audioCtx.currentTime + 0.14);
    noise.connect(g);
    g.connect(masterGain);
    noise.start();
  }

  function startLoop() {
    stopLoop();
    const st = stations[currentIdx];
    const stepMs = (60 / st.bpm / 2) * 1000;
    const stepSec = stepMs / 1000;

    const tick = () => {
      if (!playing) return;
      const active = stations[currentIdx];
      const idx = step % active.bass.length;
      if (idx % 2 === 0) playKick();
      playNote(active.bass[idx], stepSec * 0.9, "triangle", 0.36);
      playNote(active.lead[idx], stepSec * 0.8, active.wave, 0.22);
      step += 1;
    };

    tick();
    stepTimer = setInterval(tick, stepMs);
  }

  function stopLoop() {
    if (stepTimer) {
      clearInterval(stepTimer);
      stepTimer = null;
    }
  }

  const renderTrack = () => {
    stationName.textContent = stations[currentIdx].station;
    trackName.textContent = stations[currentIdx].track;
  };

  if (volumeSlider) {
    volumeSlider.addEventListener("input", () => {
      if (masterGain && audioCtx) {
        masterGain.gain.setValueAtTime(Number(volumeSlider.value) / 250, audioCtx.currentTime);
      }
    });
  }

  toggleBtn.addEventListener("click", () => {
    if (!playing && !ensureAudio()) return;
    playing = !playing;
    toggleBtn.textContent = playing ? "Durdur" : "Radyoyu Aç";
    if (eqBars) eqBars.classList.toggle("playing", playing);
    if (playing) {
      playTuningStatic();
      startLoop();
      showToast(`Çalıyor: ${stations[currentIdx].station}`);
    } else {
      stopLoop();
      showToast("Radyo duraklatıldı");
    }
  });

  if (nextBtn) {
    nextBtn.addEventListener("click", () => {
      if (!ensureAudio()) return;
      currentIdx = (currentIdx + 1) % stations.length;
      step = 0;
      renderTrack();
      playing = true;
      toggleBtn.textContent = "Durdur";
      if (eqBars) eqBars.classList.add("playing");
      playTuningStatic();
      startLoop();
      showToast(`İstasyon: ${stations[currentIdx].station}`);
    });
  }

  renderTrack();
}

/* --------------------------------------------------------------------------
   5. ÇIKIŞ DURUMU & CANLI SAYAÇ (Ana Sayfa)
   -------------------------------------------------------------------------- */
function initReleaseStatus() {
  const daysEl = document.getElementById("daysSinceLaunch");
  if (!daysEl) return;

  const launchDate = new Date("2026-11-19T00:00:00");
  const now = new Date();
  const diffDays = Math.max(0, Math.floor((now - launchDate) / (1000 * 60 * 60 * 24)));
  daysEl.textContent = `${diffDays} Gün`;
}

/* --------------------------------------------------------------------------
   6. KARAKTERLER SAYFASI (Filtreleme & Detay Vitrini)
   -------------------------------------------------------------------------- */
function initCharactersPage() {
  const grid = document.getElementById("characterGrid");
  if (!grid) return;

  const characters = [
    {
      id: "lucia",
      initials: "LC",
      name: "Lucia Caminos",
      role: "Ana Kahraman",
      category: "protagonist",
      region: "Vice City / Port Gellhorn",
      actor: "Manni L. Perez",
      quote: "Şans değil, hesaplanmış hamleler seni hayatta tutar.",
      bio: "Küçük yaşta babasından dövüşmeyi öğrenen Lucia, ailesini korumak için girdiği yolda Leonida Cezaevi'ne düştü. Şans ve zekice hamlelerle özgürlüğüne kavuştuktan sonra yüksek riskli bir yaşamın peşine düşer.",
      stats: { catisma: 92, surus: 84, strateji: 90 }
    },
    {
      id: "jason",
      initials: "JD",
      name: "Jason Duval",
      role: "Ana Kahraman",
      category: "protagonist",
      region: "Leonida Keys",
      actor: "Dylan Rourke",
      quote: "Tek istediğim sakin bir hayattı, ama Leonida buna izin vermiyor.",
      bio: "Dolandırıcıların arasında büyüyen Jason, sorunlu gençliğinden kaçmak için orduya katıldı. Ardından Leonida Keys'te yerel kaçakçılarla çalışmaya başladı. Lucia ile tanışması hayatının dönüm noktasıdır.",
      stats: { catisma: 90, surus: 94, strateji: 82 }
    },
    {
      id: "boobie",
      initials: "BI",
      name: "Boobie Ike",
      role: "Kulüp & Emlak Patronu",
      category: "ally",
      region: "Vice City",
      actor: "Vice City Efsanesi",
      quote: "Sokaklar beni büyüttü, şimdi şehrin ışıklarını ben yönetiyorum.",
      bio: "Eski bir sokak kurnazı olan Boobie Ike, bugün Vice City'nin en güçlü emlak yatırımcılarından, müzik yapımcılarından ve ünlü Jack of Hearts kulübünün sahibidir.",
      stats: { catisma: 70, surus: 75, strateji: 95 }
    },
    {
      id: "cal",
      initials: "CH",
      name: "Cal Hampton",
      role: "Teknoloji & İstihbarat Ortağı",
      category: "ally",
      region: "Leonida Keys",
      actor: "Brian'ın Ekibi",
      quote: "Sahil Güvenlik telsizlerini dinlemeden kapıdan dışarı adım atmam.",
      bio: "Jason'ın en yakın dostu ve Brian Heder'in ortağı. Paranoyak ve komplo teorilerine takıntılı olan Cal, zamanını Sahil Güvenlik frekanslarını dinleyerek ve şüpheli hareketleri izleyerek geçirir.",
      stats: { catisma: 58, surus: 68, strateji: 91 }
    },
    {
      id: "brian",
      initials: "BH",
      name: "Brian Heder",
      role: "Kıdemli Kaçakçı Patronu",
      category: "underworld",
      region: "Leonida Keys (Brian's Boat Works)",
      actor: "Keys Baronu",
      quote: "Teknelerim limandan çıktığında kimse soru sormaz.",
      bio: "Brian's Boat Works & Marina üzerinden faaliyet gösteren köklü bir Leonida Keys kaçakçısı. Saha işlerini çoğunlukla Jason ve Cal'a devreder.",
      stats: { catisma: 76, surus: 80, strateji: 93 }
    },
    {
      id: "raul",
      initials: "RB",
      name: "Raul Bautista",
      role: "Soygun Ekibi Lideri",
      category: "underworld",
      region: "Leonida Geneli",
      actor: "Profesyonel Soyguncu",
      quote: "Büyük vurgunlar küçük hesaplarla yapılmaz.",
      bio: "Leonida genelinde yüksek riskli soygunlar ve organize operasyonlar yöneten, soğukkanlı ve deneyimli bir suç figürü.",
      stats: { catisma: 88, surus: 86, strateji: 89 }
    },
    {
      id: "realdimez",
      initials: "RD",
      name: "Real Dimez (Bae-Luxe & Roxy)",
      role: "Müzik & Sosyal Medya İkilisi",
      category: "culture",
      region: "Vice City Gece Hayatı",
      actor: "Vice City İkonları",
      quote: "Vice City'nin ritmi bizden sorulur!",
      bio: "Boobie Ike'ın müzik çevresiyle bağlantılı olan Bae-Luxe ve Roxy ikilisi, Vice City'nin canlı kulüp kültürünü ve viral sahnesini temsil ediyor.",
      stats: { catisma: 45, surus: 78, strateji: 85 }
    }
  ];

  const spotlightName = document.getElementById("spotlightName");
  const spotlightRole = document.getElementById("spotlightRole");
  const spotlightBio = document.getElementById("spotlightBio");
  const spotlightQuote = document.getElementById("spotlightQuote");
  const spotlightRegion = document.getElementById("spotlightRegion");
  const statCombat = document.getElementById("statCombat");
  const statDrive = document.getElementById("statDrive");
  const statStrat = document.getElementById("statStrat");

  let activeFilter = "all";
  let selectedId = "lucia";

  function updateSpotlight(char) {
    selectedId = char.id;
    if (spotlightName) spotlightName.textContent = char.name;
    if (spotlightRole) spotlightRole.textContent = `${char.role} • ${char.actor}`;
    if (spotlightBio) spotlightBio.textContent = char.bio;
    if (spotlightQuote) spotlightQuote.textContent = `“${char.quote}”`;
    if (spotlightRegion) spotlightRegion.textContent = char.region;
    if (statCombat) statCombat.style.width = `${char.stats.catisma}%`;
    if (statDrive) statDrive.style.width = `${char.stats.surus}%`;
    if (statStrat) statStrat.style.width = `${char.stats.strateji}%`;
  }

  function renderCards() {
    const filtered = activeFilter === "all"
      ? characters
      : characters.filter((c) => c.category === activeFilter);

    grid.innerHTML = filtered.map((char) => `
      <article class="card char-card ${char.id === selectedId ? "selected" : ""}" data-char-id="${char.id}" tabindex="0">
        <div class="char-avatar">${char.initials}</div>
        <span class="tag ${char.category === "protagonist" ? "tag-pink" : "tag-gold"}">${char.role}</span>
        <h3 style="margin: 0.75rem 0 0.45rem;">${char.name}</h3>
        <p style="color: var(--text-soft); font-size: 0.93rem;">${char.bio}</p>
        <p style="margin-top: 0.85rem; font-size: 0.82rem; color: var(--accent-2); font-weight: 700;">Bölge: ${char.region}</p>
      </article>
    `).join("");

    grid.querySelectorAll(".char-card").forEach((card) => {
      card.addEventListener("click", () => {
        const found = characters.find((c) => c.id === card.dataset.charId);
        if (found) {
          updateSpotlight(found);
          renderCards();
          showToast(`${found.name} dosyası açıldı`);
        }
      });
    });
  }

  document.querySelectorAll("[data-char-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-char-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeFilter = btn.dataset.charFilter;
      renderCards();
    });
  });

  updateSpotlight(characters[0]);
  renderCards();
}

/* --------------------------------------------------------------------------
   7. HARİTA SAYFASI (İnteraktif Leonida Bölgeleri)
   -------------------------------------------------------------------------- */
function initMapPage() {
  const titleEl = document.getElementById("regionTitle");
  if (!titleEl) return;

  const regions = {
    vicecity: {
      name: "Vice City",
      tag: "Neon Metropol",
      climate: "Tropikal & Nemli",
      danger: "Çok Yüksek",
      transport: "Süper Sporlar & Yatlar",
      landmarks: "Ocean View Hotel, Ocean Drive, Jack of Hearts Kulübü",
      desc: "Leonida'nın neon ışıklarla parlayan kalbi. Art Deco oteller, palmiyeli bulvarlar, gökdelenler ve gece kulüpleriyle 2020'lerin modern Miami atmosferini sunar."
    },
    keys: {
      name: "Leonida Keys",
      tag: "Tropik Ada Zinciri",
      climate: "Güneşli Ada Rüzgarı",
      danger: "Orta - Yüksek",
      transport: "Sürat Tekneleri & Deniz Uçakları",
      landmarks: "Brian's Boat Works & Marina, Yedi Mil Köprüsü Benzeri Geçitler",
      desc: "Anakara güneyine uzanan turkuaz sularla çevrili ada zinciri. Jason Duval ve Brian Heder'in kaçakçılık rotalarının merkezi."
    },
    grassrivers: {
      name: "Grassrivers",
      tag: "Vahşi Bataklık & Sulak Alan",
      climate: "Sıcak & Bataklık Sisi",
      danger: "Yüksek (Vahşi Yaşam)",
      transport: "Hava Botları (Airboat) & Kanolar",
      landmarks: "Çamurlu Kanallar, Gizli Bataklık İskeleleri",
      desc: "Everglades'ten esinlenen dev sulak alanlar. Timsahlar, mangrov ormanları, çamurlu patikalar ve hava botlarıyla gizli kaçış yolları barındırır."
    },
    gellhorn: {
      name: "Port Gellhorn",
      tag: "Unutulmuş Sahil & Liman",
      climate: "Endüstriyel Kıyı",
      danger: "Yüksek (Polis Takibi)",
      transport: "Muscle Araçlar & Kamyonlar",
      landmarks: "Starlet Motel, Gellhorn International, Terk Edilmiş AVM'ler",
      desc: "Leonida'nın 'unutulmuş kıyısı'. Ucuz moteller, kargo limanları, boş dükkanlar ve yüksek hızlı otoyol kovalamacalarıyla tanınır."
    },
    ambrosia: {
      name: "Ambrosia",
      tag: "Endüstriyel & Kırsal Kalp",
      climate: "İç Kesim Sıcağı",
      danger: "Orta (Çete Bölgesi)",
      transport: "Arazi Motosikletleri & Pikaplar",
      landmarks: "Allied Crystal Şeker Rafinerisi, Final Chapter Çete Alanı",
      desc: "Şeker rafinerisi ve tarım arazilerinin yer aldığı, motosiklet çetelerinin hüküm sürdüğü sert kırsal bölge."
    },
    kalaga: {
      name: "Mount Kalaga Ulusal Parkı",
      tag: "Kuzey Vahşi Doğası",
      climate: "Serin Orman & Kanyon",
      danger: "Orta",
      transport: "Dağ Bisikleti, Kano & 4x4",
      landmarks: "Kalaga Kanyonları, Nehir Parkurları, Kamp Alanları",
      desc: "Haritanın kuzeyindeki engebeli dağlık ve ormanlık alan. Kano, dağ bisikleti ve doğa aktiviteleri için mükemmel bir kaçış noktasıdır."
    }
  };

  const tagEl = document.getElementById("regionTag");
  const descEl = document.getElementById("regionDesc");
  const climateEl = document.getElementById("regionClimate");
  const dangerEl = document.getElementById("regionDanger");
  const transportEl = document.getElementById("regionTransport");
  const landmarksEl = document.getElementById("regionLandmarks");

  function selectRegion(key) {
    const r = regions[key];
    if (!r) return;
    titleEl.textContent = r.name;
    if (tagEl) tagEl.textContent = r.tag;
    if (descEl) descEl.textContent = r.desc;
    if (climateEl) climateEl.textContent = r.climate;
    if (dangerEl) dangerEl.textContent = r.danger;
    if (transportEl) transportEl.textContent = r.transport;
    if (landmarksEl) landmarksEl.textContent = r.landmarks;

    document.querySelectorAll("[data-region]").forEach((el) => {
      el.classList.toggle("active", el.dataset.region === key);
    });
  }

  document.querySelectorAll("[data-region]").forEach((el) => {
    el.addEventListener("click", () => {
      selectRegion(el.dataset.region);
      showToast(`Bölge seçildi: ${regions[el.dataset.region].name}`);
    });
  });

  selectRegion("vicecity");
}

/* --------------------------------------------------------------------------
   8. ARAÇLAR SAYFASI (Arama, Filtre & Kayıt/Yakıt Hesaplayıcı)
   -------------------------------------------------------------------------- */
function initVehiclesPage() {
  const grid = document.getElementById("vehicleGrid");
  if (!grid) return;

  const vehicles = [
    {
      name: "Grotti Cheetah Classic ('95)",
      type: "super",
      typeLabel: "Klasik Süper",
      speed: 94,
      handling: 89,
      fuel: "72 L",
      regFee: "$4.800",
      desc: "Vice City bulvarlarının efsanevi ikonu. Açılır farları ve yüksek son hızıyla gece kovalamacalarının yıldızı."
    },
    {
      name: "Bravado Banshee VI",
      type: "super",
      typeLabel: "Spor Coupe",
      speed: 92,
      handling: 87,
      fuel: "68 L",
      regFee: "$3.900",
      desc: "Yenilenmiş aerodinamik gövdesi ve Pay 'n' Spray modifikasyon seçenekleriyle Leonida otoyollarının vazgeçilmezi."
    },
    {
      name: "Truffade Thrax",
      type: "super",
      typeLabel: "Hiper Otomobil",
      speed: 98,
      handling: 93,
      fuel: "80 L",
      regFee: "$9.500",
      desc: "Yüksek güvenlikli alarm ve takip sistemine sahip üst düzey hiper araç. Çalmak için ileri seviye anahtar kopyalama gerekir."
    },
    {
      name: "Vapid Ganado",
      type: "muscle",
      typeLabel: "Klasik Muscle",
      speed: 82,
      handling: 76,
      fuel: "78 L",
      regFee: "$1.450",
      desc: "Jason Duval ile özdeşleşen retro Amerikan kası. Port Gellhorn'un tozlu yollarında sağlam tork üretir."
    },
    {
      name: "Progen Emerus",
      type: "super",
      typeLabel: "Pist Hiper",
      speed: 97,
      handling: 96,
      fuel: "75 L",
      regFee: "$8.900",
      desc: "Keskin viraj kabiliyeti ve yüksek yere basma gücüyle şehir içi kaçışlarda polisleri çaresiz bırakır."
    },
    {
      name: "Grassrivers Airboat",
      type: "sea",
      typeLabel: "Bataklık Hava Botu",
      speed: 74,
      handling: 82,
      fuel: "60 L",
      regFee: "$1.200",
      desc: "Sığ bataklık sularında ve çamurlu sazlıklarda yüksek hızla ilerleyebilen özel pervaneli tekne."
    },
    {
      name: "Dodo Classic Seaplane",
      type: "air",
      typeLabel: "Deniz Uçağı",
      speed: 85,
      handling: 79,
      fuel: "140 L",
      regFee: "$6.200",
      desc: "Leonida Keys adaları arasında suya iniş yapabilen ikonik pervaneli hafif uçak."
    },
    {
      name: "Kalaga Trail Dirt Bike",
      type: "muscle",
      typeLabel: "Arazi Motosikleti",
      speed: 84,
      handling: 95,
      fuel: "22 L",
      regFee: "$850",
      desc: "Mount Kalaga kanyonları ve Ambrosia çamur parkurları için çevik arazi motosikleti."
    }
  ];

  const searchEl = document.getElementById("vehicleSearch");
  let activeType = "all";

  function renderVehicles() {
    const q = (searchEl ? searchEl.value : "").trim().toLowerCase();
    const list = vehicles.filter((v) => {
      const matchType = activeType === "all" || v.type === activeType;
      const matchQuery = v.name.toLowerCase().includes(q) || v.desc.toLowerCase().includes(q);
      return matchType && matchQuery;
    });

    if (list.length === 0) {
      grid.innerHTML = `<div class="card"><p>Aradığınız kritere uygun araç bulunamadı.</p></div>`;
      return;
    }

    grid.innerHTML = list.map((v) => `
      <article class="card">
        <span class="tag">${v.typeLabel}</span>
        <h3 style="margin: 0.7rem 0 0.45rem;">${v.name}</h3>
        <p style="color: var(--text-soft); font-size: 0.92rem;">${v.desc}</p>
        <ul class="spec-list">
          <li><span>Maksimum Hız</span><strong>${v.speed} / 100</strong></li>
          <li><span>Yol Tutuşu</span><strong>${v.handling} / 100</strong></li>
          <li><span>Yakıt Deposu</span><strong>${v.fuel}</strong></li>
          <li><span>Yasal Kayıt Ücreti</span><strong style="color: var(--neon-gold);">${v.regFee}</strong></li>
        </ul>
      </article>
    `).join("");
  }

  document.querySelectorAll("[data-vehicle-filter]").forEach((btn) => {
    btn.addEventListener("click", () => {
      document.querySelectorAll("[data-vehicle-filter]").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeType = btn.dataset.vehicleFilter;
      renderVehicles();
    });
  });

  if (searchEl) {
    searchEl.addEventListener("input", renderVehicles);
  }

  // Yakıt & Kayıt Simülatörü
  const simSelect = document.getElementById("simVehicleClass");
  const simFuelRange = document.getElementById("simFuelRange");
  const simFuelText = document.getElementById("simFuelText");
  const simResult = document.getElementById("simResult");

  if (simSelect && simFuelRange && simResult) {
    const updateSim = () => {
      const baseFee = Number(simSelect.value);
      const missingFuel = 100 - Number(simFuelRange.value);
      const fuelCost = missingFuel * 3;
      const refuelSec = Math.max(1, Math.round((missingFuel / 100) * 10));
      if (simFuelText) simFuelText.textContent = `%${simFuelRange.value}`;
      simResult.innerHTML = `
        <strong>Tahmini Kayıt Masrafı:</strong> $${baseFee.toLocaleString("tr-TR")} &nbsp;|&nbsp;
        <strong>Yakıt Dolumu:</strong> $${fuelCost} (~${refuelSec} sn)
      `;
    };
    simSelect.addEventListener("change", updateSim);
    simFuelRange.addEventListener("input", updateSim);
    updateSim();
  }

  renderVehicles();
}

/* --------------------------------------------------------------------------
   9. HİKAYE & MEKANİKLER SEKMELERİ
   -------------------------------------------------------------------------- */
function initStoryTabs() {
  const tabs = document.querySelectorAll("[data-mechanic-tab]");
  const panels = document.querySelectorAll("[data-mechanic-panel]");
  if (!tabs.length) return;

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      const target = tab.dataset.mechanicTab;
      tabs.forEach((t) => t.classList.remove("active"));
      tab.classList.add("active");
      panels.forEach((p) => {
        p.style.display = p.dataset.mechanicPanel === target ? "block" : "none";
      });
    });
  });
}

/* --------------------------------------------------------------------------
   10. MEDYA GALERİSİ, AKORDİYON SSS & BÜLTEN FORMU
   -------------------------------------------------------------------------- */
function initMediaPage() {
  // Lightbox Modal
  const modal = document.getElementById("lightboxModal");
  const modalImg = document.getElementById("modalImg");
  const modalTitle = document.getElementById("modalTitle");
  const modalDesc = document.getElementById("modalDesc");
  const modalClose = document.getElementById("modalClose");

  if (modal && modalImg) {
    document.querySelectorAll(".gallery-card").forEach((card) => {
      card.addEventListener("click", () => {
        modalImg.src = card.dataset.img;
        modalImg.alt = card.dataset.title;
        if (modalTitle) modalTitle.textContent = card.dataset.title;
        if (modalDesc) modalDesc.textContent = card.dataset.desc;
        modal.classList.add("open");
      });
    });

    const closeModal = () => modal.classList.remove("open");
    if (modalClose) modalClose.addEventListener("click", closeModal);
    modal.addEventListener("click", (e) => {
      if (e.target === modal) closeModal();
    });
  }

  // Akordiyon SSS
  document.querySelectorAll(".accordion-trigger").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = btn.closest(".accordion-item");
      const isOpen = item.classList.toggle("open");
      const icon = btn.querySelector("span");
      if (icon) icon.textContent = isOpen ? "−" : "+";
    });
  });

  // VIP Kulüp Formu
  const form = document.getElementById("vipForm");
  if (form) {
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const nameInput = document.getElementById("vipName");
      const emailInput = document.getElementById("vipEmail");
      const name = nameInput ? nameInput.value.trim() : "";
      const email = emailInput ? emailInput.value.trim() : "";

      if (name.length < 2 || !email.includes("@")) {
        showToast("Lütfen geçerli bir isim ve e-posta girin.");
        return;
      }

      form.reset();
      showToast(`Hoş geldin ${name}! Vice City VIP listesine eklendin.`);
    });
  }
}
