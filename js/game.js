/**
 * Neon Arrow Escape - Main Game Controller
 */

const Game = {
  canvas: null,
  ctx: null,
  
  // Game States
  state: "menu", // "menu" | "levels" | "playing"
  mode: "campaign", // "campaign" | "infinite"
  
  // Active Level Data
  currentLevelIndex: 0,
  gridSize: 3,
  parMoves: 0,
  movesCount: 0,
  timerInterval: null,
  secondsElapsed: 0,
  
  // Grid board representation
  grid: [],
  animatingArrow: null, // Lock to one moving arrow at a time for puzzle clarity
  
  // High scores & completion state
  levelRecords: {}, // { levelId: { completed: true, moves: X, stars: Y } }

  // Canvas visual sizing
  cellSize: 0,
  gridOffsetX: 0,
  gridOffsetY: 0,
  padding: 40,
  
  // Visual effects
  shakeDuration: 0,
  shakeIntensity: 0,
  backgroundStars: [],
  
  // Colors mapped to directions for high-contrast neon aesthetics
  dirColors: {
    "U": "#ff007f", // Neon Pink
    "D": "#00f0ff", // Neon Cyan
    "L": "#ffe600", // Neon Yellow
    "R": "#39ff14"  // Neon Green
  },

  isCellPlayable(r, c) {
    const level = this.mode === "campaign" ? LevelGenerator.campaignLevels[this.currentLevelIndex] : null;
    if (level && level.layout === "triangle") {
      const minR = Math.floor(c / 2);
      const maxR = this.gridSize - 1 - Math.floor(c / 2);
      return r >= minR && r <= maxR;
    }
    return true; // Default square layout
  },

  init() {
    // Validate all campaign levels are mathematically solvable
    LevelGenerator.validateCampaignLevels();

    // Load theme setting from storage
    const savedTheme = localStorage.getItem("neon_arrow_theme");
    if (savedTheme === "light") {
      document.body.classList.add("light-theme");
    }

    this.canvas = document.getElementById("game-canvas");
    if (!this.canvas) return;
    this.ctx = this.canvas.getContext("2d");
    
    // Set up responsive canvas sizing
    this.resizeCanvas();
    window.addEventListener("resize", () => this.resizeCanvas());
    
    // Set up starfield background
    this.initBackgroundStars();
    
    // Bind Event Listeners
    this.bindEvents();
    
    // Load high scores and settings from storage
    this.loadUserData();
    
    // Start loop
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  },

  loadUserData() {
    const saved = localStorage.getItem("neon_arrow_records");
    if (saved) {
      try {
        this.levelRecords = JSON.parse(saved);
      } catch (e) {
        console.error("Error loading level records:", e);
      }
    }
  },

  saveUserData() {
    localStorage.setItem("neon_arrow_records", JSON.stringify(this.levelRecords));
  },

  initBackgroundStars() {
    this.backgroundStars = [];
    const count = 60;
    for (let i = 0; i < count; i++) {
      this.backgroundStars.push({
        x: Math.random() * this.canvas.width,
        y: Math.random() * this.canvas.height,
        size: Math.random() * 1.5 + 0.5,
        speed: Math.random() * 0.3 + 0.1,
        color: Math.random() > 0.5 ? "rgba(0, 240, 255, 0.4)" : "rgba(189, 0, 255, 0.4)"
      });
    }
  },

  resizeCanvas() {
    const container = this.canvas.parentElement;
    const size = Math.min(container.clientWidth, container.clientHeight, 500);
    
    const sizeChanged = size !== this.canvas.width && size > 0;
    
    this.canvas.width = size;
    this.canvas.height = size;
    
    this.updateGridMetrics();
    
    if (sizeChanged) {
      this.initBackgroundStars();
    }
  },

  updateGridMetrics() {
    const availableWidth = this.canvas.width - this.padding * 2;
    this.cellSize = availableWidth / this.gridSize;
    this.gridOffsetX = this.padding;
    this.gridOffsetY = this.padding;
  },

  bindEvents() {
    // Menu navigation
    document.getElementById("btn-campaign").addEventListener("click", () => {
      NeonAudio.init();
      NeonAudio.playTap();
      this.changeState("levels");
      this.renderLevelGrid();
    });
    
    document.getElementById("btn-infinite").addEventListener("click", () => {
      NeonAudio.init();
      NeonAudio.playTap();
      document.getElementById("modal-infinite-setup").classList.add("active");
    });

    document.getElementById("btn-how-to").addEventListener("click", () => {
      NeonAudio.init();
      NeonAudio.playTap();
      document.getElementById("modal-how-to").classList.add("active");
    });

    document.getElementById("btn-close-how-to").addEventListener("click", () => {
      NeonAudio.playTap();
      document.getElementById("modal-how-to").classList.remove("active");
    });
    
    document.getElementById("btn-levels-back").addEventListener("click", () => {
      NeonAudio.playTap();
      this.changeState("menu");
    });

    document.getElementById("btn-game-back").addEventListener("click", () => {
      NeonAudio.playTap();
      if (this.mode === "campaign") {
        this.changeState("levels");
        this.renderLevelGrid();
      } else {
        this.changeState("menu");
      }
    });

    document.getElementById("btn-game-restart").addEventListener("click", () => {
      NeonAudio.playTap();
      this.restartLevel();
    });

    document.getElementById("btn-game-hint").addEventListener("click", () => {
      NeonAudio.playTap();
      this.showHint();
    });

    document.getElementById("btn-theme-toggle").addEventListener("click", () => {
      NeonAudio.playTap();
      this.toggleTheme();
    });

    // Sound toggle
    document.getElementById("btn-audio-toggle").addEventListener("click", () => {
      NeonAudio.toggleMute();
    });

    // Infinite Mode Configuration
    document.getElementById("btn-infinite-cancel").addEventListener("click", () => {
      NeonAudio.playTap();
      document.getElementById("modal-infinite-setup").classList.remove("active");
    });

    const gridButtons = document.querySelectorAll(".btn-grid-size");
    gridButtons.forEach(btn => {
      btn.addEventListener("click", () => {
        NeonAudio.playTap();
        gridButtons.forEach(b => b.classList.remove("selected"));
        btn.classList.add("selected");
      });
    });

    document.getElementById("btn-infinite-start").addEventListener("click", () => {
      NeonAudio.playTap();
      document.getElementById("modal-infinite-setup").classList.remove("active");
      
      const selectedBtn = document.querySelector(".btn-grid-size.selected");
      const size = parseInt(selectedBtn.getAttribute("data-size"));
      
      this.startInfiniteGame(size);
    });

    // Victory Screen navigation
    document.getElementById("btn-victory-menu").addEventListener("click", () => {
      NeonAudio.playTap();
      document.getElementById("modal-victory").classList.remove("active");
      if (this.mode === "campaign") {
        this.changeState("levels");
        this.renderLevelGrid();
      } else {
        this.changeState("menu");
      }
    });

    document.getElementById("btn-victory-next").addEventListener("click", () => {
      NeonAudio.playTap();
      document.getElementById("modal-victory").classList.remove("active");
      
      if (this.mode === "campaign") {
        const nextIndex = this.currentLevelIndex + 1;
        if (nextIndex < LevelGenerator.campaignLevels.length) {
          this.loadCampaignLevel(nextIndex);
        } else {
          // Campaign completed! Back to levels
          this.changeState("levels");
          this.renderLevelGrid();
        }
      } else {
        // Infinite mode next - regenerate with same size
        this.startInfiniteGame(this.gridSize);
      }
    });

    // Canvas Tap/Click Input detection
    this.canvas.addEventListener("mousedown", (e) => this.handleCanvasClick(e));
    this.canvas.addEventListener("touchstart", (e) => {
      e.preventDefault();
      const touch = e.touches[0];
      this.handleCanvasClick(touch);
    }, { passive: false });
  },

  changeState(newState) {
    this.state = newState;
    
    // Update active screen visibility
    document.querySelectorAll(".screen").forEach(screen => {
      screen.classList.remove("active");
    });
    
    if (newState === "menu") {
      document.getElementById("screen-menu").classList.add("active");
      NeonAudio.startMusic();
    } else if (newState === "levels") {
      document.getElementById("screen-levels").classList.add("active");
      NeonAudio.startMusic();
    } else if (newState === "playing") {
      document.getElementById("screen-game").classList.add("active");
      NeonAudio.startMusic();
      this.resizeCanvas();
    }
  },

  renderLevelGrid() {
    const gridEl = document.getElementById("levels-grid");
    gridEl.innerHTML = "";
    
    LevelGenerator.campaignLevels.forEach((level, index) => {
      const card = document.createElement("div");
      card.className = "level-card";
      
      const record = this.levelRecords[level.id];
      const isLocked = index > 0 && !this.levelRecords[LevelGenerator.campaignLevels[index - 1].id]?.completed;
      
      if (isLocked) {
        card.classList.add("locked");
        card.innerHTML = `
          <div class="level-num">🔒</div>
          <div class="level-record">Level ${level.id}</div>
        `;
      } else {
        let recordText = "Moves: --";
        let starsHtml = "";
        
        if (record && record.completed) {
          card.classList.add("completed");
          recordText = `Record: ${record.moves}`;
          starsHtml = '<span class="level-stars">';
          for (let s = 0; s < 3; s++) {
            starsHtml += s < record.stars ? "&#9733;" : "&#9734;";
          }
          starsHtml += '</span>';
        }
        
        card.innerHTML = `
          <div class="level-num">${level.id}</div>
          <div class="level-record">${recordText}</div>
          ${starsHtml}
        `;
        
        card.addEventListener("click", () => {
          NeonAudio.playTap();
          this.loadCampaignLevel(index);
        });
      }
      
      gridEl.appendChild(card);
    });
  },

  // --- GAME INITIALIZATION ---

  loadCampaignLevel(index) {
    this.mode = "campaign";
    this.currentLevelIndex = index;
    const level = LevelGenerator.campaignLevels[index];
    this.gridSize = level.size;
    this.parMoves = level.par;
    
    document.getElementById("hud-level-name").innerText = `Level ${level.id}: ${level.name}`;
    
    this.setupGrid(level.blocks);
    this.startGameplay();
  },

  startInfiniteGame(size) {
    this.mode = "infinite";
    this.gridSize = size;
    
    let difficultyName = "Easy";
    if (size === 4) difficultyName = "Medium";
    else if (size === 5) difficultyName = "Hard";
    else if (size === 6) difficultyName = "Master";
    
    document.getElementById("hud-level-name").innerText = `Infinite ${size}x${size} (${difficultyName})`;
    
    const randomLevel = LevelGenerator.generateInfiniteLevel(size);
    this.parMoves = randomLevel.par;
    
    this.setupGrid(randomLevel.blocks);
    this.startGameplay();
  },

  setupGrid(blocksList) {
    this.grid = Array(this.gridSize).fill(null).map(() => Array(this.gridSize).fill(null));
    this.animatingArrow = null;
    this.movesCount = 0;
    this.secondsElapsed = 0;
    ParticleSystem.clear();
    
    this.updateGridMetrics();
    
    let arrowIdCounter = 0;
    const isLight = document.body.classList.contains("light-theme");
    
    blocksList.forEach(b => {
      if (b.type === "block") {
        this.grid[b.r][b.c] = { type: "block" };
      } else {
        const arrowId = `arrow_${arrowIdCounter++}`;
        const cells = b.cells;
        if (!cells || cells.length === 0) return;
        
        // Setup escape fullPath for rendering. Starts with path from tail to head.
        const fullPath = [...cells].reverse();
        
        // Append straight exit coordinates going off-screen from head cell in dir
        const head = cells[0];
        let dr = 0, dc = 0;
        if (b.dir === "U") dr = -1;
        else if (b.dir === "D") dr = 1;
        else if (b.dir === "L") dc = -1;
        else if (b.dir === "R") dc = 1;
        
        const extraSteps = this.gridSize + cells.length + 5;
        for (let i = 1; i <= extraSteps; i++) {
          fullPath.push({
            r: head.r + dr * i,
            c: head.c + dc * i
          });
        }
        
        const arrowObj = {
          id: arrowId,
          type: "arrow",
          dir: b.dir,
          len: cells.length,
          cells: cells,
          fullPath: fullPath,
          color: isLight ? "#1e293b" : this.dirColors[b.dir],
          progress: 0, // Float slide index along fullPath
          animState: "idle", // "idle" | "sliding" | "wiggling"
          slideVelocity: 0,
          isHighlighted: false,
          highlightTimer: 0
        };
        
        // Map grid coordinates to point to arrowObj
        cells.forEach(cell => {
          this.grid[cell.r][cell.c] = arrowObj;
        });
      }
    });
  },

  startGameplay() {
    this.changeState("playing");
    this.updateHUD();
    
    // StartTimer
    if (this.timerInterval) clearInterval(this.timerInterval);
    this.timerInterval = setInterval(() => {
      this.secondsElapsed++;
      this.updateHUD();
    }, 1000);
  },

  restartLevel() {
    if (this.mode === "campaign") {
      this.loadCampaignLevel(this.currentLevelIndex);
    } else {
      // For infinite restart, load the same generated setup (needs to keep backup, or just regenerate. Let's regenerate for infinite)
      this.startInfiniteGame(this.gridSize);
    }
  },

  updateHUD() {
    document.getElementById("hud-moves").innerText = this.movesCount;
    
    const minutes = Math.floor(this.secondsElapsed / 60);
    const seconds = this.secondsElapsed % 60;
    document.getElementById("hud-time").innerText = 
      `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  },

  // --- INPUT HANDLER ---

  handleCanvasClick(e) {
    if (this.state !== "playing" || this.animatingArrow) return;
    
    const rect = this.canvas.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // Find clicked cell
    const c = Math.floor((clickX - this.gridOffsetX) / this.cellSize);
    const r = Math.floor((clickY - this.gridOffsetY) / this.cellSize);
    
    if (r >= 0 && r < this.gridSize && c >= 0 && c < this.gridSize) {
      if (!this.isCellPlayable(r, c)) return;
      const item = this.grid[r][c];
      if (item && item.type === "arrow" && item.animState === "idle") {
        this.triggerArrowEscape(item);
      }
    }
  },

  // --- COLLISION PHYSICS & MOVEMENT ---

  triggerArrowEscape(arrow) {
    this.animatingArrow = arrow;
    this.movesCount++;
    this.updateHUD();
    NeonAudio.playTap();
    
    // Clear highlight when clicked
    arrow.isHighlighted = false;
    arrow.highlightTimer = 0;
    
    const head = arrow.cells[0];
    const dir = arrow.dir;
    let dr = 0, dc = 0;
    if (dir === "U") dr = -1;
    else if (dir === "D") dr = 1;
    else if (dir === "L") dc = -1;
    else if (dir === "R") dc = 1;

    if (dr === 0 && dc === 0) {
      this.animatingArrow = null;
      return;
    }

    let curR = head.r + dr;
    let curC = head.c + dc;
    let blocked = false;
    let stopR = head.r;
    let stopC = head.c;

    // Slide along direction checking for blocks/arrows
    while (curR >= 0 && curR < this.gridSize && curC >= 0 && curC < this.gridSize) {
      const item = this.grid[curR][curC];
      // Blocked if the cell is occupied by a DIFFERENT block
      if (item !== null && item !== arrow) {
        blocked = true;
        stopR = curR;
        stopC = curC;
        break;
      }
      curR += dr;
      curC += dc;
    }

    if (blocked) {
      // Blocked -> shake/wiggle in place along its track direction
      arrow.animState = "wiggling";
      arrow.wiggleTime = 0.25; // 250ms duration
      arrow.isEscape = false;
      
      // Screen shake and collision sound
      this.shakeScreen(6, 2.5);
      NeonAudio.playCollision();
      
      // Spawn collision burst at the contact border
      const pixelX = this.gridOffsetX + (stopC - dc * 0.5) * this.cellSize;
      const pixelY = this.gridOffsetY + (stopR - dr * 0.5) * this.cellSize;
      ParticleSystem.spawnCollisionBurst(pixelX, pixelY, arrow.color);
    } else {
      // Path is clear, escape!
      arrow.animState = "sliding";
      arrow.slideVelocity = 15.0; // Cells per second
      arrow.isEscape = true;
    }
  },

  shakeScreen(duration, intensity) {
    this.shakeDuration = duration;
    this.shakeIntensity = intensity;
  },

  // --- CORE GAME LOOP ---

  loop(timestamp) {
    const dt = (timestamp - this.lastTime) / 1000;
    this.lastTime = timestamp;
    
    this.update(dt);
    this.draw();
    
    requestAnimationFrame((t) => this.loop(t));
  },

  update(dt) {
    // 1. Update particles
    ParticleSystem.update();
    
    // 2. Update starfield
    for (const star of this.backgroundStars) {
      star.y += star.speed;
      if (star.y > this.canvas.height) {
        star.y = 0;
        star.x = Math.random() * this.canvas.width;
      }
    }
    
    // 3. Update active arrow movement animation
    if (this.animatingArrow) {
      const arrow = this.animatingArrow;
      
      if (arrow.animState === "sliding") {
        // Increment visual progress along fullPath
        arrow.progress += arrow.slideVelocity * dt;
        
        // Draw trailing particles from the TAIL of the sliding block
        const tailCoord = this.getInterpolatedPathCoord(arrow.fullPath, arrow.progress);
        const pixelX = this.gridOffsetX + (tailCoord.c + 0.5) * this.cellSize;
        const pixelY = this.gridOffsetY + (tailCoord.r + 0.5) * this.cellSize;
        ParticleSystem.spawnEscapeJet(pixelX, pixelY, arrow.dir, arrow.color);

        if (arrow.progress >= arrow.len) {
          // Slide animation complete (entire body is off-board)
          arrow.progress = arrow.len;
          
          if (arrow.isEscape) {
            const head = arrow.cells[0];
            const spawnX = this.gridOffsetX + (head.c + 0.5) * this.cellSize;
            const spawnY = this.gridOffsetY + (head.r + 0.5) * this.cellSize;
            
            ParticleSystem.spawnSuccessBurst(spawnX, spawnY, arrow.color);
            NeonAudio.playEscape();
            
            // Delete all references from the grid
            arrow.cells.forEach(cell => {
              this.grid[cell.r][cell.c] = null;
            });
            this.animatingArrow = null;
            
            this.checkVictoryCondition();
          }
        }
      } else if (arrow.animState === "wiggling") {
        arrow.wiggleTime -= dt;
        if (arrow.wiggleTime <= 0) {
          arrow.animState = "idle";
          arrow.progress = 0;
          this.animatingArrow = null;
        } else {
          // Vibrate progress along its track coordinate indices
          arrow.progress = Math.sin(arrow.wiggleTime * 60) * 0.08;
        }
      }
    }

    // 4. Update arrow highlights
    for (let r = 0; r < this.gridSize; r++) {
      for (let c = 0; c < this.gridSize; c++) {
        const item = this.grid[r] ? this.grid[r][c] : null;
        if (item && item.type === "arrow" && item.highlightTimer > 0) {
          item.highlightTimer -= dt;
          if (item.highlightTimer <= 0) {
            item.isHighlighted = false;
          }
        }
      }
    }
  },

  getInterpolatedPathCoord(path, progress) {
    const idx = Math.floor(progress);
    if (idx >= path.length - 1) return path[path.length - 1];
    const frac = progress - idx;
    const p1 = path[idx];
    const p2 = path[idx + 1];
    return {
      r: p1.r + (p2.r - p1.r) * frac,
      c: p1.c + (p2.c - p1.c) * frac
    };
  },

  checkVictoryCondition() {
    let arrowsLeft = false;
    for (let r = 0; r < this.gridSize; r++) {
      for (let c = 0; c < this.gridSize; c++) {
        const item = this.grid[r][c];
        if (item && item.type === "arrow") {
          arrowsLeft = true;
          break;
        }
      }
      if (arrowsLeft) break;
    }
    
    if (!arrowsLeft) {
      this.handleVictory();
    }
  },

  handleVictory() {
    if (this.timerInterval) clearInterval(this.timerInterval);
    NeonAudio.playVictory();
    
    // Calculate Stars
    let stars = 1;
    if (this.movesCount <= this.parMoves) {
      stars = 3;
    } else if (this.movesCount <= this.parMoves + Math.floor(this.gridSize / 2)) {
      stars = 2;
    }
    
    // Save records for campaign
    if (this.mode === "campaign") {
      const level = LevelGenerator.campaignLevels[this.currentLevelIndex];
      const record = this.levelRecords[level.id] || { completed: false, moves: Infinity, stars: 0 };
      
      const newMoves = Math.min(record.moves, this.movesCount);
      const newStars = Math.max(record.stars, stars);
      
      this.levelRecords[level.id] = {
        completed: true,
        moves: newMoves,
        stars: newStars
      };
      
      this.saveUserData();
    }
    
    // Populate overlay modals
    document.getElementById("victory-level").innerText = 
      this.mode === "campaign" ? `Campaign ${this.currentLevelIndex + 1}` : "Infinite Mode";
    document.getElementById("victory-moves").innerText = this.movesCount;
    document.getElementById("victory-par").innerText = this.parMoves;
    
    const minutes = Math.floor(this.secondsElapsed / 60);
    const seconds = this.secondsElapsed % 60;
    document.getElementById("victory-time").innerText = 
      `${minutes}:${seconds.toString().padStart(2, '0')}`;
    
    // Setup Stars rendering
    const starSpans = document.querySelectorAll("#victory-stars .star");
    starSpans.forEach((span, i) => {
      if (i < stars) {
        span.classList.add("active");
      } else {
        span.classList.remove("active");
      }
    });

    // Toggle Next level button visibility if campaign is finished
    const btnNext = document.getElementById("btn-victory-next");
    if (this.mode === "campaign" && this.currentLevelIndex >= LevelGenerator.campaignLevels.length - 1) {
      btnNext.innerText = "Finish Campaign";
    } else {
      btnNext.innerText = "Next Level";
    }
    
    // Delay victory modal popup slightly for beautiful timing
    setTimeout(() => {
      document.getElementById("modal-victory").classList.add("active");
    }, 600);
  },

  // --- DRAWING RENDER ENGINE ---

  draw() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
    
    this.ctx.save();
    
    // Apply screen shake translation if active
    if (this.shakeDuration > 0) {
      const dx = (Math.random() - 0.5) * this.shakeIntensity;
      const dy = (Math.random() - 0.5) * this.shakeIntensity;
      this.ctx.translate(dx, dy);
      this.shakeDuration--;
    }
    
    // 1. Draw Starfield
    this.drawStarfield();
    
    // 2. Draw Glow Board Background grid
    this.drawGridBoard();
    
    // 3. Draw Grid Blocks & Arrows
    this.drawGridItems();
    
    // 4. Draw Particles on top
    ParticleSystem.draw(this.ctx);
    
    this.ctx.restore();
  },

  drawStarfield() {
    this.ctx.save();
    for (const star of this.backgroundStars) {
      this.ctx.fillStyle = star.color;
      this.ctx.beginPath();
      this.ctx.arc(star.x, star.y, star.size, 0, Math.PI * 2);
      this.ctx.fill();
    }
    this.ctx.restore();
  },

  drawGridBoard() {
    const size = this.gridSize;
    const s = this.cellSize;
    const ox = this.gridOffsetX;
    const oy = this.gridOffsetY;
    const isLight = document.body.classList.contains("light-theme");
    
    this.ctx.save();
    
    // Draw cells (subtle dots only, no borders)
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!this.isCellPlayable(r, c)) continue;
        
        // Draw small dot inside empty playable cells
        if (!this.grid[r] || !this.grid[r][c]) {
          this.ctx.fillStyle = isLight ? "rgba(15, 23, 42, 0.15)" : "rgba(255, 255, 255, 0.12)";
          this.ctx.beginPath();
          this.ctx.arc(ox + (c + 0.5) * s, oy + (r + 0.5) * s, 2, 0, Math.PI * 2);
          this.ctx.fill();
        }
      }
    }
    this.ctx.restore();
  },

  drawGridItems() {
    const s = this.cellSize;
    const ox = this.gridOffsetX;
    const oy = this.gridOffsetY;
    const isLight = document.body.classList.contains("light-theme");
    
    // Track already drawn arrow IDs so we don't draw body segments multiple times
    const drawnArrowIds = new Set();
    
    for (let r = 0; r < this.gridSize; r++) {
      for (let c = 0; c < this.gridSize; c++) {
        const item = this.grid[r] ? this.grid[r][c] : null;
        if (!item) continue;
        
        if (item.type === "block") {
          // Draw Neon Obstacle block
          this.ctx.save();
          const pad = s * 0.12;
          const x = ox + c * s + pad;
          const y = oy + r * s + pad;
          const w = s - pad * 2;
          
          if (isLight) {
            this.ctx.shadowBlur = 0;
            this.ctx.strokeStyle = "#475569";
            this.ctx.fillStyle = "rgba(71, 85, 105, 0.08)";
            this.ctx.lineWidth = 2.5;
          } else {
            this.ctx.shadowBlur = 10;
            this.ctx.shadowColor = "#ff007f";
            this.ctx.strokeStyle = "#ff007f";
            this.ctx.fillStyle = "rgba(255, 0, 127, 0.12)";
            this.ctx.lineWidth = 2.5;
          }
          
          this.ctx.fillRect(x, y, w, w);
          this.ctx.strokeRect(x, y, w, w);
          
          // Draw inner crossing Lines (Tech hazard pattern)
          this.ctx.shadowBlur = 0;
          this.ctx.strokeStyle = isLight ? "rgba(71, 85, 105, 0.3)" : "rgba(255, 0, 127, 0.4)";
          this.ctx.lineWidth = 1.5;
          this.ctx.beginPath();
          this.ctx.moveTo(x + 4, y + 4);
          this.ctx.lineTo(x + w - 4, y + w - 4);
          this.ctx.moveTo(x + w - 4, y + 4);
          this.ctx.lineTo(x + 4, y + w - 4);
          this.ctx.stroke();
          
          this.ctx.restore();
        } else if (item.type === "arrow" && !drawnArrowIds.has(item.id)) {
          drawnArrowIds.add(item.id);
          this.drawNeonArrow(item);
        }
      }
    }
  },

  drawNeonArrow(arrow) {
    const s = this.cellSize;
    const ox = this.gridOffsetX;
    const oy = this.gridOffsetY;
    const isLight = document.body.classList.contains("light-theme");
    
    // Choose active highlight color (flash red on wiggling)
    let color = arrow.color;
    if (arrow.animState !== "idle" || arrow.isHighlighted) {
      color = isLight ? "#ff4b3e" : "#ff3366"; // Coral-red in light, neon hot-pink/red in dark
    } else if (arrow.animState === "wiggling") {
      const flash = Math.floor(arrow.wiggleTime * 20) % 2 === 0;
      color = flash ? (isLight ? "#ff4b3e" : "#ff3366") : arrow.color;
    }

    this.ctx.save();
    
    // 1. Draw Pulsing Highlight Background Circle on the Head Cell
    if (arrow.isHighlighted && arrow.highlightTimer > 0) {
      const scale = 1.0 + Math.sin(arrow.highlightTimer * 12) * 0.12;
      const head = arrow.cells[0];
      const hx = ox + (head.c + 0.5) * s;
      const hy = oy + (head.r + 0.5) * s;
      
      this.ctx.save();
      if (isLight) {
        this.ctx.shadowBlur = 0;
        this.ctx.strokeStyle = "rgba(255, 75, 62, 0.4)";
      } else {
        this.ctx.shadowBlur = 15;
        this.ctx.shadowColor = "#ff3366";
        this.ctx.strokeStyle = "rgba(255, 51, 102, 0.5)";
      }
      this.ctx.lineWidth = 2.5;
      this.ctx.beginPath();
      this.ctx.arc(hx, hy, s * (0.38 * scale), 0, Math.PI * 2);
      this.ctx.stroke();
      this.ctx.restore();
    }

    let bodyScale = 1.0;
    if (arrow.isHighlighted && arrow.highlightTimer > 0) {
      bodyScale = 1.0 + Math.sin(arrow.highlightTimer * 12) * 0.04;
    }

    // 2. Draw Sleek Solid Body Line
    if (arrow.len > 1) {
      this.ctx.save();
      
      // Trace path from tail to head
      this.ctx.beginPath();
      for (let i = 0; i < arrow.len; i++) {
        const coord = this.getInterpolatedPathCoord(arrow.fullPath, i + arrow.progress);
        const px = ox + (coord.c + 0.5) * s;
        const py = oy + (coord.r + 0.5) * s;
        if (i === 0) this.ctx.moveTo(px, py);
        else this.ctx.lineTo(px, py);
      }
      
      const bodyWidth = s * 0.16 * bodyScale;
      
      if (isLight) {
        this.ctx.shadowBlur = 0;
      } else {
        this.ctx.shadowBlur = 8;
        this.ctx.shadowColor = color;
      }
      this.ctx.strokeStyle = color;
      this.ctx.lineWidth = bodyWidth;
      this.ctx.lineCap = "round";
      this.ctx.lineJoin = "round";
      this.ctx.stroke();
      
      this.ctx.restore();
    }
    
    // 3. Draw Rotated Solid Triangle Head Pointer
    const headCoord = this.getInterpolatedPathCoord(arrow.fullPath, (arrow.len - 1) + arrow.progress);
    const hx = ox + (headCoord.c + 0.5) * s;
    const hy = oy + (headCoord.r + 0.5) * s;
    
    this.ctx.save();
    this.ctx.translate(hx, hy);
    
    let angle = 0;
    if (arrow.dir === "U") angle = 0;
    else if (arrow.dir === "R") angle = Math.PI / 2;
    else if (arrow.dir === "D") angle = Math.PI;
    else if (arrow.dir === "L") angle = -Math.PI / 2;
    this.ctx.rotate(angle);
    
    // Pulse Head if Highlighted
    if (arrow.isHighlighted && arrow.highlightTimer > 0) {
      const scale = 1.0 + Math.sin(arrow.highlightTimer * 12) * 0.12;
      this.ctx.scale(scale, scale);
    }
    
    if (isLight) {
      this.ctx.shadowBlur = 0;
    } else {
      this.ctx.shadowBlur = arrow.animState === "sliding" ? 15 : 8;
      this.ctx.shadowColor = color;
    }
    this.ctx.fillStyle = color;
    this.ctx.strokeStyle = color;
    this.ctx.lineWidth = 1.5;
    this.ctx.lineJoin = "round";
    
    const arrowWidth = s * 0.32;
    const arrowHeight = s * 0.35;
    
    this.ctx.beginPath();
    this.ctx.moveTo(0, -arrowHeight / 2);
    this.ctx.lineTo(arrowWidth / 2, arrowHeight / 2);
    this.ctx.lineTo(-arrowWidth / 2, arrowHeight / 2);
    this.ctx.closePath();
    this.ctx.fill();
    this.ctx.stroke();

    this.ctx.restore();
    this.ctx.restore();
  },

  showHint() {
    if (this.state !== "playing" || this.animatingArrow) return;
    
    let nextMove = null;
    
    if (this.gridSize > 6) {
      // Fast greedy search for large levels to prevent hangs
      for (let r = 0; r < this.gridSize; r++) {
        for (let c = 0; c < this.gridSize; c++) {
          if (!this.isCellPlayable(r, c)) continue;
          const item = this.grid[r][c];
          if (item && item.type === "arrow" && item.animState === "idle") {
            if (this.canArrowEscapeGreedy(item)) {
              nextMove = item;
              break;
            }
          }
        }
        if (nextMove) break;
      }
    } else {
      // Precise DFS solver for smaller grids
      const solution = LevelGenerator.solveGrid(this.grid, this.gridSize);
      if (solution && solution.length > 0) {
        const nextMoveItem = solution[0];
        nextMove = this.grid[nextMoveItem.cells[0].r][nextMoveItem.cells[0].c];
      }
    }
    
    if (nextMove) {
      nextMove.isHighlighted = true;
      nextMove.highlightTimer = 1.5; // Highlight for 1.5s
    }
  },

  canArrowEscapeGreedy(arrow) {
    const head = arrow.cells[0];
    let dr = 0, dc = 0;
    if (arrow.dir === "U") dr = -1;
    else if (arrow.dir === "D") dr = 1;
    else if (arrow.dir === "L") dc = -1;
    else if (arrow.dir === "R") dc = 1;
    
    if (dr === 0 && dc === 0) return false;

    let curR = head.r + dr;
    let curC = head.c + dc;
    
    while (curR >= 0 && curR < this.gridSize && curC >= 0 && curC < this.gridSize) {
      const item = this.grid[curR][curC];
      if (item !== null && item !== arrow) {
        return false;
      }
      curR += dr;
      curC += dc;
    }
    return true;
  },

  /**
   * Helper: Interpolates a 2D coordinate at float index `idx` along a path array
   */
  getInterpolatedPathCoord(path, idx) {
    const floorIdx = Math.floor(idx);
    const ceilIdx = Math.ceil(idx);
    const t = idx - floorIdx;
    
    const p1 = path[Math.min(floorIdx, path.length - 1)];
    const p2 = path[Math.min(ceilIdx, path.length - 1)];
    
    return {
      r: p1.r + (p2.r - p1.r) * t,
      c: p1.c + (p2.c - p1.c) * t
    };
  },

  toggleTheme() {
    const body = document.body;
    body.classList.toggle("light-theme");
    const isLight = body.classList.contains("light-theme");
    localStorage.setItem("neon_arrow_theme", isLight ? "light" : "dark");
    
    this.updateArrowColors();
    this.draw();
  },

  updateArrowColors() {
    const isLight = document.body.classList.contains("light-theme");
    for (let r = 0; r < this.gridSize; r++) {
      for (let c = 0; c < this.gridSize; c++) {
        const item = this.grid[r] ? this.grid[r][c] : null;
        if (item && item.type === "arrow") {
          item.color = isLight ? "#1e293b" : this.dirColors[item.dir];
        }
      }
    }
  }
};

// Initialize the game engine when DOM is fully loaded
window.addEventListener("DOMContentLoaded", () => {
  Game.init();
});
