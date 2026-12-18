document.addEventListener("DOMContentLoaded", () => {
  const appShell = document.getElementById("appShell");
  const sidebar = document.getElementById("sidebar");
  const rightSection = document.getElementById("right-section");
  const drawerBackdrop = document.getElementById("drawerBackdrop");
  const ambientCover = document.getElementById("ambientCover");

  const heroCover = document.getElementById("heroCover");
  const heroTitle = document.getElementById("heroTitle");
  const heroArtist = document.getElementById("heroArtist");
  const heroPlayBtn = document.getElementById("heroPlayBtn");
  const heroQueueBtn = document.getElementById("heroQueueBtn");

  const playerTitle = document.getElementById("playerTitle");
  const playerArtist = document.getElementById("playerArtist");
  const playerCover = document.querySelector("#song_detail_container img");

  const playPauseBtn = document.getElementById("playPauseBtn");
  const playIcon = document.getElementById("playIcon");
  const pauseIcon = document.getElementById("pauseIcon");
  const nextBtn = document.getElementById("nextBtn");
  const prevBtn = document.getElementById("prevBtn");
  const shuffleBtn = document.getElementById("shuffleBtn");
  const repeatBtn = document.getElementById("repeatBtn");

  const songRange = document.getElementById("song_range");
  const currentTimeEl = document.getElementById("current-time");
  const totalDurationEl = document.getElementById("total-duration");

  const volumeRange = document.getElementById("volume_range");
  const muteBtn = document.getElementById("muteBtn");
  const volHighIcon = document.getElementById("volHighIcon");
  const volLowIcon = document.getElementById("volLowIcon");
  const volMuteIcon = document.getElementById("volMuteIcon");
  const fullscreenBtn = document.getElementById("fullscreenBtn");

  const trackListEl = document.getElementById("trackList");
  const trackCountLabel = document.getElementById("trackCountLabel");
  const queueContainer = document.getElementById("queue-container");
  const searchInput = document.getElementById("searchInput");
  const fileInput = document.getElementById("fileInput");
  const toastEl = document.getElementById("toast");

  const defaultCover =
    "https://filmfare.wwmindia.com/content/2021/jun/new-bollywood-songs-humraah-91623939760.jpg";

  const songs = [
    {
      title: "Humraah",
      artist: "Javed Mohsin, Dev Negi and Neha Kakkar",
      cover: defaultCover,
      src: "./audio/Humraah-Song.mp3",
      duration: "4:59",
    },
    {
      title: "Check It Out",
      artist: "Laddi Chahal, Parmish Verma",
      cover: "https://i.scdn.co/image/ab67616d0000b273f3735ea343894170c59668ce",
      src: "./audio/Check-It-Out.mp3",
      duration: "3:18",
    },
    {
      title: "Car Culture",
      artist: "Laddi Chahal, Parmish Verma",
      cover: "https://i.scdn.co/image/ab67616d0000b2732f1335676c1bbf7962ca3ece",
      src: "./audio/Car-Culture.mp3",
      duration: "2:54",
    },
  ];

  const audio = new Audio();
  let currentSongIndex = 0;
  let isPlaying = false;
  let isShuffle = false;
  let isRepeat = false;
  let lastVolume = 70;
  let activeRightTab = "queue";
  let queue = [];
  let recent = [];
  let toastTimer = null;

  /* ---------------- Toast ---------------- */
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-visible"), 2200);
  }

  /* ---------------- Time Format ---------------- */
  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  }

  /* ---------------- Load / Play / Pause ---------------- */
  function loadSong(index, addToRecent = true) {
    if (!songs[index]) return;
    currentSongIndex = index;
    const song = songs[index];

    audio.src = song.src;
    if (playerCover) playerCover.src = song.cover;
    if (playerTitle) playerTitle.textContent = song.title;
    if (playerArtist) playerArtist.textContent = song.artist;

    if (heroCover) heroCover.src = song.cover;
    if (heroTitle) heroTitle.textContent = song.title;
    if (heroArtist) heroArtist.textContent = song.artist;

    if (ambientCover) {
      ambientCover.style.backgroundImage = `url("${song.cover}")`;
    }

    if (addToRecent) {
      recent = [index, ...recent.filter((i) => i !== index)].slice(0, 10);
      if (activeRightTab === "recent") renderRightPanel();
    }

    renderTrackList(searchInput?.value || "");
  }

  function syncPlayButtons() {
    playIcon?.classList.toggle("hidden", isPlaying);
    pauseIcon?.classList.toggle("hidden", !isPlaying);
    if (heroPlayBtn) {
      heroPlayBtn.innerHTML = isPlaying
        ? `<i class="fa-solid fa-pause"></i><span>Pause</span>`
        : `<i class="fa-solid fa-play"></i><span>Play Now</span>`;
    }
  }

  function playSong() {
    audio
      .play()
      .then(() => {
        isPlaying = true;
        syncPlayButtons();
      })
      .catch(() => {
        isPlaying = false;
        syncPlayButtons();
        showToast("Audio file not found — try Import MP3");
      });
  }

  function pauseSong() {
    audio.pause();
    isPlaying = false;
    syncPlayButtons();
  }

  function togglePlay() {
    if (isPlaying) pauseSong();
    else playSong();
  }

  function nextSong() {
    let nextIdx;
    if (queue.length > 0) {
      nextIdx = queue.shift();
      renderRightPanel();
    } else if (isShuffle && songs.length > 1) {
      do {
        nextIdx = Math.floor(Math.random() * songs.length);
      } while (nextIdx === currentSongIndex);
    } else {
      nextIdx = (currentSongIndex + 1) % songs.length;
    }
    loadSong(nextIdx);
    playSong();
  }

  function prevSong() {
    if (audio.currentTime > 3) {
      audio.currentTime = 0;
      return;
    }
    const prevIdx = (currentSongIndex - 1 + songs.length) % songs.length;
    loadSong(prevIdx);
    playSong();
  }

  /* ---------------- Volume ---------------- */
  function setVolume(val) {
    const v = Math.max(0, Math.min(100, Number(val)));
    audio.volume = v / 100;
    if (volumeRange) volumeRange.value = String(v);
    if (v > 0) lastVolume = v;

    volMuteIcon?.classList.toggle("hidden", v !== 0);
    volLowIcon?.classList.toggle("hidden", !(v > 0 && v < 45));
    volHighIcon?.classList.toggle("hidden", v < 45);
  }

  /* ---------------- Render Tracklist ---------------- */
  function renderTrackList(filter = "") {
    if (!trackListEl) return;
    const q = filter.trim().toLowerCase();
    trackListEl.innerHTML = "";

    const matches = songs
      .map((song, idx) => ({ song, idx }))
      .filter(
        ({ song }) =>
          !q ||
          song.title.toLowerCase().includes(q) ||
          song.artist.toLowerCase().includes(q)
      );

    if (trackCountLabel) {
      trackCountLabel.textContent = `${matches.length} ${
        matches.length === 1 ? "track" : "tracks"
      }`;
    }

    matches.forEach(({ song, idx }, rowNum) => {
      const row = document.createElement("div");
      row.className = `track-row${idx === currentSongIndex ? " is-playing" : ""}`;

      row.innerHTML = `
        <span class="track-num">${
          idx === currentSongIndex
            ? `<i class="fa-solid fa-volume-high"></i>`
            : rowNum + 1
        }</span>
        <div class="track-info">
          <img src="${song.cover}" alt="${song.title}" />
          <div>
            <h4></h4>
            <p></p>
          </div>
        </div>
        <span class="track-dur">${song.duration || "--:--"}</span>
        <button type="button" class="icon-btn icon-btn--sm" title="Add to queue" aria-label="Add to queue">
          <i class="fa-solid fa-plus"></i>
        </button>
      `;

      row.querySelector("h4").textContent = song.title;
      row.querySelector("p").textContent = song.artist;

      row.addEventListener("click", (e) => {
        if (e.target.closest("button")) {
          queue.push(idx);
          renderRightPanel();
          showToast(`Queued "${song.title}"`);
          return;
        }
        loadSong(idx);
        playSong();
      });

      trackListEl.appendChild(row);
    });
  }

  /* ---------------- Render Queue / Recent Panel ---------------- */
  function renderRightPanel() {
    if (!queueContainer) return;
    queueContainer.innerHTML = "";
    const list = activeRightTab === "queue" ? queue : recent;

    if (list.length === 0) {
      queueContainer.innerHTML = `<div class="queue-empty">${
        activeRightTab === "queue"
          ? "Your queue is empty. Tap + on any track to queue it."
          : "No recently played songs yet."
      }</div>`;
      return;
    }

    list.forEach((songIdx, pos) => {
      const song = songs[songIdx];
      if (!song) return;
      const item = document.createElement("button");
      item.type = "button";
      item.className = "lib-card";
      item.innerHTML = `
        <img src="${song.cover}" alt="" />
        <div class="lib-meta">
          <h4></h4>
          <p></p>
        </div>
      `;
      item.querySelector("h4").textContent = song.title;
      item.querySelector("p").textContent = song.artist;
      item.addEventListener("click", () => {
        if (activeRightTab === "queue") queue.splice(pos, 1);
        loadSong(songIdx);
        playSong();
        renderRightPanel();
      });
      queueContainer.appendChild(item);
    });
  }

  /* ---------------- Drawers (Mobile / Tablet) ---------------- */
  function closeDrawers() {
    sidebar?.classList.remove("is-open");
    rightSection?.classList.remove("is-open");
    drawerBackdrop?.classList.remove("is-open");
  }

  document.getElementById("openSidebarBtn")?.addEventListener("click", () => {
    sidebar?.classList.add("is-open");
    drawerBackdrop?.classList.add("is-open");
  });

  document.getElementById("closeSidebarBtn")?.addEventListener("click", closeDrawers);
  drawerBackdrop?.addEventListener("click", closeDrawers);

  document.getElementById("toggleQueueBtn")?.addEventListener("click", () => {
    if (window.innerWidth <= 1120) {
      const open = rightSection?.classList.toggle("is-open");
      drawerBackdrop?.classList.toggle("is-open", Boolean(open));
    } else {
      appShell?.classList.toggle("queue-collapsed");
    }
  });

  document.getElementById("closeQueueBtn")?.addEventListener("click", () => {
    if (window.innerWidth <= 1120) closeDrawers();
    else appShell?.classList.add("queue-collapsed");
  });

  /* ---------------- Right Panel Tabs ---------------- */
  document.querySelectorAll("[data-right-tab]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeRightTab = btn.dataset.rightTab;
      document
        .querySelectorAll("[data-right-tab]")
        .forEach((b) => b.classList.toggle("is-active", b === btn));
      renderRightPanel();
    });
  });

 /* ---------------- Local Audio + Cover Import Modal ---------------- */
