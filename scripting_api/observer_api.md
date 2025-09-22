# Observer API - Toxoid.Observer

The Observer API provides reactive programming capabilities, allowing you to respond to ECS events as they happen. Observers trigger when specific events occur on entities with matching components, enabling event-driven game logic.

## Table of Contents

- [Observer Overview](#observer-overview)
- [Observer Creation](#observer-creation)
- [Event Types](#event-types)
- [Observer Configuration](#observer-configuration)
- [Callback Interface](#callback-interface)
- [Reactive Patterns](#reactive-patterns)
- [Performance Considerations](#performance-considerations)

## Observer Overview

Observers watch for specific ECS events and execute callbacks when those events occur. Unlike systems that run every frame, observers only execute when relevant events happen, making them ideal for:

- **Component lifecycle tracking** - React when components are added/removed
- **Data change detection** - Respond to component value changes
- **Entity lifecycle management** - Handle entity creation/destruction
- **Event-driven logic** - Implement reactive behaviors

### Observer vs System

| Observer | System |
|----------|--------|
| Event-driven | Frame-driven |
| Triggers on changes | Runs every frame |
| Low CPU when idle | Constant CPU usage |
| Perfect for reactions | Perfect for continuous logic |

## Observer Creation

### Toxoid.Observer.create(config)

Creates and registers a new observer.

**Parameters:**
- `config` (object) - Observer configuration:
  - `name` (string) - Unique name for the observer
  - `query` (string) - Component query expression
  - `events` (array) - Array of event types to watch
  - `callback` (function) - Function to execute when events occur

**Returns:**
- `Observer` - Observer object, or `null` if creation failed

**Example:**
```javascript
const positionObserver = Toxoid.Observer.create({
    name: "PositionWatcher",
    query: "Position",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        console.log(`Position changed for ${iter.count} entities`);
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            console.log(`Entity ${entity.name} moved to (${pos.x}, ${pos.y})`);
        });
    }
});
```

### Simple Creation Example

```javascript
// Watch for new entities with Health component
Toxoid.Observer.create({
    name: "HealthAdded",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnAdd],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            console.log(`${entity.name} now has health component`);
            
            // Initialize health to full
            const health = entity.getComponent("Health");
            if (health) {
                health.value = health.maxValue;
            }
        });
    }
});
```

## Event Types

Use `Toxoid.ObserverEvents` constants for cleaner, more readable code:

### Available Events

- **`Toxoid.ObserverEvents.OnSet`** (0) - Component values changed
- **`Toxoid.ObserverEvents.OnAdd`** (1) - Component added to entity
- **`Toxoid.ObserverEvents.OnRemove`** (2) - Component removed from entity
- **`Toxoid.ObserverEvents.OnDelete`** (3) - Entity deleted
- **`Toxoid.ObserverEvents.OnDeleteTarget`** (4) - Target entity deleted
- **`Toxoid.ObserverEvents.OnTableCreate`** (5) - ECS table created
- **`Toxoid.ObserverEvents.OnTableDelete`** (6) - ECS table deleted

### Event Usage Examples

```javascript
// React to component addition
Toxoid.Observer.create({
    name: "ComponentAdded",
    query: "Position",
    events: [Toxoid.ObserverEvents.OnAdd],
    callback: function(iter) {
        console.log("Position component added to entities");
    }
});

// React to component changes
Toxoid.Observer.create({
    name: "ComponentChanged",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        console.log("Health values changed");
    }
});

// React to component removal
Toxoid.Observer.create({
    name: "ComponentRemoved",
    query: "Velocity",
    events: [Toxoid.ObserverEvents.OnRemove],
    callback: function(iter) {
        console.log("Velocity component removed");
    }
});

// React to entity deletion
Toxoid.Observer.create({
    name: "EntityDeleted",
    query: "Player",
    events: [Toxoid.ObserverEvents.OnDelete],
    callback: function(iter) {
        console.log("Player entity deleted");
    }
});
```

### Multiple Events

Watch for multiple event types in a single observer:

```javascript
Toxoid.Observer.create({
    name: "HealthLifecycle",
    query: "Health",
    events: [
        Toxoid.ObserverEvents.OnAdd,
        Toxoid.ObserverEvents.OnSet,
        Toxoid.ObserverEvents.OnRemove
    ],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health) {
                console.log(`Health event for ${entity.name}: ${health.value}/${health.maxValue}`);
            } else {
                console.log(`Health removed from ${entity.name}`);
            }
        });
    }
});
```

## Observer Configuration

### Query Expressions

Observers use the same query syntax as systems:

```javascript
// Single component
"Position"

// Multiple components (AND logic)
"Position, Health"

// Complex queries with tags
"Position, Health, Player"
```

### Event Filtering

Choose events carefully for performance:

```javascript
// Only watch for value changes (most common)
events: [Toxoid.ObserverEvents.OnSet]

// Only watch for component lifecycle
events: [Toxoid.ObserverEvents.OnAdd, Toxoid.ObserverEvents.OnRemove]

// Watch everything (less efficient)
events: [
    Toxoid.ObserverEvents.OnSet,
    Toxoid.ObserverEvents.OnAdd,
    Toxoid.ObserverEvents.OnRemove,
    Toxoid.ObserverEvents.OnDelete
]
```

## Callback Interface

Observer callbacks receive an iterator similar to system callbacks:

### Iterator Properties

- **`iter.count`** - Number of affected entities
- **`iter.entities()`** - Array of affected entities
- **`iter.deltaTime`** - Time information (if applicable)

### Callback Structure

```javascript
function observerCallback(iter) {
    console.log(`Observer triggered for ${iter.count} entities`);
    
    iter.entities().forEach(entity => {
        // Process each affected entity
        console.log("Affected entity:", entity.name);
        
        // Access component data
        const component = entity.getComponent("ComponentName");
        if (component) {
            // React to the event
        }
    });
}
```

### Error Handling

Always include error handling in observer callbacks:

```javascript
Toxoid.Observer.create({
    name: "SafeObserver",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        try {
            iter.entities().forEach(entity => {
                const health = entity.getComponent("Health");
                if (!health) {
                    console.warn(`Health component not found on ${entity.name}`);
                    return;
                }
                
                // Safe to process
                if (health.value <= 0) {
                    console.log(`${entity.name} health depleted`);
                }
            });
        } catch (error) {
            console.error("Error in SafeObserver:", error);
        }
    }
});
```

## Reactive Patterns

### Death Detection

```javascript
Toxoid.Observer.create({
    name: "DeathDetector",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health && health.value <= 0 && !entity.has("Dead")) {
                console.log(`${entity.name} has died!`);
                
                // Add death marker
                entity.add("Dead");
                
                // Drop items if it's a player
                if (entity.has("Player")) {
                    dropPlayerItems(entity);
                }
                
                // Award XP if it's an enemy
                if (entity.has("Enemy")) {
                    awardExperiencePoints(entity);
                }
            }
        });
    }
});
```

### Level Up System

```javascript
Toxoid.Observer.create({
    name: "LevelUpDetector",
    query: "Experience, Player",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const exp = entity.getComponent("Experience");
            const stats = entity.getComponent("Stats");
            
            if (exp && stats && exp.current >= exp.requiredForNext) {
                console.log(`${entity.name} leveled up!`);
                
                // Level up logic
                stats.level += 1;
                exp.current -= exp.requiredForNext;
                exp.requiredForNext = Math.floor(exp.requiredForNext * 1.2);
                
                // Restore health on level up
                const health = entity.getComponent("Health");
                if (health) {
                    health.value = health.maxValue;
                }
            }
        });
    }
});
```

### Quest Trigger System

```javascript
Toxoid.Observer.create({
    name: "QuestTrigger",
    query: "Position, Player",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(player => {
            const pos = player.getComponent("Position");
            
            // Check quest triggers
            checkQuestLocations(pos.x, pos.y, player);
        });
    }
});

function checkQuestLocations(x, y, player) {
    const questZones = [
        { x: 100, y: 100, radius: 50, questId: "village_entrance" },
        { x: 500, y: 300, radius: 30, questId: "treasure_location" }
    ];
    
    questZones.forEach(zone => {
        const distance = Math.sqrt((x - zone.x) ** 2 + (y - zone.y) ** 2);
        if (distance <= zone.radius) {
            triggerQuest(zone.questId, player);
        }
    });
}
```

### Inventory Management

```javascript
Toxoid.Observer.create({
    name: "InventoryWatcher",
    query: "Inventory",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const inventory = entity.getComponent("Inventory");
            
            // Check for inventory changes
            if (inventory.itemCount > inventory.maxItems) {
                console.log(`${entity.name} inventory is full!`);
                
                // Auto-drop excess items
                dropExcessItems(entity, inventory);
            }
            
            // Check for special item combinations
            checkItemCombinations(entity, inventory);
        });
    }
});
```

### Component Synchronization

```javascript
// Keep UI in sync with game state
Toxoid.Observer.create({
    name: "UISync",
    query: "Health, Player",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(player => {
            const health = player.getComponent("Health");
            updateHealthBar(health.value, health.maxValue);
        });
    }
});

// Keep position displays updated
Toxoid.Observer.create({
    name: "PositionDisplay",
    query: "Position, Player",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(player => {
            const pos = player.getComponent("Position");
            updateCoordinateDisplay(pos.x, pos.y);
        });
    }
});
```

## Performance Considerations

### Efficient Observer Design

```javascript
// Good - specific query with focused events
Toxoid.Observer.create({
    name: "PlayerHealthWatcher", 
    query: "Health, Player",           // Specific to players only
    events: [Toxoid.ObserverEvents.OnSet],  // Only value changes
    callback: function(iter) {
        // Focused processing
    }
});

// Less efficient - too broad
Toxoid.Observer.create({
    name: "HealthWatcher",
    query: "Health",                   // All entities with health
    events: [                          // All events
        Toxoid.ObserverEvents.OnSet,
        Toxoid.ObserverEvents.OnAdd,
        Toxoid.ObserverEvents.OnRemove
    ],
    callback: function(iter) {
        // May trigger very frequently
    }
});
```

### Batch Processing

Process multiple entities efficiently:

```javascript
Toxoid.Observer.create({
    name: "BatchProcessor",
    query: "Health, Enemy",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        if (iter.count === 0) return;
        
        // Batch process all entities
        const deadEnemies = [];
        
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health.value <= 0) {
                deadEnemies.push(entity);
            }
        });
        
        // Handle all deaths at once
        if (deadEnemies.length > 0) {
            processBatchDeath(deadEnemies);
        }
    }
});
```

### Debouncing Rapid Changes

Prevent excessive processing from rapid events:

```javascript
let lastProcessTime = 0;
const DEBOUNCE_MS = 100; // Process at most every 100ms

Toxoid.Observer.create({
    name: "DebouncedObserver",
    query: "Position, Player",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        const now = Date.now();
        if (now - lastProcessTime < DEBOUNCE_MS) {
            return; // Skip if too recent
        }
        lastProcessTime = now;
        
        // Process with debouncing
        iter.entities().forEach(entity => {
            // Expensive processing here
        });
    }
});
```

### Memory Management

Clean up references when entities are destroyed:

```javascript
const entityReferences = new Map();

Toxoid.Observer.create({
    name: "ReferenceTracker",
    query: "Player",
    events: [
        Toxoid.ObserverEvents.OnAdd,
        Toxoid.ObserverEvents.OnDelete
    ],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            if (entity.has("Player")) {
                // Entity added
                entityReferences.set(entity.id, entity);
            } else {
                // Entity deleted
                entityReferences.delete(entity.id);
            }
        });
    }
});
```

Observers provide a powerful reactive programming model that complements the traditional systems approach, enabling efficient event-driven game logic that responds immediately to state changes.