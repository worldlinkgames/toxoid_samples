# System API - Toxoid.System

The System API allows you to register custom update systems that run every frame or during specific phases of the game loop. Systems are the primary way to implement game logic and behaviors that operate on entities with specific component combinations.

## Table of Contents

- [System Overview](#system-overview)
- [System Creation](#system-creation)
- [System Phases](#system-phases)
- [Query Expressions](#query-expressions)
- [System Execution](#system-execution)
- [Iterator Interface](#iterator-interface)
- [Performance Optimization](#performance-optimization)

## System Overview

Systems in WorldLink are functions that:

1. **Query entities** based on component requirements
2. **Execute logic** on matching entities every frame
3. **Run in specific phases** of the game loop (update, render, etc.)
4. **Receive timing information** like delta time

Systems enable data-driven programming where game logic is separated from data storage.

### System Lifecycle

1. **Registration** - System is registered with query and callback
2. **Query execution** - ECS finds entities matching the query
3. **Callback execution** - Your function runs with entity results
4. **Repeat** - Process repeats every frame or phase

## System Creation

### Toxoid.System.create(name, query, phase, callback)

Creates and registers a new system.

**Parameters:**
- `name` (string) - Unique name for the system
- `query` (string) - Component query expression
- `phase` (number) - Execution phase (use `Toxoid.Phases` constants)
- `callback` (function) - Function to execute with entity results

**Returns:**
- `System` - System object, or `null` if creation failed

**Example:**
```javascript
const movementSystem = Toxoid.System.create(
    "MovementSystem",
    "Position, Velocity",
    Toxoid.Phases.ON_UPDATE,
    function(iter) {
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            const vel = entity.getComponent("Velocity");
            
            pos.x += vel.x * iter.deltaTime;
            pos.y += vel.y * iter.deltaTime;
        });
    }
);
```

### Alternative Creation Pattern

You can also create systems using object syntax:

```javascript
Toxoid.System.create({
    name: "HealthSystem",
    query: "Health, Player",
    phase: Toxoid.Phases.ON_UPDATE,
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health.value <= 0) {
                console.log(`Player ${entity.name} died`);
                entity.add("Dead");
            }
        });
    }
});
```

## System Phases

Systems execute during specific phases of the game loop. Use `Toxoid.Phases` constants:

### Available Phases

- **`Toxoid.Phases.ON_START`** (0) - Run once at system startup
- **`Toxoid.Phases.ON_LOAD`** (1) - Run when loading resources
- **`Toxoid.Phases.POST_LOAD`** (2) - Run after loading completes
- **`Toxoid.Phases.PRE_UPDATE`** (3) - Run before main update
- **`Toxoid.Phases.ON_UPDATE`** (4) - Main update phase (most common)
- **`Toxoid.Phases.ON_VALIDATE`** (5) - Validation and error checking
- **`Toxoid.Phases.POST_UPDATE`** (6) - Run after main update
- **`Toxoid.Phases.PRE_STORE`** (7) - Before storing/saving
- **`Toxoid.Phases.ON_STORE`** (8) - During save operations

### Phase Usage Examples

```javascript
// Initialization system
Toxoid.System.create("InitSystem", "Player", Toxoid.Phases.ON_START, 
    function(iter) {
        console.log("Game starting up...");
        iter.entities().forEach(entity => {
            console.log("Initializing player:", entity.name);
        });
    }
);

// Main gameplay system
Toxoid.System.create("GameplaySystem", "Position, Player", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        // Runs every frame
    }
);

// Cleanup system
Toxoid.System.create("CleanupSystem", "Dead", Toxoid.Phases.POST_UPDATE,
    function(iter) {
        iter.entities().forEach(entity => {
            console.log("Cleaning up dead entity:", entity.name);
            entity.destroy();
        });
    }
);
```

## Query Expressions

Query expressions define which entities a system operates on based on their components.

### Basic Queries

```javascript
// Entities with Position component
"Position"

// Entities with both Position AND Velocity
"Position, Velocity"

// Entities with Position, Velocity, AND Health
"Position, Velocity, Health"
```

### Query Syntax

The current implementation supports:
- **Comma-separated components** - All components must be present (AND logic)
- **Component names** - Exact component name matching

```javascript
// Movement system - needs position and velocity
Toxoid.System.create("MovementSystem", "Position, Velocity", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        // All entities here have BOTH Position AND Velocity
    }
);

// Player-specific system
Toxoid.System.create("PlayerSystem", "Position, Health, Player", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        // All entities here have Position, Health, AND Player tag
    }
);
```

### Query Performance

- **Specific queries** perform better than broad queries
- **Tag components** are efficient for filtering
- **Minimize component requirements** to what you actually need

```javascript
// Good - specific query
"Position, Velocity, Player"

// Less efficient - too broad
"Position"  // Matches many entities

// Good - uses tag for filtering
"Health, Enemy"  // Only enemy entities with health
```

## System Execution

### Callback Function Structure

System callbacks receive an iterator object with information about matching entities:

```javascript
function systemCallback(iter) {
    // iter.deltaTime - Time since last frame (seconds)
    // iter.count - Number of matching entities
    // iter.entities() - Array of entity objects
    
    console.log(`Processing ${iter.count} entities`);
    console.log(`Delta time: ${iter.deltaTime} seconds`);
    
    iter.entities().forEach(entity => {
        // Process each entity
    });
}
```

### Delta Time Usage

Use `iter.deltaTime` for frame-rate independent movement:

```javascript
Toxoid.System.create("MovementSystem", "Position, Velocity", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        const deltaTime = iter.deltaTime;
        
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            const vel = entity.getComponent("Velocity");
            
            // Frame-rate independent movement
            pos.x += vel.x * deltaTime;
            pos.y += vel.y * deltaTime;
        });
    }
);
```

### Error Handling in Systems

Always include error handling in system callbacks:

```javascript
Toxoid.System.create("SafeSystem", "Position, Health", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        try {
            iter.entities().forEach(entity => {
                const pos = entity.getComponent("Position");
                const health = entity.getComponent("Health");
                
                if (!pos || !health) {
                    console.warn(`Entity ${entity.name} missing components`);
                    return;
                }
                
                // Safe to process
                if (health.value <= 0) {
                    console.log(`Entity ${entity.name} died at (${pos.x}, ${pos.y})`);
                }
            });
        } catch (error) {
            console.error("Error in SafeSystem:", error);
        }
    }
);
```

## Iterator Interface

The iterator object passed to system callbacks provides methods for working with query results:

### iter.entities()

Returns an array of entities matching the query.

**Returns:**
- `Array<Entity>` - Array of entity objects

**Example:**
```javascript
function(iter) {
    const entities = iter.entities();
    console.log(`Found ${entities.length} entities`);
    
    entities.forEach(entity => {
        console.log("Processing entity:", entity.name);
    });
}
```

### iter.count

Number of entities matching the query.

**Type:** `number`

**Example:**
```javascript
function(iter) {
    if (iter.count === 0) {
        console.log("No entities found");
        return;
    }
    
    console.log(`Processing ${iter.count} entities`);
}
```

### iter.deltaTime

Time elapsed since the last frame in seconds.

**Type:** `number`

**Example:**
```javascript
function(iter) {
    const dt = iter.deltaTime;
    console.log(`Frame time: ${(dt * 1000).toFixed(2)}ms`);
    
    // Use for animations
    iter.entities().forEach(entity => {
        const animation = entity.getComponent("Animation");
        if (animation) {
            animation.time += dt;
        }
    });
}
```

## Performance Optimization

### Efficient System Design

```javascript
// Good - cache expensive operations
const MOVEMENT_SPEED = 100;
Toxoid.System.create("MovementSystem", "Position, Velocity", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        const deltaTime = iter.deltaTime;
        const entities = iter.entities();
        
        for (let i = 0; i < entities.length; i++) {
            const entity = entities[i];
            const pos = entity.getComponent("Position");
            const vel = entity.getComponent("Velocity");
            
            pos.x += vel.x * deltaTime;
            pos.y += vel.y * deltaTime;
        }
    }
);
```

### System Ordering

Systems run in registration order within each phase. Control execution order by registering systems in sequence:

```javascript
// Register in desired order
Toxoid.System.create("InputSystem", "KeyboardInput", Toxoid.Phases.PRE_UPDATE, handleInput);
Toxoid.System.create("MovementSystem", "Position, Velocity", Toxoid.Phases.ON_UPDATE, updateMovement);
Toxoid.System.create("CollisionSystem", "Position, Collider", Toxoid.Phases.ON_UPDATE, checkCollisions);
Toxoid.System.create("RenderSystem", "Position, Sprite", Toxoid.Phases.POST_UPDATE, updateRendering);
```

### Conditional System Execution

Skip processing when not needed:

```javascript
Toxoid.System.create("AISystem", "Position, AI, Enemy", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        // Skip if no entities
        if (iter.count === 0) return;
        
        // Skip if game is paused
        const gameState = Toxoid.API.getSingleton("GameState");
        if (gameState && gameState.paused) return;
        
        // Process AI
        iter.entities().forEach(entity => {
            updateAI(entity, iter.deltaTime);
        });
    }
);
```

## Common System Patterns

### Physics System

```javascript
Toxoid.System.create("PhysicsSystem", "Position, Velocity, Physics", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        const gravity = -9.8;
        const deltaTime = iter.deltaTime;
        
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            const vel = entity.getComponent("Velocity");
            const physics = entity.getComponent("Physics");
            
            if (physics.useGravity) {
                vel.y += gravity * deltaTime;
            }
            
            pos.x += vel.x * deltaTime;
            pos.y += vel.y * deltaTime;
        });
    }
);
```

### Animation System

```javascript
Toxoid.System.create("AnimationSystem", "Sprite, Animation", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        iter.entities().forEach(entity => {
            const sprite = entity.getComponent("Sprite");
            const animation = entity.getComponent("Animation");
            
            animation.currentTime += iter.deltaTime;
            
            if (animation.currentTime >= animation.frameTime) {
                animation.currentFrame = (animation.currentFrame + 1) % animation.totalFrames;
                animation.currentTime = 0;
                
                // Update sprite frame
                sprite.frameIndex = animation.currentFrame;
            }
        });
    }
);
```

### Health System

```javascript
Toxoid.System.create("HealthSystem", "Health", Toxoid.Phases.ON_UPDATE,
    function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            
            // Clamp health to valid range
            health.value = Math.max(0, Math.min(health.value, health.maxValue));
            
            // Handle death
            if (health.value <= 0 && !entity.has("Dead")) {
                entity.add("Dead");
                console.log(`${entity.name} has died`);
            }
            
            // Handle revival
            if (health.value > 0 && entity.has("Dead")) {
                entity.remove("Dead"); // When implemented
                console.log(`${entity.name} has been revived`);
            }
        });
    }
);
```

### Input System

```javascript
Toxoid.System.create("InputSystem", "Position, Player", Toxoid.Phases.PRE_UPDATE,
    function(iter) {
        const keyboard = Toxoid.API.getSingleton("KeyboardInput");
        if (!keyboard) return;
        
        const MOVE_SPEED = 200; // units per second
        const moveDistance = MOVE_SPEED * iter.deltaTime;
        
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            
            if (keyboard.left) pos.x -= moveDistance;
            if (keyboard.right) pos.x += moveDistance;
            if (keyboard.up) pos.y -= moveDistance;
            if (keyboard.down) pos.y += moveDistance;
        });
    }
);
```

Systems provide a powerful and flexible way to implement game logic while maintaining clean separation between data and behavior in the ECS architecture.