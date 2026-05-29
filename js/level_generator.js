/**
 * Neon Level Generator and Predefined Levels - Curved/Bendy Paths Edition
 */
const LevelGenerator = {
  // 15 predefined campaign levels with curved blocks and obstacles
  campaignLevels: [
    {
      id: 1,
      name: "First Curve",
      size: 3,
      par: 2,
      blocks: [
        // Head at (0,1) pointing Right. Body at (0,0) and (1,0)
        { cells: [{ r: 0, c: 1 }, { r: 0, c: 0 }, { r: 1, c: 0 }], dir: "R" },
        // Head at (1,1) pointing Up. Body at (2,1)
        { cells: [{ r: 1, c: 1 }, { r: 2, c: 1 }], dir: "U" }
      ]
    },
    {
      id: 2,
      name: "S-Bend",
      size: 3,
      par: 2,
      blocks: [
        // Head (1,2) pointing Left. Body (1,1), (0,1), (0,0)
        { cells: [{ r: 1, c: 2 }, { r: 1, c: 1 }, { r: 0, c: 1 }, { r: 0, c: 0 }], dir: "L" },
        // Head (2,1) pointing Up. Body (2,2)
        { cells: [{ r: 2, c: 1 }, { r: 2, c: 2 }], dir: "U" }
      ]
    },
    {
      id: 3,
      name: "Maze Corner",
      size: 3,
      par: 3,
      blocks: [
        { cells: [{ r: 0, c: 2 }, { r: 0, c: 1 }], dir: "L" },
        { cells: [{ r: 1, c: 0 }, { r: 2, c: 0 }], dir: "R" },
        { r: 1, c: 1, type: "block" }, // Static block
        { cells: [{ r: 1, c: 2 }, { r: 2, c: 2 }, { r: 2, c: 1 }], dir: "U" }
      ]
    },
    {
      id: 4,
      name: "Tangled Corner",
      size: 3,
      par: 3,
      blocks: [
        { cells: [{ r: 1, c: 0 }, { r: 0, c: 0 }, { r: 0, c: 1 }], dir: "D" },
        { cells: [{ r: 2, c: 1 }, { r: 2, c: 0 }], dir: "R" },
        { cells: [{ r: 1, c: 2 }, { r: 2, c: 2 }], dir: "U" }
      ]
    },
    {
      id: 5,
      name: "Cross Curves",
      size: 4,
      par: 4,
      blocks: [
        { cells: [{ r: 0, c: 1 }, { r: 0, c: 0 }, { r: 1, c: 0 }], dir: "R" },
        { cells: [{ r: 2, c: 2 }, { r: 2, c: 1 }, { r: 2, c: 0 }, { r: 3, c: 0 }], dir: "R" },
        { cells: [{ r: 3, c: 2 }, { r: 3, c: 1 }], dir: "U" },
        { cells: [{ r: 1, c: 3 }, { r: 1, c: 2 }, { r: 0, c: 2 }], dir: "L" }
      ]
    },
    {
      id: 6,
      name: "Loop Corner",
      size: 4,
      par: 3,
      blocks: [
        { r: 0, c: 0, type: "block" },
        { r: 0, c: 3, type: "block" },
        { cells: [{ r: 2, c: 1 }, { r: 1, c: 1 }, { r: 1, c: 2 }], dir: "D" },
        { cells: [{ r: 2, c: 2 }, { r: 2, c: 3 }], dir: "L" },
        { cells: [{ r: 3, c: 1 }, { r: 3, c: 0 }, { r: 2, c: 0 }], dir: "R" }
      ]
    },
    {
      id: 7,
      name: "Spiral Escape",
      size: 4,
      par: 4,
      blocks: [
        { cells: [{ r: 1, c: 1 }, { r: 1, c: 0 }, { r: 2, c: 0 }], dir: "R" },
        { cells: [{ r: 2, c: 2 }, { r: 2, c: 3 }, { r: 1, c: 3 }], dir: "L" },
        { cells: [{ r: 1, c: 2 }, { r: 0, c: 2 }, { r: 0, c: 1 }], dir: "D" },
        { cells: [{ r: 2, c: 1 }, { r: 3, c: 1 }, { r: 3, c: 2 }], dir: "U" }
      ]
    },
    {
      id: 8,
      name: "Neon Maze 4x4",
      size: 4,
      par: 4,
      blocks: [
        { cells: [{ r: 0, c: 1 }, { r: 0, c: 2 }, { r: 0, c: 3 }], dir: "L" },
        { cells: [{ r: 2, c: 1 }, { r: 1, c: 1 }, { r: 1, c: 0 }], dir: "D" },
        { cells: [{ r: 2, c: 2 }, { r: 2, c: 3 }, { r: 3, c: 3 }], dir: "L" },
        { cells: [{ r: 1, c: 2 }, { r: 1, c: 3 }], dir: "U" }
      ]
    },
    {
      id: 9,
      name: "Curved Trap",
      size: 5,
      par: 4,
      blocks: [
        { r: 2, c: 2, type: "block" },
        { cells: [{ r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }], dir: "L" },
        { cells: [{ r: 2, c: 1 }, { r: 1, c: 1 }, { r: 1, c: 2 }], dir: "D" },
        { cells: [{ r: 2, c: 3 }, { r: 3, c: 3 }, { r: 4, c: 3 }], dir: "U" },
        { cells: [{ r: 4, c: 2 }, { r: 4, c: 1 }, { r: 4, c: 0 }], dir: "R" }
      ]
    },
    {
      id: 10,
      name: "Neon Winding",
      size: 5,
      par: 4,
      blocks: [
        { r: 0, c: 0, type: "block" },
        { r: 0, c: 4, type: "block" },
        { r: 4, c: 0, type: "block" },
        { r: 4, c: 4, type: "block" },
        { cells: [{ r: 3, c: 2 }, { r: 2, c: 2 }, { r: 1, c: 2 }], dir: "D" },
        { cells: [{ r: 2, c: 1 }, { r: 2, c: 0 }, { r: 3, c: 0 }], dir: "R" },
        { cells: [{ r: 2, c: 3 }, { r: 2, c: 4 }, { r: 1, c: 4 }], dir: "L" }
      ]
    },
    {
      id: 11,
      name: "Curved Chamber",
      size: 5,
      par: 5,
      blocks: [
        { r: 2, c: 0, type: "block" },
        { r: 2, c: 4, type: "block" },
        { cells: [{ r: 1, c: 2 }, { r: 0, c: 2 }, { r: 0, c: 1 }], dir: "D" },
        { cells: [{ r: 3, c: 2 }, { r: 4, c: 2 }, { r: 4, c: 3 }], dir: "U" },
        { cells: [{ r: 1, c: 1 }, { r: 1, c: 0 }, { r: 0, c: 0 }], dir: "R" },
        { cells: [{ r: 3, c: 3 }, { r: 3, c: 4 }, { r: 4, c: 4 }], dir: "L" }
      ]
    },
    {
      id: 12,
      name: "Tangled Spiral",
      size: 5,
      par: 5,
      blocks: [
        { cells: [{ r: 1, c: 2 }, { r: 1, c: 3 }, { r: 1, c: 4 }, { r: 2, c: 4 }], dir: "L" },
        { cells: [{ r: 3, c: 2 }, { r: 3, c: 1 }, { r: 3, c: 0 }, { r: 2, c: 0 }], dir: "R" },
        { cells: [{ r: 2, c: 1 }, { r: 1, c: 1 }, { r: 0, c: 1 }], dir: "U" },
        { cells: [{ r: 2, c: 3 }, { r: 3, c: 3 }, { r: 4, c: 3 }], dir: "D" }
      ]
    },
    {
      id: 13,
      name: "Snake Maze 6x6",
      size: 6,
      par: 6,
      blocks: [
        { r: 2, c: 2, type: "block" },
        { r: 3, c: 3, type: "block" },
        { cells: [{ r: 0, c: 2 }, { r: 0, c: 3 }, { r: 0, c: 4 }, { r: 1, c: 4 }], dir: "R" },
        { cells: [{ r: 5, c: 3 }, { r: 5, c: 2 }, { r: 5, c: 1 }, { r: 4, c: 1 }], dir: "L" },
        { cells: [{ r: 2, c: 1 }, { r: 1, c: 1 }, { r: 1, c: 2 }], dir: "D" },
        { cells: [{ r: 3, c: 4 }, { r: 4, c: 4 }, { r: 4, c: 3 }], dir: "U" }
      ]
    },
    {
      id: 14,
      name: "Loop Grid 6x6",
      size: 6,
      par: 6,
      blocks: [
        { cells: [{ r: 1, c: 2 }, { r: 1, c: 3 }, { r: 1, c: 4 }, { r: 2, c: 4 }, { r: 3, c: 4 }], dir: "R" },
        { cells: [{ r: 4, c: 3 }, { r: 4, c: 2 }, { r: 4, c: 1 }, { r: 3, c: 1 }, { r: 2, c: 1 }], dir: "L" },
        { cells: [{ r: 2, c: 3 }, { r: 2, c: 2 }, { r: 3, c: 2 }], dir: "U" },
        { cells: [{ r: 4, c: 4 }, { r: 3, c: 4 }, { r: 3, c: 3 }], dir: "D" }
      ]
    },
    {
      id: 15,
      name: "The Winding Core",
      size: 6,
      par: 8,
      blocks: [
        { r: 2, c: 2, type: "block" },
        { r: 2, c: 3, type: "block" },
        { r: 3, c: 2, type: "block" },
        { r: 3, c: 3, type: "block" },
        { cells: [{ r: 0, c: 2 }, { r: 0, c: 1 }, { r: 0, c: 0 }, { r: 1, c: 0 }], dir: "L" },
        { cells: [{ r: 0, c: 3 }, { r: 0, c: 4 }, { r: 0, c: 5 }, { r: 1, c: 5 }], dir: "R" },
        { cells: [{ r: 5, c: 2 }, { r: 5, c: 1 }, { r: 5, c: 0 }, { r: 4, c: 0 }], dir: "L" },
        { cells: [{ r: 5, c: 3 }, { r: 5, c: 4 }, { r: 5, c: 5 }, { r: 4, c: 5 }], dir: "R" }
      ]
    },
    {
      id: 16,
      name: "The Grand Triangle",
      size: 13,
      layout: "triangle",
      par: 25,
      blocks: []
    }
  ],

  /**
   * Procedural Level Generator with Curved/Bendy Paths
   * Generates a 100% solvable level of `size x size` using reverse random walks.
   */
  generateInfiniteLevel(size) {
    const grid = Array(size).fill(null).map(() => Array(size).fill(""));
    
    // 1. Place static obstacles (X)
    let maxBlocks = 0;
    if (size === 4) maxBlocks = Math.floor(Math.random() * 2) + 1; // 1-2
    else if (size === 5) maxBlocks = Math.floor(Math.random() * 2) + 2; // 2-3
    else if (size === 6) maxBlocks = Math.floor(Math.random() * 2) + 3; // 3-4
    
    let blocksPlaced = 0;
    while (blocksPlaced < maxBlocks) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      if (grid[r][c] === "") {
        grid[r][c] = "X";
        blocksPlaced++;
      }
    }

    // 2. Populate arrow blocks using reverse random walks starting at empty borders
    const totalCells = size * size;
    const targetDensity = size === 3 ? 0.5 : 0.65;
    const targetCellCount = Math.floor(totalCells * targetDensity);
    
    let cellsFilled = blocksPlaced;
    let attempts = 0;
    const maxAttempts = 300;
    
    const placedBlocks = [];

    // Find all valid border cells and their outward exit directions
    function getBorderExitDir(r, c, size) {
      const exits = [];
      if (r === 0) exits.push("U");
      if (r === size - 1) exits.push("D");
      if (c === 0) exits.push("L");
      if (c === size - 1) exits.push("R");
      return exits.length > 0 ? exits[Math.floor(Math.random() * exits.length)] : null;
    }

    while (cellsFilled < targetCellCount && attempts < maxAttempts) {
      attempts++;
      
      // Get all empty border cells that can serve as exit points (heads)
      const borderHeads = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (grid[r][c] !== "") continue; // Must be empty
          
          const exitDir = getBorderExitDir(r, c, size);
          if (exitDir) {
            borderHeads.push({ r, c, dir: exitDir });
          }
        }
      }

      if (borderHeads.length === 0) break;

      // Pick a random border cell
      const head = borderHeads[Math.floor(Math.random() * borderHeads.length)];
      
      // We check if the path from head to border in its exit direction is clear.
      // Since it's a border cell, the cell directly in front is already outside the grid (which is clear!).
      
      // Choose target length for the bendy path
      const targetLen = Math.floor(Math.random() * (size === 3 ? 2 : 4)) + 2; // len: 2 to 5
      
      // Run random walk inwards starting at head
      const pathCells = [{ r: head.r, c: head.c }];
      let current = { r: head.r, c: head.c };
      
      for (let step = 1; step < targetLen; step++) {
        // Find empty inward neighbors
        const neighbors = [];
        const offsets = [{r:-1,c:0}, {r:1,c:0}, {r:0,c:-1}, {r:0,c:1}];
        
        for (const off of offsets) {
          const nr = current.r + off.r;
          const nc = current.c + off.c;
          
          // Must be inside grid
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            // Must be empty in grid and not already in our path
            if (grid[nr][nc] === "" && !pathCells.some(cell => cell.r === nr && cell.c === nc)) {
              neighbors.push({ r: nr, c: nc });
            }
          }
        }
        
        if (neighbors.length === 0) break; // Stuck, stop walk
        
        // Move to a random neighbor
        current = neighbors[Math.floor(Math.random() * neighbors.length)];
        pathCells.push(current);
      }
      
      if (pathCells.length >= 1) {
        // Place the block
        placedBlocks.push({
          cells: pathCells,
          dir: head.dir
        });
        
        // Mark grid cells
        grid[pathCells[0].r][pathCells[0].c] = `${head.dir}${pathCells.length}`;
        for (let i = 1; i < pathCells.length; i++) {
          const c = pathCells[i];
          grid[c.r][c.c] = "B"; // Occupied body
        }
        
        cellsFilled += pathCells.length;
      }
    }

    // Convert to final blocks list
    const finalBlocks = [];
    
    // Add obstacles
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (grid[r][c] === "X") {
          finalBlocks.push({ r, c, type: "block" });
        }
      }
    }
    
    // Add paths
    placedBlocks.forEach(b => {
      finalBlocks.push(b);
    });

    return {
      size: size,
      par: placedBlocks.length,
      blocks: finalBlocks
    };
  },

  /**
   * Procedural Level Generator with Curved/Bendy Paths in a Triangular Layout
   */
  generateTriangularLevel(size) {
    const grid = Array(size).fill(null).map(() => Array(size).fill(""));
    
    function isPlayable(r, c) {
      const minR = Math.floor(c / 2);
      const maxR = size - 1 - Math.floor(c / 2);
      return r >= minR && r <= maxR;
    }
    
    // Mark non-playable areas as filled (O) so walks stay inside the triangle
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (!isPlayable(r, c)) {
          grid[r][c] = "O";
        }
      }
    }
    
    // Density configuration
    let totalPlayable = 0;
    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        if (isPlayable(r, c)) totalPlayable++;
      }
    }
    
    let cellsFilled = 0;
    const targetCellCount = Math.floor(totalPlayable * 0.65);
    
    let attempts = 0;
    const maxAttempts = 350;
    const placedBlocks = [];
    
    function getBorderExitDir(r, c) {
      const exits = [];
      const minR = Math.floor(c / 2);
      const maxR = size - 1 - Math.floor(c / 2);
      
      if (c === 0) exits.push("L");
      if (r === minR) exits.push("U");
      if (r === maxR) exits.push("D");
      if (c === size - 1) exits.push("R");
      
      return exits.length > 0 ? exits[Math.floor(Math.random() * exits.length)] : null;
    }
    
    while (cellsFilled < targetCellCount && attempts < maxAttempts) {
      attempts++;
      
      const borderHeads = [];
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isPlayable(r, c) || grid[r][c] !== "") continue;
          
          const exitDir = getBorderExitDir(r, c);
          if (exitDir) {
            borderHeads.push({ r, c, dir: exitDir });
          }
        }
      }
      
      if (borderHeads.length === 0) break;
      
      const head = borderHeads[Math.floor(Math.random() * borderHeads.length)];
      const targetLen = Math.floor(Math.random() * 3) + 2; // len: 2 to 4
      
      const pathCells = [{ r: head.r, c: head.c }];
      let current = { r: head.r, c: head.c };
      
      for (let step = 1; step < targetLen; step++) {
        const neighbors = [];
        const offsets = [{r:-1,c:0}, {r:1,c:0}, {r:0,c:-1}, {r:0,c:1}];
        
        for (const off of offsets) {
          const nr = current.r + off.r;
          const nc = current.c + off.c;
          
          if (nr >= 0 && nr < size && nc >= 0 && nc < size) {
            if (isPlayable(nr, nc) && grid[nr][nc] === "" && !pathCells.some(cell => cell.r === nr && cell.c === nc)) {
              neighbors.push({ r: nr, c: nc });
            }
          }
        }
        
        if (neighbors.length === 0) break;
        
        current = neighbors[Math.floor(Math.random() * neighbors.length)];
        pathCells.push(current);
      }
      
      if (pathCells.length >= 1) {
        placedBlocks.push({
          cells: pathCells,
          dir: head.dir
        });
        
        grid[pathCells[0].r][pathCells[0].c] = `${head.dir}${pathCells.length}`;
        for (let i = 1; i < pathCells.length; i++) {
          grid[pathCells[i].r][pathCells[i].c] = "B";
        }
        
        cellsFilled += pathCells.length;
      }
    }
    
    // Place a few static blocks inside the triangle (obstacles)
    let blocksPlaced = 0;
    while (blocksPlaced < 4) {
      const r = Math.floor(Math.random() * size);
      const c = Math.floor(Math.random() * size);
      if (isPlayable(r, c) && grid[r][c] === "") {
        grid[r][c] = "X";
        placedBlocks.push({ r, c, type: "block" });
        blocksPlaced++;
      }
    }
    
    return {
      size: size,
      layout: "triangle",
      par: placedBlocks.filter(b => b.type !== "block").length,
      blocks: placedBlocks
    };
  },

  /**
   * Curved Puzzle Solver - DFS with memoization.
   * gameGrid is parsed Game.grid (array of block/arrow objects or null).
   */
  solveGrid(gameGrid, size) {
    const arrows = [];
    const blocks = [];
    const seenBlockIds = new Set();

    for (let r = 0; r < size; r++) {
      for (let c = 0; c < size; c++) {
        const item = gameGrid[r] ? gameGrid[r][c] : null;
        if (!item) continue;
        if (item.type === "block") {
          blocks.push({ r, c });
        } else if (item.type === "arrow" && !seenBlockIds.has(item.id)) {
          seenBlockIds.add(item.id);
          arrows.push({
            id: item.id,
            dir: item.dir,
            cells: item.cells // [{r, c}, ...]
          });
        }
      }
    }

    const memo = new Map();

    // Check if an arrow can escape under the current activeArrows
    function canEscape(arrow, activeArrows) {
      const head = arrow.cells[0];
      let dr = 0, dc = 0;
      if (arrow.dir === "U") dr = -1;
      else if (arrow.dir === "D") dr = 1;
      else if (arrow.dir === "L") dc = -1;
      else if (arrow.dir === "R") dc = 1;

      if (dr === 0 && dc === 0) return false;

      let curR = head.r + dr;
      let curC = head.c + dc;

      while (curR >= 0 && curR < size && curC >= 0 && curC < size) {
        // Check blocks
        if (blocks.some(b => b.r === curR && b.c === curC)) return false;
        
        // Check OTHER active arrow cells (excluding itself)
        const hitsOther = activeArrows.some(other => 
          other !== arrow && other.cells.some(cell => cell.r === curR && cell.c === curC)
        );
        if (hitsOther) return false;

        curR += dr;
        curC += dc;
      }
      return true;
    }

    function dfs(activeArrows) {
      if (activeArrows.length === 0) return [];
      
      const key = activeArrows.map(a => a.id).sort().join(";");
      if (memo.has(key)) return memo.get(key);

      for (let i = 0; i < activeArrows.length; i++) {
        const arrow = activeArrows[i];
        if (canEscape(arrow, activeArrows)) {
          const nextArrows = activeArrows.filter((_, idx) => idx !== i);
          const subSol = dfs(nextArrows);
          if (subSol !== null) {
            const sol = [arrow, ...subSol];
            memo.set(key, sol);
            return sol;
          }
        }
      }

      memo.set(key, null);
      return null;
    }

    return dfs(arrows);
  },

  /**
   * Helper: Convert level blocks list format to Game.grid structure and solve
   */
  solveBlocksList(blocksList, size) {
    const tempGrid = Array(size).fill(null).map(() => Array(size).fill(null));
    let arrowIdCounter = 0;

    blocksList.forEach(b => {
      if (b.type === "block") {
        tempGrid[b.r][b.c] = { type: "block" };
      } else {
        const arrowId = `arrow_${arrowIdCounter++}`;
        const arrowObj = {
          id: arrowId,
          type: "arrow",
          dir: b.dir,
          cells: b.cells
        };
        
        b.cells.forEach(c => {
          tempGrid[c.r][c.c] = arrowObj;
        });
      }
    });

    return this.solveGrid(tempGrid, size);
  },

  /**
   * Validates campaign level lists. Automatically corrects Par and regenerates unsolvable maps.
   */
  validateCampaignLevels() {
    this.campaignLevels.forEach(level => {
      // 1. Dynamic generation for the custom Triangular Level 16
      if (level.id === 16 && level.blocks.length === 0) {
        console.log("Dynamically generating Level 16: The Grand Triangle...");
        const tempLevel = this.generateTriangularLevel(level.size);
        level.blocks = tempLevel.blocks;
        level.par = tempLevel.par;
        return;
      }

      // 2. Correct arrow directions/cell orders to prevent visual U-turns
      level.blocks.forEach(b => {
        if (b.type !== "block" && b.cells && b.cells.length > 1) {
          const head = b.cells[0];
          const next = b.cells[1];
          
          // Get direction of vector from next to head
          let vectorDir = "";
          if (head.r === next.r) {
            vectorDir = head.c > next.c ? "R" : "L";
          } else if (head.c === next.c) {
            vectorDir = head.r > next.r ? "D" : "U";
          }
          
          // If vector direction does not match b.dir, check if reversing cells helps
          if (vectorDir !== b.dir) {
            const reversedCells = [...b.cells].reverse();
            const revHead = reversedCells[0];
            const revNext = reversedCells[1];
            let revVectorDir = "";
            if (revHead.r === revNext.r) {
              revVectorDir = revHead.c > revNext.c ? "R" : "L";
            } else if (revHead.c === revNext.c) {
              revVectorDir = revHead.r > revNext.r ? "D" : "U";
            }
            
            if (revVectorDir === b.dir) {
              b.cells = reversedCells;
            } else {
              b.dir = vectorDir; // Auto-align dir to natural path vector
            }
          }
        }
      });

      // 3. Skip heavy solver checks for size > 6 to prevent startup hangs
      if (level.size > 6) {
        console.log(`Skipping solver validation for large campaign level "${level.name}" (ID: ${level.id}).`);
        level.par = level.blocks.filter(b => b.type !== "block").length;
        return;
      }

      let solution = this.solveBlocksList(level.blocks, level.size);
      
      if (solution === null) {
        console.warn(`Campaign level "${level.name}" (ID: ${level.id}) is unsolvable. Regenerating layout...`);
        let randomLevel;
        let tries = 0;
        do {
          randomLevel = this.generateInfiniteLevel(level.size);
          solution = this.solveBlocksList(randomLevel.blocks, level.size);
          tries++;
        } while (solution === null && tries < 200);
        
        if (solution !== null) {
          level.blocks = randomLevel.blocks;
          level.par = solution.length;
          console.log(`Successfully regenerated solvable replacement for "${level.name}". Par: ${level.par}`);
        } else {
          console.error(`Critically failed to generate solvable level for ID: ${level.id}`);
        }
      } else {
        level.par = solution.length;
      }
    });
  }
};
