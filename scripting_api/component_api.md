# Component API - Component System

The Component API provides access to the Entity Component System's component data and manipulation. Components store data that defines entity properties and behavior, with automatic property accessors based on component schemas.

## Table of Contents

- [Component Overview](#component-overview)
- [Built-in Components](#built-in-components)
- [Component Access](#component-access)
- [Component Creation](#component-creation)
- [Schema System](#schema-system)
- [Performance Considerations](#performance-considerations)

## Component Overview

Components in WorldLink are data containers attached to entities. Each component type has a specific structure with typed fields that can be accessed and modified from JavaScript.

### Component Types

- **Data Components** - Store actual data with typed fields (Position, Health, etc.)
- **Tag Components** - Markers with no data, used for identification (Player, Enemy, etc.)
- **Singleton Components** - Global components not attached to entities (KeyboardInput, etc.)

## Built-in Components

### Position

Stores entity world position coordinates.

**Fields:**
- `x` (number) - X coordinate
- `y` (number) - Y coordinate

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Player");
entity.add("Position");

const pos = entity.getComponent("Position");
pos.x = 100;
pos.y = 200;
console.log(`Entity at (${pos.x}, ${pos.y})`);
```

### Health

Manages entity health/hit points.

**Fields:**
- `value` (number) - Current health value
- `maxValue` (number) - Maximum health value

**Example:**
```javascript
entity.add("Health");
const health = entity.getComponent("Health");
health.value = 80;
health.maxValue = 100;

// Calculate health percentage
const healthPercent = (health.value / health.maxValue) * 100;
```

### Velocity

Stores movement velocity for physics/movement systems.

**Fields:**
- `x` (number) - X velocity
- `y` (number) - Y velocity

**Example:**
```javascript
entity.add("Velocity");
const vel = entity.getComponent("Velocity");
vel.x = 50.0;  // Move right at 50 units/second
vel.y = -25.0; // Move up at 25 units/second
```

### Sprite

Contains sprite rendering information.

**Fields:**
- `textureId` (number) - Texture resource ID
- `width` (number) - Sprite width
- `height` (number) - Sprite height
- `scale` (number) - Sprite scale factor

**Example:**
```javascript
const sprite = entity.getComponent("Sprite");
if (sprite) {
    sprite.scale = 2.0; // Double the sprite size
    console.log(`Sprite size: ${sprite.width}x${sprite.height}`);
}
```

### Camera

Camera viewport and projection settings.

**Fields:**
- `zoom` (number) - Camera zoom level
- `viewportWidth` (number) - Viewport width
- `viewportHeight` (number) - Viewport height

**Example:**
```javascript
const camera = entity.getComponent("Camera");
camera.zoom = 1.5;
camera.viewportWidth = 800;
camera.viewportHeight = 600;
```

### KeyboardInput (Singleton)

Global keyboard input state.

**Fields:**
- `up` (boolean) - Up arrow key state
- `down` (boolean) - Down arrow key state
- `left` (boolean) - Left arrow key state
- `right` (boolean) - Right arrow key state
- `space` (boolean) - Space key state
- `escape` (boolean) - Escape key state

**Example:**
```javascript
const keyboard = Toxoid.API.getSingleton("KeyboardInput");
if (keyboard) {
    if (keyboard.up) {
        console.log("Up key pressed");
    }
    if (keyboard.space) {
        console.log("Space key pressed");
    }
}
```

### Tag Components

Common tag components for entity identification:

- **Player** - Marks player entities
- **Enemy** - Marks enemy entities  
- **LocalPlayer** - Marks the local player
- **Npc** - Marks NPC entities
- **Building** - Marks building entities
- **Terrain** - Marks terrain entities
- **Solid** - Marks solid/collidable entities
- **Trigger** - Marks trigger volume entities
- **Renderable** - Marks entities that should be rendered

**Example:**
```javascript
// Add tag components
entity.add("Player");
entity.add("LocalPlayer");
entity.add("Renderable");

// Check for tags
if (entity.has("Player")) {
    console.log("This is a player entity");
}
```

## Component Access

### Getting Components

Use `entity.getComponent(name)` to access component data:

```javascript
const entity = Toxoid.API.createEntity("TestEntity");
entity.add("Position");

const position = entity.getComponent("Position");
if (position) {
    // Access and modify fields
    position.x = 150;
    position.y = 250;
} else {
    console.warn("Entity missing Position component");
}
```

### Setting Component Data

Use `entity.setComponent(name, data)` to set component data:

```javascript
// Set position data
entity.setComponent("Position", { x: 100, y: 200 });

// Set health data
entity.setComponent("Health", { 
    value: 75, 
    maxValue: 100 
});

// Set velocity data
entity.setComponent("Velocity", { x: 10.0, y: -5.0 });
```

### Checking Component Existence

Use `entity.has(name)` to check if an entity has a component:

```javascript
if (entity.has("Health")) {
    const health = entity.getComponent("Health");
    if (health.value <= 0) {
        entity.add("Dead");
    }
}
```

### Direct Component Updates

Use `Toxoid.API.updateComponent()` for individual field updates:

```javascript
// Update specific field
Toxoid.API.updateComponent(entity.id, "Position", "x", 300);
Toxoid.API.updateComponent(entity.id, "Health", "value", 90);
```

## Component Creation

### Creating Tag Components

Create new tag components dynamically:

```javascript
// Create custom tag components
Toxoid.API.createComponent("CustomTag");
Toxoid.API.createComponent("QuestItem");
Toxoid.API.createComponent("Collectible");

// Use the new components
entity.add("CustomTag");
entity.add("QuestItem");
```

### Component Registry

List and manage registered components:

```javascript
// List all components
const components = Toxoid.API.listComponents();
components.forEach(comp => {
    console.log("Available component:", comp);
});

// Sync components from host
const syncCount = Toxoid.API.syncComponents();
console.log(`Synchronized ${syncCount} components`);
```

## Schema System

The schema system provides automatic property accessors for component fields based on their type definitions.

### Field Types

Components support various field types:

- **Bool** - Boolean values
- **I8, I16, I32, I64** - Signed integers
- **U8, U16, U32, U64** - Unsigned integers  
- **F32, F64** - Floating point numbers
- **String** - Text strings

### Automatic Property Access

Component fields are automatically accessible as properties:

```javascript
const position = entity.getComponent("Position");

// Direct property access (enabled by schema)
position.x = 100;        // Set X coordinate
position.y = 200;        // Set Y coordinate

// Properties are type-safe based on schema
const health = entity.getComponent("Health");
health.value = 85;       // Number field
health.maxValue = 100;   // Number field
```

### Schema-Based Validation

The system validates field types and provides error handling:

```javascript
try {
    const position = entity.getComponent("Position");
    position.x = "invalid"; // This will fail type validation
} catch (error) {
    console.error("Type validation error:", error);
}
```

## Performance Considerations

### Efficient Component Access

```javascript
// Cache component references when possible
const position = entity.getComponent("Position");
const velocity = entity.getComponent("Velocity");

// Update multiple fields
position.x += velocity.x * deltaTime;
position.y += velocity.y * deltaTime;
```

### Batch Operations

Use deferred operations for bulk component modifications:

```javascript
Toxoid.API.deferBegin();

// Batch component operations
entities.forEach(entity => {
    if (entity.has("Position")) {
        const pos = entity.getComponent("Position");
        pos.x += 10;
    }
});

Toxoid.API.deferEnd();
```

### Component Pooling Pattern

Reuse components instead of constantly adding/removing:

```javascript
// Instead of removing/adding components
// Use enable/disable patterns with tag components

// Disable enemy
entity.add("Disabled");

// Enable enemy  
if (entity.has("Disabled")) {
    entity.remove("Disabled"); // When implemented
}
```

## Error Handling

### Safe Component Access

Always check for component existence:

```javascript
function updateMovement(entity, deltaTime) {
    const position = entity.getComponent("Position");
    const velocity = entity.getComponent("Velocity");
    
    if (!position || !velocity) {
        console.warn(`Entity ${entity.name} missing required components`);
        return;
    }
    
    position.x += velocity.x * deltaTime;
    position.y += velocity.y * deltaTime;
}
```

### Component Addition Validation

```javascript
function ensureComponents(entity, requiredComponents) {
    requiredComponents.forEach(componentName => {
        if (!entity.has(componentName)) {
            const success = entity.add(componentName);
            if (!success) {
                console.error(`Failed to add ${componentName} to ${entity.name}`);
            }
        }
    });
}

ensureComponents(player, ["Position", "Health", "Sprite"]);
```

## Common Patterns

### Component Initialization

```javascript
function initializePlayer(entity) {
    // Add required components
    entity.add("Position");
    entity.add("Health");
    entity.add("Velocity");
    entity.add("Player");
    entity.add("LocalPlayer");
    
    // Initialize component data
    entity.setComponent("Position", { x: 400, y: 300 });
    entity.setComponent("Health", { value: 100, maxValue: 100 });
    entity.setComponent("Velocity", { x: 0, y: 0 });
}
```

### Component State Management

```javascript
function updateHealthBar(entity) {
    const health = entity.getComponent("Health");
    if (!health) return;
    
    const healthPercent = health.value / health.maxValue;
    
    if (healthPercent <= 0 && !entity.has("Dead")) {
        entity.add("Dead");
        console.log(`${entity.name} has died`);
    } else if (healthPercent > 0 && entity.has("Dead")) {
        entity.remove("Dead"); // When implemented
        console.log(`${entity.name} has been revived`);
    }
}
```

### Component Query Patterns

```javascript
// Find all entities with specific components
function findPlayersWithLowHealth() {
    const query = Toxoid.Query.create("Position, Health, Player");
    const results = [];
    
    query.each(entity => {
        const health = entity.getComponent("Health");
        if (health && health.value < health.maxValue * 0.3) {
            results.push(entity);
        }
    });
    
    return results;
}
```

The component system provides a flexible and type-safe way to manage entity data while maintaining high performance through efficient ECS operations and schema-based property access.