const importModalBackdrop = document.getElementById("importModalBackdrop");
const closeImportModalBtn = document.getElementById("closeImportModalBtn");
const cancelImportBtn = document.getElementById("cancelImportBtn");
const chooseAudioBtn = document.getElementById("chooseAudioBtn");
const chosenAudioLabel = document.getElementById("chosenAudioLabel");
const importCoverPreviewBox = document.getElementById("importCoverPreviewBox");
const importCoverPreview = document.getElementById("importCoverPreview");
const importCoverInput = document.getElementById("importCoverInput");
const importTitleInput = document.getElementById("importTitleInput");
const importArtistInput = document.getElementById("importArtistInput");
const confirmImportBtn = document.getElementById("confirmImportBtn");

let pendingAudioFile = null;
let pendingCoverUrl = null;

function resetImportModal() {
  pendingAudioFile = null;
  if (pendingCoverUrl) {
    URL.revokeObjectURL(pendingCoverUrl);
    pendingCoverUrl = null;
  }
  if (fileInput) fileInput.value = "";
  if (importCoverInput) importCoverInput.value = "";
  if (chosenAudioLabel) chosenAudioLabel.textContent = "Choose Audio File (MP3, WAV...)";
  if (importCoverPreview) importCoverPreview.src = defaultCover;
  if (importTitleInput) importTitleInput.value = "";
  if (importArtistInput) importArtistInput.value = "";
}

