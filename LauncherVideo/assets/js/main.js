const username = "GenshinVideo";
const repo = "Hyacinthia";
const branch = "main";

const archiveBasePath = "LauncherVideo/archive";
const gamesJsonUrl = "assets/data/games.json";
const lastCheckUrl = `https://raw.githubusercontent.com/${username}/${repo}/${branch}/LauncherVideo/last_check.json`;

// 除外したいゲームIDを指定（例: "5TIVvvcwtM"）
const excludedGameIds = new Set([
  "5TIVvvcwtM"
]);

let games = [];

function slugifyId(gameId) {
  return String(gameId)
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, "-");
}

async function loadGamesConfig() {
  let mapping = {};

  try {
    const res = await fetch(gamesJsonUrl, { cache: "no-store" });
    if (res.ok) {
      const json = await res.json();
      if (json && typeof json === "object") {
        mapping = json;
      }
    }
  } catch (err) {
    console.warn("Failed to load games.json, falling back to archive folders:", err);
  }

  let archiveDirs = [];
  try {
    const apiUrl = `https://api.github.com/repos/${username}/${repo}/contents/${archiveBasePath}?ref=${branch}`;
    const res = await fetch(apiUrl);
    if (res.ok) {
      const entries = await res.json();
      if (Array.isArray(entries)) {
        archiveDirs = entries
          .filter(item => item.type === "dir")
          .map(item => item.name);
      }
    }
  } catch (err) {
    console.warn("Failed to list archive directories:", err);
  }

  const orderedIds = [
    ...Object.keys(mapping),
    ...archiveDirs.filter(id => !Object.prototype.hasOwnProperty.call(mapping, id))
  ].filter(gameId => !excludedGameIds.has(gameId));

  games = orderedIds.map(gameId => {
    const meta = mapping[gameId] || {};
    const name = (typeof meta.name === "string" && meta.name.trim()) ? meta.name.trim() : gameId;
    const nameEn = (typeof meta.nameEn === "string" && meta.nameEn.trim()) ? meta.nameEn.trim() : name;

    return {
      id: slugifyId(gameId),
      gameId,
      name,
      nameEn,
      path: `${archiveBasePath}/${gameId}`
    };
  });

  return games;
}

function createNavigation() {
  const nav = document.querySelector(".game-nav");
  if (!nav) return;

  nav.innerHTML = "";

  games.forEach(game => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = game.name;
    button.dataset.path = game.path;

    button.addEventListener("click", () => {
      window.location.hash = game.path;
    });

    nav.appendChild(button);
  });
}

function updateGameNavigation(path) {
  const buttons = document.querySelectorAll(".game-nav button");
  buttons.forEach(button => {
    button.classList.toggle("active", button.dataset.path === path);
  });
}

function updateGameTheme(game) {
  if (!game) {
    document.body.removeAttribute("data-game");
    return;
  }
  document.body.dataset.game = game.id;
}

function createGameHero(game) {
  const hero = document.createElement("div");
  hero.className = "game-hero";

  hero.innerHTML = `
    <div class="game-label">${game.nameEn}</div>
    <h1 class="game-title">${game.name}</h1>
    <p class="game-description">HoYoverse Launcher Video Archive</p>
  `;

  return hero;
}

