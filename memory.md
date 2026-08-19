# Racing Game - Project Memory

## Project Overview
A simple 2D racing game built with HTML5 Canvas where the player drives a car in a straight line, dodging traffic cars and obstacles. The game features adjustable speed control and is designed to support level progression up to 10 speeds.

## Project Structure
```
Racing/
├── index.html    - HTML structure (canvas, HUD, game over screen, instructions)
├── style.css     - All styling (layout, HUD, game over overlay, instructions)
└── game.js       - All game logic (rendering, movement, collisions, scoring)
```

## Game Features

### Controls
| Key | Action |
|-----|--------|
| `A` / `←` | Move left |
| `D` / `→` | Move right |
| `W` / `↑` | Increase speed (up to 10) |
| `S` / `↓` | Decrease speed (down to 1) |

### Gameplay
- **Player car** (red) starts at the bottom center of the road
- **Traffic cars** (various colors) and **obstacles** (orange barrels) spawn randomly in 3 lanes
- **Score** increases over time and for passing cars (+10 per car passed)
- **Game over** occurs on collision with any car or obstacle
- **Restart** button available on game over screen

### Speed System
- Base speed starts at **1**
- Maximum speed is **10** (`MAX_SPEED` constant)
- Speed affects:
  - Road animation speed (`roadOffset += speed * 3`)
  - Car movement speed (`car.y += speed * 2`)
  - Spawn frequency (`SPAWN_INTERVAL / speed`)

## Key Code Concepts

### Game Loop
```javascript
function gameLoop() {
    update();
    draw();
    requestAnimationFrame(gameLoop);
}
```
Runs continuously at ~60fps, updating game state then rendering.

### Collision Detection
```javascript
function checkCollision(a, b) {
    return a.x < b.x + b.width &&
           a.x + a.width > b.x &&
           a.y < b.y + b.height &&
           a.y + a.height > b.y;
}
```
Simple AABB (axis-aligned bounding box) collision detection.

### Traffic Spawning
- `SPAWN_INTERVAL = 60` frames between spawns at speed 1
- 20% chance of obstacle, 80% chance of car
- Cars spawn in random lanes (3 lanes total)

### Vertical Spacing Between Cars
The vertical distance between cars is determined by:
```javascript
car.y += speed * 2;  // Movement speed
spawnTimer >= SPAWN_INTERVAL / speed  // Spawn frequency
```
Combined effect keeps spacing at ~120 pixels regardless of speed.

## Future Plans
- [ ] Implement level system (levels 1-10)
- [ ] Each level increases base speed
- [ ] Level progression based on score or distance
- [ ] Possible additional features (power-ups, different road types, etc.)

## Credits

This game was built with the assistance of **Cline**, an AI coding assistant powered by **Anthropic's Claude** models. Cline helped with:
- Game design and architecture
- HTML5 Canvas rendering implementation
- Game logic (movement, collisions, spawning)
- Code organization and file separation
- Documentation

---

*Last updated: August 19, 2026*