function openImportModal() {
  closeDrawers();
  importModalBackdrop?.classList.add("is-open");
  importModalBackdrop?.setAttribute("aria-hidden", "false");
}

function closeImportModal() {
  importModalBackdrop?.classList.remove("is-open");
  importModalBackdrop?.setAttribute("aria-hidden", "true");
  resetImportModal();
}

document.getElementById("importAudioBtn")?.addEventListener("click", openImportModal);
document.getElementById("addFilesIconBtn")?.addEventListener("click", openImportModal);
closeImportModalBtn?.addEventListener("click", closeImportModal);
cancelImportBtn?.addEventListener("click", closeImportModal);
importModalBackdrop?.addEventListener("click", (e) => {
  if (e.target === importModalBackdrop) closeImportModal();
});

chooseAudioBtn?.addEventListener("click", () => fileInput?.click());
importCoverPreviewBox?.addEventListener("click", () => importCoverInput?.click());

fileInput?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  pendingAudioFile = file;
  if (chosenAudioLabel) chosenAudioLabel.textContent = file.name;
  if (importTitleInput && !importTitleInput.value.trim()) {
    importTitleInput.value = file.name.replace(/\.[^/.]+$/, "");
  }
});

importCoverInput?.addEventListener("change", (e) => {
  const file = e.target.files?.[0];
  if (!file) return;
  if (pendingCoverUrl) URL.revokeObjectURL(pendingCoverUrl);
  pendingCoverUrl = URL.createObjectURL(file);
  if (importCoverPreview) importCoverPreview.src = pendingCoverUrl;
});