async function handleRoute() {
  const path = decodeURIComponent(window.location.hash.slice(1));
  const gallery = document.getElementById("gallery");
  if (!gallery) return;

  const game = games.find(item => item.path === path);

  if (!game) {
    gallery.classList.remove("loading", "error");
    gallery.innerHTML = `
      <div class="game-hero">
        <div class="game-label">HYV LAUNCHER VIDEO</div>
        <h1 class="game-title">Select a Game</h1>
        <p class="game-description">
          Select a game from the navigation above.
        </p>
      </div>
    `;

    updateGameNavigation("");
    updateGameTheme(null);
    return;
  }

  updateGameNavigation(game.path);
  updateGameTheme(game);

  gallery.innerHTML = "";
  gallery.classList.remove("error");
  gallery.classList.add("loading");

  const loading = document.createElement("div");
  loading.className = "loading-indicator";
  loading.textContent = "Loading videos...";
  gallery.appendChild(loading);

  const apiUrl = `https://api.github.com/repos/${username}/${repo}/contents/${game.path}?ref=${branch}`;

  try {
    const res = await fetch(apiUrl);
    if (!res.ok) {
      throw new Error(`GitHub API error: ${res.status}`);
    }
    const files = await res.json();

    let officialUrls = [];
    try {
      const stateRes = await fetch(lastCheckUrl, { cache: "no-store" });
      if (stateRes.ok) {
        const state = await stateRes.json();
        officialUrls = state?.[game.gameId]?.video_urls || [];
      }
    } catch (_) {
      officialUrls = [];
    }

    const groups = {};
    const orderedFiles = Array.isArray(files) ? [...files].reverse() : [];

    orderedFiles.forEach(file => {
      if (file.type !== "file") return;
      const match = file.name.match(/^(.*)\.([^.]+)$/);
      if (!match) return;

      const [, base, ext] = match;
      if (!groups[base]) {
        groups[base] = [];
      }
      groups[base].push({ ext, file });
    });

    gallery.classList.remove("loading");
    gallery.innerHTML = "";
    gallery.appendChild(createGameHero(game));

    let videoCount = 0;

    for (const base in groups) {
      const formats = groups[base];

      const videoFile = formats.find(
        f => ["webm", "mp4"].includes(f.ext.toLowerCase())
      );
      if (!videoFile) continue;

      const thumbnailFile = formats.find(
        f => ["jpg", "jpeg", "png", "webp"].includes(f.ext.toLowerCase())
      );

      const videoUrl = `https://cdn.jsdelivr.net/gh/${username}/${repo}@${branch}/${game.path}/${videoFile.file.name}`;
      const thumbnailUrl = thumbnailFile
        ? `https://raw.githubusercontent.com/${username}/${repo}/${branch}/${game.path}/${thumbnailFile.file.name}`
        : "";

      const card = document.createElement("div");
      card.className = "video-card";

      const video = document.createElement("video");
      video.src = videoUrl;
      video.preload = "metadata";
      if (thumbnailUrl) {
        video.poster = thumbnailUrl;
      }
      video.controls = false;
      video.muted = true;
      video.playsInline = true;
      video.loop = true;

      const downloads = document.createElement("div");
      downloads.className = "downloads";

      formats.forEach(({ ext, file }) => {
        const lowerExt = ext.toLowerCase();
        if (!["webm", "mp4"].includes(lowerExt)) return;

        const link = document.createElement("a");
        link.href = `https://raw.githubusercontent.com/${username}/${repo}/${branch}/${game.path}/${file.name}`;
        link.download = file.name;
        link.textContent = lowerExt.toUpperCase();
        downloads.appendChild(link);
      });

      const videoUrlWithoutDate = videoFile.file.name
        .replace(/^\d{8}_/, "")
        .replace(/\.mp4$/i, ".webm");

      const officialUrl = officialUrls.find(url => url.endsWith("/" + videoUrlWithoutDate));
      if (officialUrl) {
        const link = document.createElement("a");
        link.href = officialUrl;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "OFFICIAL";
        downloads.appendChild(link);
      }

      card.appendChild(video);
      card.appendChild(downloads);
      gallery.appendChild(card);

      videoCount++;
    }

    if (videoCount === 0) {
      const empty = document.createElement("div");
      empty.className = "gallery error";
      empty.textContent = "No video files found.";
      gallery.appendChild(empty);
      return;
    }

    setupVideoObserver();
  } catch (err) {
    gallery.classList.remove("loading");
    gallery.classList.add("error");

    gallery.innerHTML = "";
    gallery.appendChild(createGameHero(game));

    const error = document.createElement("div");
    error.className = "gallery error";
    error.textContent = "Error loading videos.";
    gallery.appendChild(error);

    console.error(err);
  }
}

function setupVideoObserver() {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        const video = entry.target;

        if (entry.isIntersecting) {
          if (video.readyState >= 4) {
            video.play().catch(() => {});
          } else {
            const onCanPlayThrough = () => {
              video.play().catch(() => {});
              video.removeEventListener("canplaythrough", onCanPlayThrough);
            };
            video.addEventListener("canplaythrough", onCanPlayThrough);
          }
        } else {
          video.pause();
        }
      });
    },
    { threshold: 0.6 }
  );

  document.querySelectorAll("video").forEach(video => {
    observer.observe(video);
  });
}

document.addEventListener("click", e => {
  if (e.target.tagName !== "VIDEO") return;

  const video = e.target;
  video.controls = !video.controls;

  if (video.controls) {
    clearTimeout(video._hideControlsTimeout);
    video._hideControlsTimeout = setTimeout(() => {
      video.controls = false;
    }, 4000);
  }
});

window.addEventListener("hashchange", handleRoute);

window.addEventListener("load", async () => {
  await loadGamesConfig();
  createNavigation();
  await handleRoute();
});