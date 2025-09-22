# Query API - Toxoid.Query

The Query API provides powerful entity searching and iteration capabilities, allowing you to find entities that match specific component patterns. Queries are the foundation of the ECS system, used by both systems and observers to locate relevant entities.

## Table of Contents

- [Query Overview](#query-overview)
- [Query Creation](#query-creation)
- [Query Syntax](#query-syntax)
- [Query Execution](#query-execution)
- [Iteration Methods](#iteration-methods)
- [Performance Optimization](#performance-optimization)
- [Advanced Patterns](#advanced-patterns)

## Query Overview

Queries are expressions that find entities based on their component composition. They provide:

- **Component filtering** - Find entities with specific components
- **Efficient iteration** - Process matching entities in batches
- **Real-time results** - Always reflect current ECS state
- **Type safety** - Components are validated at query time

### Query Lifecycle

1. **Create query** with component expression
2. **Execute query** to find matching entities
3. **Iterate results** to process entities
4. **Re-execute** as needed (queries are not cached)

## Query Creation

### Toxoid.Query.create(expression)

Creates a new query with the specified component expression.

**Parameters:**
- `expression` (string) - Component query expression

**Returns:**
- `Query` - Query object for execution and iteration

**Example:**
```javascript
// Create a query for entities with Position and Velocity
const movingQuery = Toxoid.Query.create("Position, Velocity");

// Create a query for player entities
const playerQuery = Toxoid.Query.create("Position, Health, Player");

// Create a query for renderable entities
const renderQuery = Toxoid.Query.create("Position, Sprite, Renderable");
```

### One-time Query Pattern

For immediate results without storing the query:

```javascript
// Find all enemies and process immediately
Toxoid.Query.create("Position, Health, Enemy").each(entity => {
    const health = entity.getComponent("Health");
    if (health.value < health.maxValue * 0.5) {
        console.log(`${entity.name} is wounded`);
    }
});
```

## Query Syntax

Query expressions define which entities match based on their components.

### Basic Syntax

```javascript
// Single component
"Position"

// Multiple components (AND logic)
"Position, Velocity"

// Components with tags
"Position, Health, Player"

// Complex combinations
"Position, Sprite, Health, Enemy"
```

### Component Requirements

All specified components must be present on an entity for it to match:

```javascript
// Entity must have ALL of these components
const query = Toxoid.Query.create("Position, Velocity, Health");

// This entity MATCHES (has all required components)
const entity1 = Toxoid.API.createEntity("Player");
entity1.add("Position");
entity1.add("Velocity");
entity1.add("Health");
entity1.add("Sprite"); // Extra components are OK

// This entity DOES NOT MATCH (missing Health)
const entity2 = Toxoid.API.createEntity("Bullet");
entity2.add("Position");
entity2.add("Velocity");
// Missing Health component
```

### Tag Component Filtering

Use tag components to create specific entity groups:

```javascript
// Only player entities
"Position, Player"

// Only enemy entities
"Health, Enemy"

// Only NPCs
"Position, Health, Npc"

// Only renderable objects
"Position, Sprite, Renderable"

// Dead entities
"Health, Dead"
```

## Query Execution

### Immediate Execution

Queries execute immediately when you call iteration methods:

```javascript
const query = Toxoid.Query.create("Position, Health");

// Execute and get results
const entities = query.toArray();
console.log(`Found ${entities.length} entities with Position and Health`);
```

### Real-time Results

Queries always reflect the current ECS state:

```javascript
const playerQuery = Toxoid.Query.create("Player, Health");

// Initial count
console.log("Players:", playerQuery.count()); // e.g., 1

// Create new player
const newPlayer = Toxoid.API.createEntity("Player2");
newPlayer.add("Player");
newPlayer.add("Health");

// Count updates automatically
console.log("Players:", playerQuery.count()); // e.g., 2
```

## Iteration Methods

### each(callback)

Iterates over each matching entity, calling the callback function.

**Parameters:**
- `callback` (function) - Function called for each entity

**Example:**
```javascript
const query = Toxoid.Query.create("Position, Velocity");

query.each(entity => {
    const pos = entity.getComponent("Position");
    const vel = entity.getComponent("Velocity");
    
    console.log(`${entity.name} at (${pos.x}, ${pos.y}) moving (${vel.x}, ${vel.y})`);
});
```

### toArray()

Returns all matching entities as an array.

**Returns:**
- `Array<Entity>` - Array of entity objects

**Example:**
```javascript
const query = Toxoid.Query.create("Health, Enemy");
const enemies = query.toArray();

console.log(`Found ${enemies.length} enemies`);

enemies.forEach(enemy => {
    const health = enemy.getComponent("Health");
    console.log(`Enemy ${enemy.name}: ${health.value}/${health.maxValue} HP`);
});
```

### count()

Returns the number of matching entities without creating entity objects.

**Returns:**
- `number` - Count of matching entities

**Example:**
```javascript
const playerQuery = Toxoid.Query.create("Player");
const enemyQuery = Toxoid.Query.create("Enemy");

console.log(`Players: ${playerQuery.count()}`);
console.log(`Enemies: ${enemyQuery.count()}`);

// Efficient existence check
if (playerQuery.count() === 0) {
    console.log("Game Over - No players remaining");
}
```

### first()

Returns the first matching entity, or null if none found.

**Returns:**
- `Entity` - First matching entity, or `null`

**Example:**
```javascript
const playerQuery = Toxoid.Query.create("Player, LocalPlayer");
const localPlayer = playerQuery.first();

if (localPlayer) {
    console.log("Local player:", localPlayer.name);
    const pos = localPlayer.getComponent("Position");
    console.log(`Player position: (${pos.x}, ${pos.y})`);
} else {
    console.log("No local player found");
}
```

## Performance Optimization

### Query Specificity

More specific queries perform better:

```javascript
// Good - specific query
const specificQuery = Toxoid.Query.create("Position, Health, Player");

// Less efficient - too broad
const broadQuery = Toxoid.Query.create("Position");
```

### Query Reuse

Reuse query objects when possible:

```javascript
// Good - reuse query object
class EnemyManager {
    constructor() {
        this.enemyQuery = Toxoid.Query.create("Position, Health, Enemy");
    }
    
    updateEnemies() {
        this.enemyQuery.each(enemy => {
            this.updateEnemyAI(enemy);
        });
    }
}

// Less efficient - recreate query each time
function updateEnemies() {
    Toxoid.Query.create("Position, Health, Enemy").each(enemy => {
        updateEnemyAI(enemy);
    });
}
```

### Batch Processing

Process entities in batches for better performance:

```javascript
const query = Toxoid.Query.create("Position, Velocity");
const entities = query.toArray();

// Batch process all entities
for (let i = 0; i < entities.length; i++) {
    const entity = entities[i];
    const pos = entity.getComponent("Position");
    const vel = entity.getComponent("Velocity");
    
    // Update position
    pos.x += vel.x * deltaTime;
    pos.y += vel.y * deltaTime;
}
```

### Conditional Processing

Skip expensive operations when no entities match:

```javascript
const enemyQuery = Toxoid.Query.create("Health, Enemy");

// Skip AI processing if no enemies
if (enemyQuery.count() === 0) {
    return;
}

// Process enemy AI
enemyQuery.each(enemy => {
    runExpensiveAI(enemy);
});
```

## Advanced Patterns

### Query Composition

Build complex queries by combining different patterns:

```javascript
// Find wounded allies
const woundedAllies = Toxoid.Query.create("Health, Ally");
const wounded = woundedAllies.toArray().filter(entity => {
    const health = entity.getComponent("Health");
    return health.value < health.maxValue * 0.5;
});

// Find enemies in range
const nearbyEnemies = Toxoid.Query.create("Position, Enemy");
function getEnemiesInRange(centerX, centerY, range) {
    return nearbyEnemies.toArray().filter(entity => {
        const pos = entity.getComponent("Position");
        const distance = Math.sqrt((pos.x - centerX) ** 2 + (pos.y - centerY) ** 2);
        return distance <= range;
    });
}
```

### Dynamic Query Building

Build queries based on runtime conditions:

```javascript
function createTargetQuery(includeAllies, includeDead) {
    let components = ["Position", "Health"];
    
    if (!includeAllies) {
        components.push("Enemy");
    }
    
    if (!includeDead) {
        // Note: Would exclude Dead component when NOT logic is available
    }
    
    return Toxoid.Query.create(components.join(", "));
}

const hostileQuery = createTargetQuery(false, false);
const allLivingQuery = createTargetQuery(true, false);
```

### Query Caching Pattern

Cache query results when appropriate:

```javascript
class QueryCache {
    constructor() {
        this.cache = new Map();
        this.cacheTime = new Map();
        this.CACHE_LIFETIME = 100; // milliseconds
    }
    
    getCachedQuery(expression) {
        const now = Date.now();
        const lastTime = this.cacheTime.get(expression) || 0;
        
        if (now - lastTime > this.CACHE_LIFETIME) {
            // Cache expired, refresh
            const query = Toxoid.Query.create(expression);
            const results = query.toArray();
            
            this.cache.set(expression, results);
            this.cacheTime.set(expression, now);
            
            return results;
        }
        
        return this.cache.get(expression) || [];
    }
}
```

### Spatial Queries

Combine ECS queries with spatial filtering:

```javascript
class SpatialQuery {
    constructor() {
        this.positionQuery = Toxoid.Query.create("Position");
    }
    
    getEntitiesInArea(x, y, width, height) {
        return this.positionQuery.toArray().filter(entity => {
            const pos = entity.getComponent("Position");
            return pos.x >= x && pos.x <= x + width &&
                   pos.y >= y && pos.y <= y + height;
        });
    }
    
    getEntitiesInRadius(centerX, centerY, radius) {
        return this.positionQuery.toArray().filter(entity => {
            const pos = entity.getComponent("Position");
            const distance = Math.sqrt(
                (pos.x - centerX) ** 2 + (pos.y - centerY) ** 2
            );
            return distance <= radius;
        });
    }
    
    getNearestEntity(targetX, targetY, maxDistance = Infinity) {
        let nearest = null;
        let nearestDistance = maxDistance;
        
        this.positionQuery.each(entity => {
            const pos = entity.getComponent("Position");
            const distance = Math.sqrt(
                (pos.x - targetX) ** 2 + (pos.y - targetY) ** 2
            );
            
            if (distance < nearestDistance) {
                nearest = entity;
                nearestDistance = distance;
            }
        });
        
        return nearest;
    }
}
```

### Query-based Systems

Use queries as the foundation for game systems:

```javascript
// Collision detection system using queries
class CollisionSystem {
    constructor() {
        this.staticQuery = Toxoid.Query.create("Position, Collider, Static");
        this.dynamicQuery = Toxoid.Query.create("Position, Collider, Velocity");
    }
    
    update() {
        const staticEntities = this.staticQuery.toArray();
        const dynamicEntities = this.dynamicQuery.toArray();
        
        // Check dynamic vs static collisions
        dynamicEntities.forEach(dynamic => {
            staticEntities.forEach(static => {
                this.checkCollision(dynamic, static);
            });
        });
        
        // Check dynamic vs dynamic collisions
        for (let i = 0; i < dynamicEntities.length; i++) {
            for (let j = i + 1; j < dynamicEntities.length; j++) {
                this.checkCollision(dynamicEntities[i], dynamicEntities[j]);
            }
        }
    }
    
    checkCollision(entity1, entity2) {
        // Collision detection logic
    }
}
```

### Debug Queries

Use queries for debugging and development:

```javascript
// Debug function to show ECS state
function debugECS() {
    console.log("=== ECS Debug Info ===");
    
    const allEntities = Toxoid.Query.create("Position");
    console.log(`Total entities with Position: ${allEntities.count()}`);
    
    const players = Toxoid.Query.create("Player");
    console.log(`Player entities: ${players.count()}`);
    
    const enemies = Toxoid.Query.create("Enemy");
    console.log(`Enemy entities: ${enemies.count()}`);
    
    const dead = Toxoid.Query.create("Dead");
    console.log(`Dead entities: ${dead.count()}`);
    
    // Show component distribution
    const withHealth = Toxoid.Query.create("Health");
    const withVelocity = Toxoid.Query.create("Velocity");
    const withSprite = Toxoid.Query.create("Sprite");
    
    console.log(`Entities with Health: ${withHealth.count()}`);
    console.log(`Entities with Velocity: ${withVelocity.count()}`);
    console.log(`Entities with Sprite: ${withSprite.count()}`);
}

// Call during development
debugECS();
```

Queries provide the foundation for all ECS operations, enabling efficient and flexible entity processing that scales well with game complexity.