confirmImportBtn?.addEventListener("click", () => {
  if (!pendingAudioFile) {
    showToast("Please choose an audio file first");
    return;
  }

  const title =
    importTitleInput?.value.trim() ||
    pendingAudioFile.name.replace(/\.[^/.]+$/, "");
  const artist = importArtistInput?.value.trim() || "Local Audio";
  const coverUrl = pendingCoverUrl || defaultCover;

  // Prevent resetImportModal from revoking the cover now in use by the song
  pendingCoverUrl = null;

  songs.push({
    title,
    artist,
    cover: coverUrl,
    src: URL.createObjectURL(pendingAudioFile),
    duration: "--:--",
  });

  renderTrackList(searchInput?.value || "");
  loadSong(songs.length - 1);
  playSong();
  showToast(`Added "${title}"`);
  closeImportModal();
});

  /* ---------------- Events ---------------- */
  playPauseBtn?.addEventListener("click", togglePlay);
  heroPlayBtn?.addEventListener("click", togglePlay);
  heroQueueBtn?.addEventListener("click", () => {
    queue.push(currentSongIndex);
    renderRightPanel();
    showToast(`Queued "${songs[currentSongIndex].title}"`);
  });

  nextBtn?.addEventListener("click", nextSong);
  prevBtn?.addEventListener("click", prevSong);

  shuffleBtn?.addEventListener("click", () => {
    isShuffle = !isShuffle;
    shuffleBtn.classList.toggle("is-active", isShuffle);
    showToast(isShuffle ? "Shuffle on" : "Shuffle off");
  });

  repeatBtn?.addEventListener("click", () => {
    isRepeat = !isRepeat;
    repeatBtn.classList.toggle("is-active", isRepeat);
    showToast(isRepeat ? "Repeat on" : "Repeat off");
  });

  volumeRange?.addEventListener("input", (e) => setVolume(e.target.value));
  muteBtn?.addEventListener("click", () => {
    setVolume(audio.volume === 0 ? lastVolume || 70 : 0);
  });

  fullscreenBtn?.addEventListener("click", () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  audio.addEventListener("timeupdate", () => {
    if (!audio.duration) return;
    songRange.max = String(audio.duration);
    songRange.value = String(audio.currentTime);
    if (currentTimeEl) currentTimeEl.textContent = formatTime(audio.currentTime);
    if (totalDurationEl) totalDurationEl.textContent = formatTime(audio.duration);
  });

  audio.addEventListener("ended", () => {
    if (isRepeat) {
      audio.currentTime = 0;
      playSong();
    } else {
      nextSong();
    }
  });

  songRange?.addEventListener("input", (e) => {
    audio.currentTime = Number(e.target.value);
  });

  searchInput?.addEventListener("input", (e) => renderTrackList(e.target.value));
  document.getElementById("focusSearchBtn")?.addEventListener("click", () => {
    closeDrawers();
    searchInput?.focus();
  });

  document.querySelectorAll("[data-play-index]").forEach((card) => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.playIndex || 0);
      loadSong(idx % songs.length);
      playSong();
      closeDrawers();
    });
  });

  // Keyboard shortcuts
  document.addEventListener("keydown", (e) => {
    if (e.target.tagName === "INPUT" || e.target.tagName === "TEXTAREA") return;
    if (e.code === "Space") {
      e.preventDefault();
      togglePlay();
    } else if (e.key === "ArrowRight") {
      nextSong();
    } else if (e.key === "ArrowLeft") {
      prevSong();
    }
  });

  /* ---------------- Init ---------------- */
  setVolume(70);
  loadSong(0, false);
  renderTrackList();
  renderRightPanel();
});
