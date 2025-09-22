# Examples - Practical Usage Patterns

This section provides comprehensive examples of common patterns and complete implementations using the WorldLink JavaScript scripting API. These examples are based on actual scripts used in the engine and demonstrate real-world usage.

## Table of Contents

- [Basic Entity Creation](#basic-entity-creation)
- [Input System Implementation](#input-system-implementation)
- [Complete Snake Game](#complete-snake-game)
- [Observer Event Handling](#observer-event-handling)
- [Spine Animation System](#spine-animation-system)
- [Collision Detection](#collision-detection)
- [Game State Management](#game-state-management)
- [Custom Component Creation](#custom-component-creation)

## Basic Entity Creation

### Creating and Configuring Entities

```javascript
// Create a player entity with all required components
function createPlayer(name, x, y) {
    const player = Toxoid.API.createEntity(name);
    
    // Add core components
    player.add("Position");
    player.add("Health");
    player.add("Velocity");
    player.add("Sprite");
    
    // Add identification tags
    player.add("Player");
    player.add("LocalPlayer");
    player.add("Renderable");
    
    // Initialize component data
    const position = player.getComponent("Position");
    position.x = x;
    position.y = y;
    
    const health = player.getComponent("Health");
    health.value = 100;
    health.maxValue = 100;
    
    const velocity = player.getComponent("Velocity");
    velocity.x = 0;
    velocity.y = 0;
    
    console.log(`Created player '${name}' at (${x}, ${y})`);
    return player;
}

// Create enemy factory
function createEnemy(type, x, y) {
    const enemy = Toxoid.API.createEntity(`Enemy_${type}`);
    
    enemy.add("Position");
    enemy.add("Health");
    enemy.add("Enemy");
    enemy.add("Renderable");
    
    const position = enemy.getComponent("Position");
    position.x = x;
    position.y = y;
    
    const health = enemy.getComponent("Health");
    
    // Configure based on enemy type
    switch (type) {
        case "goblin":
            health.value = 50;
            health.maxValue = 50;
            break;
        case "orc":
            health.value = 120;
            health.maxValue = 120;
            break;
        case "dragon":
            health.value = 500;
            health.maxValue = 500;
            break;
    }
    
    return enemy;
}

// Usage
const player = createPlayer("Hero", 400, 300);
const goblin = createEnemy("goblin", 100, 100);
const dragon = createEnemy("dragon", 800, 600);
```

## Input System Implementation

### Keyboard Input Processing

```javascript
// Complete input system that handles player movement
function createInputSystem() {
    const MOVE_SPEED = 200; // Units per second
    
    return Toxoid.System.create(
        "PlayerInputSystem",
        "Position, Player",  // Only affect player entities
        Toxoid.Phases.PRE_UPDATE,
        function(iter) {
            const keyboard = Toxoid.API.getSingleton("KeyboardInput");
            if (!keyboard) {
                console.warn("KeyboardInput singleton not available");
                return;
            }
            
            const deltaTime = iter.deltaTime;
            const moveDistance = MOVE_SPEED * deltaTime;
            
            iter.entities().forEach(entity => {
                const position = entity.getComponent("Position");
                if (!position) return;
                
                // Handle movement input
                if (keyboard.left) {
                    position.x -= moveDistance;
                }
                if (keyboard.right) {
                    position.x += moveDistance;
                }
                if (keyboard.up) {
                    position.y -= moveDistance;
                }
                if (keyboard.down) {
                    position.y += moveDistance;
                }
                
                // Handle action input
                if (keyboard.space) {
                    handlePlayerAction(entity);
                }
                
                // Handle escape (pause/menu)
                if (keyboard.escape) {
                    toggleGameMenu();
                }
            });
        }
    );
}

function handlePlayerAction(player) {
    console.log(`${player.name} performed an action!`);
    // Could be attack, interact, jump, etc.
}

function toggleGameMenu() {
    const gameState = Toxoid.API.getSingleton("GameState");
    if (gameState) {
        gameState.paused = !gameState.paused;
        console.log(`Game ${gameState.paused ? 'paused' : 'resumed'}`);
    }
}

// Register the input system
const inputSystem = createInputSystem();
if (inputSystem) {
    console.log("Input system registered successfully");
}
```

### Camera Follow System

```javascript
// Camera system that follows the player
function createCameraFollowSystem() {
    return Toxoid.System.create(
        "CameraFollowSystem",
        "Position, LocalPlayer",
        Toxoid.Phases.POST_UPDATE,
        function(iter) {
            const player = iter.entities()[0]; // Get first (should be only) local player
            if (!player) return;
            
            const position = player.getComponent("Position");
            const camera = Toxoid.API.getCamera();
            
            if (position && camera) {
                // Smooth camera following with lerp
                const lerp = 0.1; // Adjust for smoothness
                const targetX = position.x;
                const targetY = position.y;
                
                const newX = camera.x + (targetX - camera.x) * lerp;
                const newY = camera.y + (targetY - camera.y) * lerp;
                
                Toxoid.API.setCamera(newX, newY, camera.zoom);
            }
        }
    );
}

// Register camera system
createCameraFollowSystem();
```

## Complete Snake Game

This example shows a complete Snake game implementation using the scripting API:

```javascript
// Snake Game Implementation
class SnakeGame {
    constructor() {
        this.GRID_SIZE = 20;
        this.GAME_WIDTH = 800;
        this.GAME_HEIGHT = 600;
        this.GAME_SPEED = 150; // milliseconds between moves
        
        this.gameState = {
            snake: [],
            food: null,
            direction: { x: 1, y: 0 },
            nextDirection: { x: 1, y: 0 },
            score: 0,
            gameOver: false,
            lastMoveTime: 0,
            paused: false
        };
        
        this.colors = {
            SNAKE_HEAD: { r: 0.2, g: 0.8, b: 0.2, a: 1.0 },
            SNAKE_BODY: { r: 0.1, g: 0.6, b: 0.1, a: 1.0 },
            FOOD: { r: 0.9, g: 0.1, b: 0.1, a: 1.0 }
        };
        
        this.init();
    }
    
    init() {
        console.log("[Snake] Initializing Snake Game...");
        
        // Create custom components
        Toxoid.API.createComponent("SnakeSegment");
        Toxoid.API.createComponent("SnakeHead");
        Toxoid.API.createComponent("Food");
        
        // Register game systems
        this.registerSystems();
        
        // Initialize game
        this.initializeSnake();
        this.generateFood();
        
        console.log("[Snake] Game initialized! Use arrow keys to play!");
    }
    
    registerSystems() {
        // Main game logic system
        Toxoid.System.create(
            "SnakeGameSystem",
            "SnakeSegment",
            Toxoid.Phases.ON_UPDATE,
            (iter) => this.gameSystem(iter)
        );
        
        // Input handling system
        Toxoid.System.create(
            "SnakeInputSystem",
            "SnakeHead",
            Toxoid.Phases.PRE_UPDATE,
            (iter) => this.inputSystem(iter)
        );
    }
    
    gridToScreen(gridX, gridY) {
        return {
            x: gridX * this.GRID_SIZE + (this.GAME_WIDTH - (Math.floor(this.GAME_WIDTH / this.GRID_SIZE) * this.GRID_SIZE)) / 2,
            y: gridY * this.GRID_SIZE + (this.GAME_HEIGHT - (Math.floor(this.GAME_HEIGHT / this.GRID_SIZE) * this.GRID_SIZE)) / 2
        };
    }
    
    createGameRect(gridX, gridY, color, tag = null) {
        const screenPos = this.gridToScreen(gridX, gridY);
        
        const rectId = Toxoid.API.filledRect(
            screenPos.x,
            screenPos.y,
            this.GRID_SIZE - 2,
            this.GRID_SIZE - 2,
            color
        );
        
        const rect = Toxoid.API.getEntity(rectId);
        rect.gridX = gridX;
        rect.gridY = gridY;
        
        if (tag) {
            rect.add(tag);
        }
        
        return rect;
    }
    
    initializeSnake() {
        this.gameState.snake = [];
        
        const centerX = Math.floor(this.GAME_WIDTH / this.GRID_SIZE / 2);
        const centerY = Math.floor(this.GAME_HEIGHT / this.GRID_SIZE / 2);
        
        for (let i = 0; i < 3; i++) {
            const gridX = centerX - i;
            const gridY = centerY;
            
            const isHead = i === 0;
            const color = isHead ? this.colors.SNAKE_HEAD : this.colors.SNAKE_BODY;
            const segment = this.createGameRect(gridX, gridY, color, "SnakeSegment");
            
            if (isHead) {
                segment.add("SnakeHead");
                segment.add("LocalPlayer");
                segment.add("Player");
            }
            
            this.gameState.snake.push({
                entity: segment,
                gridX: gridX,
                gridY: gridY
            });
        }
    }
    
    generateFood() {
        const maxX = Math.floor(this.GAME_WIDTH / this.GRID_SIZE) - 1;
        const maxY = Math.floor(this.GAME_HEIGHT / this.GRID_SIZE) - 1;
        
        let foodX, foodY;
        let attempts = 0;
        
        do {
            foodX = Math.floor(Math.random() * maxX);
            foodY = Math.floor(Math.random() * maxY);
            attempts++;
        } while (this.isPositionOccupied(foodX, foodY) && attempts < 100);
        
        if (this.gameState.food) {
            Toxoid.API.removeEntity(this.gameState.food.entity.id);
        }
        
        this.gameState.food = {
            entity: this.createGameRect(foodX, foodY, this.colors.FOOD, "Food"),
            gridX: foodX,
            gridY: foodY
        };
    }
    
    isPositionOccupied(gridX, gridY) {
        return this.gameState.snake.some(segment => 
            segment.gridX === gridX && segment.gridY === gridY
        );
    }
    
    isValidPosition(gridX, gridY) {
        const maxX = Math.floor(this.GAME_WIDTH / this.GRID_SIZE) - 1;
        const maxY = Math.floor(this.GAME_HEIGHT / this.GRID_SIZE) - 1;
        return gridX >= 0 && gridX <= maxX && gridY >= 0 && gridY <= maxY;
    }
    
    inputSystem(iter) {
        const keyboard = Toxoid.API.getSingleton("KeyboardInput");
        if (!keyboard) return;
        
        // Direction changes
        if (keyboard.up && this.gameState.direction.y === 0) {
            this.gameState.nextDirection = { x: 0, y: -1 };
        } else if (keyboard.down && this.gameState.direction.y === 0) {
            this.gameState.nextDirection = { x: 0, y: 1 };
        } else if (keyboard.left && this.gameState.direction.x === 0) {
            this.gameState.nextDirection = { x: -1, y: 0 };
        } else if (keyboard.right && this.gameState.direction.x === 0) {
            this.gameState.nextDirection = { x: 1, y: 0 };
        }
        
        // Game controls
        if (keyboard.space) {
            if (this.gameState.gameOver) {
                this.resetGame();
            } else {
                this.gameState.paused = !this.gameState.paused;
            }
        }
        
        if (keyboard.escape) {
            this.resetGame();
        }
    }
    
    gameSystem(iter) {
        if (this.gameState.gameOver || this.gameState.paused) return;
        
        const currentTime = Date.now();
        
        // Update direction
        this.gameState.direction = { ...this.gameState.nextDirection };
        
        // Move snake at game speed
        if (currentTime - this.gameState.lastMoveTime >= this.GAME_SPEED) {
            this.moveSnake();
            this.gameState.lastMoveTime = currentTime;
        }
    }
    
    moveSnake() {
        if (this.gameState.snake.length === 0) return;
        
        const head = this.gameState.snake[0];
        const newHeadX = head.gridX + this.gameState.direction.x;
        const newHeadY = head.gridY + this.gameState.direction.y;
        
        // Check collisions
        if (!this.isValidPosition(newHeadX, newHeadY) || 
            this.isPositionOccupied(newHeadX, newHeadY)) {
            this.gameOver();
            return;
        }
        
        // Check food collision
        const ateFood = this.gameState.food && 
                       newHeadX === this.gameState.food.gridX && 
                       newHeadY === this.gameState.food.gridY;
        
        // Create new head
        const newHead = this.createGameRect(newHeadX, newHeadY, this.colors.SNAKE_HEAD, "SnakeSegment");
        newHead.add("SnakeHead");
        
        // Convert old head to body
        const oldHead = this.gameState.snake[0].entity;
        Toxoid.API.removeEntity(oldHead.id);
        const oldHeadReplacement = this.createGameRect(head.gridX, head.gridY, this.colors.SNAKE_BODY, "SnakeSegment");
        this.gameState.snake[0].entity = oldHeadReplacement;
        
        // Add new head
        this.gameState.snake.unshift({
            entity: newHead,
            gridX: newHeadX,
            gridY: newHeadY
        });
        
        if (!ateFood) {
            // Remove tail
            const tail = this.gameState.snake.pop();
            Toxoid.API.removeEntity(tail.entity.id);
        } else {
            // Food eaten
            this.gameState.score += 10;
            this.generateFood();
            console.log(`[Snake] Score: ${this.gameState.score}`);
        }
    }
    
    gameOver() {
        console.log(`[Snake] Game Over! Final Score: ${this.gameState.score}`);
        this.gameState.gameOver = true;
    }
    
    resetGame() {
        // Clean up entities
        this.gameState.snake.forEach(segment => {
            Toxoid.API.removeEntity(segment.entity.id);
        });
        
        if (this.gameState.food) {
            Toxoid.API.removeEntity(this.gameState.food.entity.id);
        }
        
        // Reset state
        this.gameState = {
            snake: [],
            food: null,
            direction: { x: 1, y: 0 },
            nextDirection: { x: 1, y: 0 },
            score: 0,
            gameOver: false,
            lastMoveTime: 0,
            paused: false
        };
        
        // Reinitialize
        this.initializeSnake();
        this.generateFood();
    }
}

// Initialize the Snake game
if (typeof Toxoid !== 'undefined') {
    const snakeGame = new SnakeGame();
}
```

## Observer Event Handling

### Health Monitoring System

```javascript
// Observer that monitors health changes and reacts accordingly
function createHealthObserver() {
    return Toxoid.Observer.create({
        name: "HealthMonitor",
        query: "Health",
        events: [Toxoid.ObserverEvents.OnSet],
        callback: function(iter) {
            iter.entities().forEach(entity => {
                const health = entity.getComponent("Health");
                if (!health) return;
                
                const healthPercent = health.value / health.maxValue;
                
                // Handle death
                if (health.value <= 0 && !entity.has("Dead")) {
                    handleEntityDeath(entity);
                }
                
                // Handle low health warning
                else if (healthPercent <= 0.25 && !entity.has("LowHealth")) {
                    entity.add("LowHealth");
                    if (entity.has("Player")) {
                        console.log("WARNING: Low health!");
                        // Could trigger UI warning, sound effect, etc.
                    }
                }
                
                // Handle health recovery
                else if (healthPercent > 0.25 && entity.has("LowHealth")) {
                    entity.remove("LowHealth"); // When implemented
                }
                
                // Handle full health
                if (health.value >= health.maxValue && entity.has("Regenerating")) {
                    entity.remove("Regenerating"); // When implemented
                    console.log(`${entity.name} fully healed`);
                }
            });
        }
    });
}

function handleEntityDeath(entity) {
    console.log(`${entity.name} has died`);
    
    entity.add("Dead");
    
    // Handle player death
    if (entity.has("Player")) {
        handlePlayerDeath(entity);
    }
    
    // Handle enemy death
    else if (entity.has("Enemy")) {
        handleEnemyDeath(entity);
    }
}

function handlePlayerDeath(player) {
    console.log("Player died - triggering respawn sequence");
    
    // Could trigger:
    // - Game over screen
    // - Respawn timer
    // - Save game state
    // - Drop inventory items
}

function handleEnemyDeath(enemy) {
    console.log(`Enemy ${enemy.name} defeated`);
    
    // Could trigger:
    // - XP award
    // - Loot drop
    // - Sound effect
    // - Particle effect
    
    // Award experience to nearby players
    awardExperienceToNearbyPlayers(enemy);
}

function awardExperienceToNearbyPlayers(enemy) {
    const enemyPos = enemy.getComponent("Position");
    if (!enemyPos) return;
    
    const playerQuery = Toxoid.Query.create("Position, Experience, Player");
    const XP_RANGE = 100;
    const XP_AWARD = 25;
    
    playerQuery.each(player => {
        const playerPos = player.getComponent("Position");
        const distance = Math.sqrt(
            (playerPos.x - enemyPos.x) ** 2 + 
            (playerPos.y - enemyPos.y) ** 2
        );
        
        if (distance <= XP_RANGE) {
            const exp = player.getComponent("Experience");
            exp.current += XP_AWARD;
            console.log(`${player.name} gained ${XP_AWARD} XP`);
        }
    });
}

// Create the health observer
createHealthObserver();
```

### Component Addition Observer

```javascript
// Observer that initializes components when they're added
Toxoid.Observer.create({
    name: "ComponentInitializer",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnAdd],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health) {
                // Initialize health to full if not already set
                if (health.value === undefined || health.value === 0) {
                    health.value = health.maxValue || 100;
                    health.maxValue = health.maxValue || 100;
                }
                
                console.log(`Initialized health for ${entity.name}: ${health.value}/${health.maxValue}`);
            }
        });
    }
});

// Observer for new player setup
Toxoid.Observer.create({
    name: "PlayerInitializer",
    query: "Player",
    events: [Toxoid.ObserverEvents.OnAdd],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            console.log(`New player entity: ${entity.name}`);
            
            // Ensure player has required components
            const requiredComponents = ["Position", "Health", "Experience"];
            requiredComponents.forEach(comp => {
                if (!entity.has(comp)) {
                    entity.add(comp);
                    console.log(`Added ${comp} component to ${entity.name}`);
                }
            });
            
            // Set up player-specific data
            const experience = entity.getComponent("Experience");
            if (experience) {
                experience.level = 1;
                experience.current = 0;
                experience.requiredForNext = 100;
            }
        });
    }
});
```

## Spine Animation System

### Spine Character Controller

```javascript
// Complete system for controlling Spine-animated characters
class SpineCharacterController {
    constructor() {
        this.animations = {
            IDLE: "idle",
            WALK: "walk", 
            RUN: "run",
            ATTACK: "attack",
            DEATH: "death"
        };
        
        this.init();
    }
    
    init() {
        // Create Spine character component
        Toxoid.API.createComponent("SpineCharacter");
        Toxoid.API.createComponent("AnimationState");
        
        this.registerSystems();
    }
    
    registerSystems() {
        // Animation state management system
        Toxoid.System.create(
            "SpineAnimationSystem",
            "SpineCharacter, AnimationState, Velocity",
            Toxoid.Phases.ON_UPDATE,
            (iter) => this.updateAnimations(iter)
        );
        
        // Animation event handler system
        Toxoid.System.create(
            "SpineEventSystem", 
            "SpineCharacter, AnimationState",
            Toxoid.Phases.POST_UPDATE,
            (iter) => this.handleAnimationEvents(iter)
        );
    }
    
    createSpineCharacter(name, x, y) {
        const character = Toxoid.API.createEntity(name);
        
        // Load Spine animation
        const spineEntity = Toxoid.API.loadSpineAnimation(
            "character.atlas",
            "character.skel", 
            "character.png",
            true,
            (entity) => {
                console.log(`Spine animation loaded for ${name}`);
                this.setupSpineCallbacks(entity);
            }
        );
        
        // Add required components
        character.add("Position");
        character.add("Velocity");
        character.add("SpineCharacter");
        character.add("AnimationState");
        
        // Set position
        const position = character.getComponent("Position");
        position.x = x;
        position.y = y;
        
        // Initialize animation state
        const animState = character.getComponent("AnimationState");
        animState.currentAnimation = this.animations.IDLE;
        animState.isLooping = true;
        animState.transitionTime = 0.2;
        
        return character;
    }
    
    updateAnimations(iter) {
        iter.entities().forEach(entity => {
            const velocity = entity.getComponent("Velocity");
            const animState = entity.getComponent("AnimationState");
            
            if (!velocity || !animState) return;
            
            const speed = Math.sqrt(velocity.x * velocity.x + velocity.y * velocity.y);
            
            let targetAnimation = this.animations.IDLE;
            
            // Determine animation based on movement speed
            if (speed > 0.1) {
                if (speed > 150) {
                    targetAnimation = this.animations.RUN;
                } else {
                    targetAnimation = this.animations.WALK;
                }
            }
            
            // Handle state-specific animations
            if (entity.has("Attacking")) {
                targetAnimation = this.animations.ATTACK;
            } else if (entity.has("Dead")) {
                targetAnimation = this.animations.DEATH;
            }
            
            // Change animation if needed
            if (animState.currentAnimation !== targetAnimation) {
                this.setAnimation(entity, targetAnimation);
            }
            
            // Update spine position to match entity position
            const position = entity.getComponent("Position");
            if (position) {
                this.updateSpinePosition(entity, position.x, position.y);
            }
        });
    }
    
    setAnimation(entity, animationName) {
        const animState = entity.getComponent("AnimationState");
        animState.currentAnimation = animationName;
        
        // Set animation on actual Spine entity
        // This would call into the Spine API
        console.log(`Setting animation ${animationName} for ${entity.name}`);
        
        // Handle animation-specific logic
        switch (animationName) {
            case this.animations.ATTACK:
                animState.isLooping = false;
                entity.add("Attacking");
                break;
                
            case this.animations.DEATH:
                animState.isLooping = false;
                entity.add("Dead");
                break;
                
            default:
                animState.isLooping = true;
                break;
        }
    }
    
    updateSpinePosition(entity, x, y) {
        // Update the Spine entity position to match game entity
        // This would call into the Spine positioning API
    }
    
    setupSpineCallbacks(spineEntity) {
        // Set up callbacks for animation events
        // These would be called by the Spine animation system
        
        // Animation complete callback
        spineEntity.onAnimationComplete = (trackEntry) => {
            this.handleAnimationComplete(spineEntity, trackEntry);
        };
        
        // Animation event callback
        spineEntity.onAnimationEvent = (trackEntry, event) => {
            this.handleAnimationEvent(spineEntity, trackEntry, event);
        };
    }
    
    handleAnimationEvents(iter) {
        iter.entities().forEach(entity => {
            const animState = entity.getComponent("AnimationState");
            
            // Handle animation completion
            if (!animState.isLooping && animState.animationCompleted) {
                this.onAnimationComplete(entity, animState.currentAnimation);
                animState.animationCompleted = false;
            }
        });
    }
    
    onAnimationComplete(entity, animationName) {
        switch (animationName) {
            case this.animations.ATTACK:
                entity.remove("Attacking"); // When implemented
                console.log(`${entity.name} finished attacking`);
                break;
                
            case this.animations.DEATH:
                console.log(`${entity.name} death animation complete`);
                // Could trigger cleanup, respawn, etc.
                break;
        }
    }
    
    handleAnimationComplete(spineEntity, trackEntry) {
        // Called by Spine when animation completes
        console.log(`Animation '${trackEntry.animation.name}' completed`);
    }
    
    handleAnimationEvent(spineEntity, trackEntry, event) {
        // Called by Spine when animation events fire
        console.log(`Animation event '${event.data.name}' fired`);
        
        // Handle specific events
        switch (event.data.name) {
            case "footstep":
                this.playFootstepSound();
                break;
                
            case "hit":
                this.handleAttackHit(spineEntity);
                break;
                
            case "shoot":
                this.createProjectile(spineEntity);
                break;
        }
    }
    
    playFootstepSound() {
        console.log("Playing footstep sound");
        // Trigger audio system
    }
    
    handleAttackHit(spineEntity) {
        console.log("Attack hit event");
        // Trigger damage calculations
    }
    
    createProjectile(spineEntity) {
        console.log("Creating projectile");
        // Spawn projectile entity
    }
}

// Initialize the Spine character controller
if (typeof Toxoid !== 'undefined') {
    const spineController = new SpineCharacterController();
    
    // Create a test character
    const hero = spineController.createSpineCharacter("Hero", 400, 300);
    hero.add("Player");
    hero.add("LocalPlayer");
}
```

## Collision Detection

### Simple AABB Collision System

```javascript
// Axis-Aligned Bounding Box collision detection system
function createCollisionSystem() {
    // Create collision components
    Toxoid.API.createComponent("Collider");
    Toxoid.API.createComponent("Solid");
    Toxoid.API.createComponent("Trigger");
    
    return Toxoid.System.create(
        "CollisionSystem",
        "Position, Collider",
        Toxoid.Phases.ON_UPDATE,
        function(iter) {
            const entities = iter.entities();
            
            // Check all pairs for collisions
            for (let i = 0; i < entities.length; i++) {
                for (let j = i + 1; j < entities.length; j++) {
                    const entityA = entities[i];
                    const entityB = entities[j];
                    
                    if (checkCollision(entityA, entityB)) {
                        handleCollision(entityA, entityB);
                    }
                }
            }
        }
    );
}

function checkCollision(entityA, entityB) {
    const posA = entityA.getComponent("Position");
    const posB = entityB.getComponent("Position");
    const colliderA = entityA.getComponent("Collider");
    const colliderB = entityB.getComponent("Collider");
    
    if (!posA || !posB || !colliderA || !colliderB) return false;
    
    // Get bounding boxes
    const boxA = {
        x: posA.x - colliderA.width / 2,
        y: posA.y - colliderA.height / 2,
        width: colliderA.width,
        height: colliderA.height
    };
    
    const boxB = {
        x: posB.x - colliderB.width / 2,
        y: posB.y - colliderB.height / 2,
        width: colliderB.width,
        height: colliderB.height
    };
    
    // AABB collision test
    return boxA.x < boxB.x + boxB.width &&
           boxA.x + boxA.width > boxB.x &&
           boxA.y < boxB.y + boxB.height &&
           boxA.y + boxA.height > boxB.y;
}

function handleCollision(entityA, entityB) {
    console.log(`Collision between ${entityA.name} and ${entityB.name}`);
    
    // Handle solid collisions (prevent movement)
    if (entityA.has("Solid") || entityB.has("Solid")) {
        handleSolidCollision(entityA, entityB);
    }
    
    // Handle trigger collisions (events without blocking)
    if (entityA.has("Trigger") || entityB.has("Trigger")) {
        handleTriggerCollision(entityA, entityB);
    }
    
    // Handle specific entity type collisions
    if (entityA.has("Player") && entityB.has("Enemy")) {
        handlePlayerEnemyCollision(entityA, entityB);
    } else if (entityA.has("Projectile") && entityB.has("Enemy")) {
        handleProjectileEnemyCollision(entityA, entityB);
    }
}

function handleSolidCollision(entityA, entityB) {
    // Determine which entity should be moved
    const movingEntity = entityA.has("Velocity") ? entityA : entityB;
    const staticEntity = movingEntity === entityA ? entityB : entityA;
    
    if (!movingEntity.has("Velocity")) return;
    
    // Simple collision response - stop movement
    const velocity = movingEntity.getComponent("Velocity");
    velocity.x = 0;
    velocity.y = 0;
    
    console.log(`${movingEntity.name} stopped by collision with ${staticEntity.name}`);
}

function handleTriggerCollision(entityA, entityB) {
    const trigger = entityA.has("Trigger") ? entityA : entityB;
    const other = trigger === entityA ? entityB : entityA;
    
    console.log(`${other.name} entered trigger ${trigger.name}`);
    
    // Handle specific trigger types
    if (trigger.has("HealthPotion")) {
        handleHealthPotionPickup(other, trigger);
    } else if (trigger.has("Checkpoint")) {
        handleCheckpointTrigger(other, trigger);
    } else if (trigger.has("ExitDoor")) {
        handleExitDoorTrigger(other, trigger);
    }
}

function handlePlayerEnemyCollision(player, enemy) {
    console.log(`Player collision with enemy`);
    
    // Damage player
    const playerHealth = player.getComponent("Health");
    if (playerHealth) {
        playerHealth.value -= 10;
        console.log(`Player took 10 damage, health now ${playerHealth.value}`);
    }
    
    // Knockback effect
    const playerPos = player.getComponent("Position");
    const enemyPos = enemy.getComponent("Position");
    const playerVel = player.getComponent("Velocity");
    
    if (playerPos && enemyPos && playerVel) {
        const dx = playerPos.x - enemyPos.x;
        const dy = playerPos.y - enemyPos.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance > 0) {
            const knockbackForce = 200;
            playerVel.x = (dx / distance) * knockbackForce;
            playerVel.y = (dy / distance) * knockbackForce;
        }
    }
}

function handleProjectileEnemyCollision(projectile, enemy) {
    console.log(`Projectile hit enemy`);
    
    // Damage enemy
    const enemyHealth = enemy.getComponent("Health");
    if (enemyHealth) {
        enemyHealth.value -= 25;
        console.log(`Enemy took 25 damage, health now ${enemyHealth.value}`);
    }
    
    // Destroy projectile
    Toxoid.API.removeEntity(projectile.id);
}

function handleHealthPotionPickup(entity, potion) {
    if (!entity.has("Health")) return;
    
    const health = entity.getComponent("Health");
    const healAmount = 30;
    
    health.value = Math.min(health.value + healAmount, health.maxValue);
    console.log(`${entity.name} healed for ${healAmount}, health now ${health.value}`);
    
    // Remove potion
    Toxoid.API.removeEntity(potion.id);
}

function handleCheckpointTrigger(entity, checkpoint) {
    if (!entity.has("Player")) return;
    
    console.log(`Checkpoint reached: ${checkpoint.name}`);
    
    // Save player position as respawn point
    const position = entity.getComponent("Position");
    if (position) {
        saveCheckpoint(entity, position.x, position.y);
    }
}

function saveCheckpoint(player, x, y) {
    // Save checkpoint data
    console.log(`Checkpoint saved at (${x}, ${y})`);
    // Could save to localStorage, server, etc.
}

// Initialize collision system
createCollisionSystem();
```

## Game State Management

### Complete Game State System

```javascript
// Game state management system
class GameStateManager {
    constructor() {
        this.states = {
            MENU: "menu",
            PLAYING: "playing", 
            PAUSED: "paused",
            GAME_OVER: "game_over",
            LOADING: "loading"
        };
        
        this.currentState = this.states.MENU;
        this.previousState = null;
        
        this.init();
    }
    
    init() {
        // Create game state singleton
        Toxoid.API.addSingleton("GameState");
        const gameState = Toxoid.API.getSingleton("GameState");
        
        if (gameState) {
            gameState.currentState = this.currentState;
            gameState.paused = false;
            gameState.score = 0;
            gameState.level = 1;
            gameState.lives = 3;
            gameState.time = 0;
        }
        
        this.registerSystems();
        this.registerObservers();
    }
    
    registerSystems() {
        // Game state update system
        Toxoid.System.create(
            "GameStateSystem",
            "Player", // Update based on player entities
            Toxoid.Phases.PRE_UPDATE,
            (iter) => this.updateGameState(iter)
        );
        
        // Time tracking system
        Toxoid.System.create(
            "TimeSystem",
            "Player",
            Toxoid.Phases.ON_UPDATE,
            (iter) => this.updateTime(iter)
        );
    }
    
    registerObservers() {
        // Watch for player death
        Toxoid.Observer.create({
            name: "PlayerDeathWatcher",
            query: "Health, Player",
            events: [Toxoid.ObserverEvents.OnSet],
            callback: (iter) => this.checkPlayerDeath(iter)
        });
        
        // Watch for level completion
        Toxoid.Observer.create({
            name: "LevelCompleteWatcher",
            query: "Player, ExitTrigger",
            events: [Toxoid.ObserverEvents.OnAdd],
            callback: (iter) => this.checkLevelComplete(iter)
        });
    }
    
    setState(newState) {
        if (newState === this.currentState) return;
        
        this.previousState = this.currentState;
        this.currentState = newState;
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.currentState = newState;
        }
        
        console.log(`Game state changed: ${this.previousState} -> ${newState}`);
        
        // Handle state transitions
        this.onStateChange(this.previousState, newState);
    }
    
    onStateChange(oldState, newState) {
        // Handle entering new state
        switch (newState) {
            case this.states.PLAYING:
                this.enterPlayingState();
                break;
                
            case this.states.PAUSED:
                this.enterPausedState();
                break;
                
            case this.states.GAME_OVER:
                this.enterGameOverState();
                break;
                
            case this.states.MENU:
                this.enterMenuState();
                break;
        }
        
        // Handle leaving old state
        switch (oldState) {
            case this.states.PAUSED:
                this.exitPausedState();
                break;
        }
    }
    
    enterPlayingState() {
        console.log("Entering playing state");
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.paused = false;
        }
        
        // Resume all game systems
        this.resumeGameSystems();
    }
    
    enterPausedState() {
        console.log("Entering paused state");
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.paused = true;
        }
        
        // Pause game systems (would need system enable/disable API)
        this.pauseGameSystems();
    }
    
    enterGameOverState() {
        console.log("Entering game over state");
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.paused = true;
        }
        
        // Show game over UI, save high scores, etc.
        this.showGameOverScreen();
    }
    
    enterMenuState() {
        console.log("Entering menu state");
        
        // Clean up game entities
        this.cleanupGameEntities();
        
        // Show main menu UI
        this.showMainMenu();
    }
    
    exitPausedState() {
        console.log("Exiting paused state");
        // Any cleanup when leaving pause
    }
    
    updateGameState(iter) {
        const keyboard = Toxoid.API.getSingleton("KeyboardInput");
        if (!keyboard) return;
        
        // Handle global input
        if (keyboard.escape) {
            this.handleEscapeKey();
        }
        
        // State-specific updates
        switch (this.currentState) {
            case this.states.PLAYING:
                this.updatePlayingState(iter);
                break;
                
            case this.states.PAUSED:
                this.updatePausedState(iter);
                break;
                
            case this.states.GAME_OVER:
                this.updateGameOverState(iter);
                break;
        }
    }
    
    updateTime(iter) {
        if (this.currentState !== this.states.PLAYING) return;
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState && !gameState.paused) {
            gameState.time += iter.deltaTime;
        }
    }
    
    handleEscapeKey() {
        switch (this.currentState) {
            case this.states.PLAYING:
                this.setState(this.states.PAUSED);
                break;
                
            case this.states.PAUSED:
                this.setState(this.states.PLAYING);
                break;
                
            case this.states.GAME_OVER:
                this.setState(this.states.MENU);
                break;
        }
    }
    
    updatePlayingState(iter) {
        // Check win/lose conditions
        const playerCount = iter.count;
        
        if (playerCount === 0) {
            // All players dead
            this.setState(this.states.GAME_OVER);
        }
    }
    
    updatePausedState(iter) {
        const keyboard = Toxoid.API.getSingleton("KeyboardInput");
        
        if (keyboard.space) {
            this.setState(this.states.PLAYING);
        }
    }
    
    updateGameOverState(iter) {
        const keyboard = Toxoid.API.getSingleton("KeyboardInput");
        
        if (keyboard.space) {
            this.restartGame();
        }
    }
    
    checkPlayerDeath(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            
            if (health && health.value <= 0) {
                console.log(`Player ${entity.name} died`);
                
                const gameState = Toxoid.API.getSingleton("GameState");
                if (gameState) {
                    gameState.lives -= 1;
                    
                    if (gameState.lives <= 0) {
                        this.setState(this.states.GAME_OVER);
                    } else {
                        this.respawnPlayer(entity);
                    }
                }
            }
        });
    }
    
    respawnPlayer(player) {
        console.log(`Respawning ${player.name}`);
        
        // Restore health
        const health = player.getComponent("Health");
        if (health) {
            health.value = health.maxValue;
        }
        
        // Move to respawn point
        const position = player.getComponent("Position");
        if (position) {
            position.x = 400; // Default respawn
            position.y = 300;
        }
        
        // Remove death marker
        if (player.has("Dead")) {
            player.remove("Dead"); // When implemented
        }
    }
    
    checkLevelComplete(iter) {
        if (iter.count > 0) {
            console.log("Level completed!");
            this.nextLevel();
        }
    }
    
    nextLevel() {
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.level += 1;
            console.log(`Advancing to level ${gameState.level}`);
        }
        
        // Load next level
        this.loadLevel(gameState.level);
    }
    
    loadLevel(levelNumber) {
        console.log(`Loading level ${levelNumber}`);
        
        this.setState(this.states.LOADING);
        
        // Clean up current level
        this.cleanupGameEntities();
        
        // Load new level (would load level data, spawn enemies, etc.)
        setTimeout(() => {
            this.setState(this.states.PLAYING);
        }, 1000);
    }
    
    restartGame() {
        console.log("Restarting game");
        
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            gameState.score = 0;
            gameState.level = 1;
            gameState.lives = 3;
            gameState.time = 0;
        }
        
        this.loadLevel(1);
    }
    
    pauseGameSystems() {
        // Would pause game systems if API available
        console.log("Pausing game systems");
    }
    
    resumeGameSystems() {
        // Would resume game systems if API available
        console.log("Resuming game systems");
    }
    
    cleanupGameEntities() {
        // Remove all game entities
        const gameEntities = Toxoid.Query.create("Position");
        gameEntities.each(entity => {
            if (!entity.has("Persistent")) {
                Toxoid.API.removeEntity(entity.id);
            }
        });
    }
    
    showGameOverScreen() {
        console.log("=== GAME OVER ===");
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState) {
            console.log(`Final Score: ${gameState.score}`);
            console.log(`Level Reached: ${gameState.level}`);
            console.log(`Time: ${gameState.time.toFixed(1)} seconds`);
        }
        console.log("Press SPACE to restart");
    }
    
    showMainMenu() {
        console.log("=== MAIN MENU ===");
        console.log("Press SPACE to start game");
    }
}

// Initialize game state manager
if (typeof Toxoid !== 'undefined') {
    const gameStateManager = new GameStateManager();
    
    // Expose globally for debugging
    globalThis.gameState = gameStateManager;
}
```

## Custom Component Creation

### Creating Data Components Dynamically

```javascript
// Example of creating and using custom components for a quest system
function createQuestSystem() {
    // Create quest-related components (these would be tag components for now)
    Toxoid.API.createComponent("QuestGiver");
    Toxoid.API.createComponent("QuestTarget");
    Toxoid.API.createComponent("QuestItem");
    Toxoid.API.createComponent("ActiveQuest");
    
    // Quest tracking system
    Toxoid.System.create(
        "QuestSystem",
        "Position, Player, ActiveQuest",
        Toxoid.Phases.ON_UPDATE,
        function(iter) {
            iter.entities().forEach(player => {
                updatePlayerQuests(player);
            });
        }
    );
    
    // Quest interaction system
    Toxoid.Observer.create({
        name: "QuestInteraction",
        query: "Position, QuestGiver",
        events: [Toxoid.ObserverEvents.OnAdd],
        callback: function(iter) {
            iter.entities().forEach(questGiver => {
                console.log(`Quest giver ${questGiver.name} spawned`);
                setupQuestGiver(questGiver);
            });
        }
    });
    
    console.log("Quest system initialized");
}

function updatePlayerQuests(player) {
    // Check for quest completion conditions
    const position = player.getComponent("Position");
    
    // Check if player is near quest targets
    checkQuestTargets(player, position);
    
    // Check if player has required quest items
    checkQuestItems(player);
}

function checkQuestTargets(player, playerPos) {
    const questTargets = Toxoid.Query.create("Position, QuestTarget");
    
    questTargets.each(target => {
        const targetPos = target.getComponent("Position");
        const distance = Math.sqrt(
            (playerPos.x - targetPos.x) ** 2 + 
            (playerPos.y - targetPos.y) ** 2
        );
        
        if (distance < 50) { // Within interaction range
            completeQuest(player, target);
        }
    });
}

function checkQuestItems(player) {
    // In a real implementation, this would check inventory components
    console.log(`Checking quest items for ${player.name}`);
}

function setupQuestGiver(questGiver) {
    // Set up quest giver properties
    console.log(`Setting up quest giver: ${questGiver.name}`);
    
    // Could add quest data as custom properties
    questGiver.questId = "find_treasure";
    questGiver.questText = "Find the hidden treasure!";
    questGiver.reward = 100;
}

function completeQuest(player, target) {
    console.log(`Quest completed by ${player.name} at target ${target.name}`);
    
    // Remove quest target
    Toxoid.API.removeEntity(target.id);
    
    // Award experience/items
    const experience = player.getComponent("Experience");
    if (experience) {
        experience.current += 50;
        console.log(`${player.name} gained 50 XP for quest completion`);
    }
}

// Initialize quest system
createQuestSystem();

// Create example quest entities
function createExampleQuest() {
    // Create quest giver
    const questGiver = Toxoid.API.createEntity("Village Elder");
    questGiver.add("Position");
    questGiver.add("QuestGiver");
    questGiver.add("Renderable");
    
    const giverPos = questGiver.getComponent("Position");
    giverPos.x = 200;
    giverPos.y = 200;
    
    // Create quest target
    const questTarget = Toxoid.API.createEntity("Treasure Chest");
    questTarget.add("Position");
    questTarget.add("QuestTarget");
    questTarget.add("Renderable");
    
    const targetPos = questTarget.getComponent("Position");
    targetPos.x = 600;
    targetPos.y = 400;
    
    console.log("Example quest created: Find the treasure chest!");
}

// Create the example quest
createExampleQuest();
```

These examples demonstrate the full capabilities of the WorldLink JavaScript scripting API, showing how to build complete game systems using entities, components, systems, observers, and queries. Each example can be used as a foundation for building more complex game logic and behaviors.