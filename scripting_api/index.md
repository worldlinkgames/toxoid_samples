# WorldLink JavaScript Scripting API

The WorldLink Rust WASM game engine provides a comprehensive JavaScript scripting API built on QuickJS, allowing developers to create dynamic game logic, behaviors, and interactive systems using familiar JavaScript syntax while leveraging the power of Rust's Entity Component System (ECS) architecture.

## Overview

The scripting system exposes the Toxoid Engine's core functionality through the global `Toxoid` object, providing access to:

- **Entity management** - Create, manipulate, and query game entities
- **Component system** - Work with ECS components and their data  
- **System registration** - Create custom update systems and logic
- **Observer pattern** - React to ECS events and state changes
- **Query API** - Find entities matching component patterns
- **Rendering API** - Create sprites, animations, shapes, and visual effects
- **Input handling** - Process keyboard, mouse, and other input events
- **Camera control** - Manage viewport and camera transformations

## Getting Started

### Enabling Scripting

The scripting system is an optional feature that must be enabled during compilation:

```bash
# Build with scripting support
cargo build --features scripting

# For WebAssembly builds
make build-em FEATURES=scripting
```

### Script Location

JavaScript scripts are loaded from the `assets/scripts/` directory at startup and can be hot-reloaded during development. Scripts have immediate access to the `Toxoid` global object and can begin executing game logic.

### Basic Example

```javascript
// Create a new entity with a position
const player = Toxoid.API.createEntity("Player");
player.add("Position");
player.add("Sprite");

// Get and modify the position component
const position = player.getComponent("Position");
position.x = 100;
position.y = 200;

// Create a system to move the player
Toxoid.System.create("PlayerMovement", "Position, Player", Toxoid.Phases.ON_UPDATE, 
    function(iter) {
        iter.entities().forEach(entity => {
            const pos = entity.getComponent("Position");
            pos.x += 1; // Move right
        });
    }
);
```

## API Structure

The scripting API is organized into several main namespaces:

### Global Objects

- **`Toxoid`** - Main API namespace
- **`Toxoid.API`** - Core engine functions (rendering, entities, singletons)
- **`Toxoid.Entity`** - Entity class constructor and utilities
- **`Toxoid.System`** - System registration and management
- **`Toxoid.Query`** - Entity querying functionality
- **`Toxoid.Observer`** - Event observation and reactive patterns
- **`console`** - JavaScript console for logging and debugging

### Enums and Constants

- **`Toxoid.Phases`** - System execution phases (ON_UPDATE, ON_START, etc.)
- **`Toxoid.Events`** - ECS event types (ON_ADD, ON_REMOVE, ON_SET, etc.)
- **`Toxoid.ObserverEvents`** - Observer event constants for cleaner code

## Key Features

### Entity Component System (ECS)

The scripting API provides full access to the underlying Flecs ECS:

```javascript
// Create entities
const entity = Toxoid.API.createEntity("MyEntity");

// Add components
entity.add("Position");
entity.add("Health");

// Check components
if (entity.has("Position")) {
    const pos = entity.getComponent("Position");
    pos.x = 50;
}
```

### System Registration

Create custom update systems that run every frame:

```javascript
Toxoid.System.create("MovementSystem", "Position, Velocity", Toxoid.Phases.ON_UPDATE,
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

### Observer Pattern

React to ECS events as they happen:

```javascript
Toxoid.Observer.create({
    name: "HealthWatcher",
    query: "Health",
    events: [Toxoid.ObserverEvents.OnSet],
    callback: function(iter) {
        iter.entities().forEach(entity => {
            const health = entity.getComponent("Health");
            if (health.value <= 0) {
                console.log("Entity died:", entity.name);
            }
        });
    }
});
```

### Rendering and Graphics

Create visual elements directly from JavaScript:

```javascript
// Load and create sprites
const sprite = Toxoid.API.loadSprite("assets/player.png");

// Create geometric shapes
const rect = Toxoid.API.filledRect(10, 10, 50, 50, {r: 1, g: 0, b: 0, a: 1});

// Spine skeletal animations
const character = Toxoid.API.loadSpineAnimation(
    "character.atlas", 
    "character.skel", 
    "character.png", 
    true
);
```

## Performance Considerations

The scripting system is designed for high performance:

- **Memory limits** - 50MB memory limit with 1MB stack size
- **Efficient ECS access** - Direct bindings to Rust ECS for minimal overhead
- **Bulk operations** - Batch component updates for better performance
- **Schema-based components** - Automatic property accessors for type safety

## Error Handling

The system includes comprehensive error handling:

```javascript
try {
    const entity = Toxoid.API.createEntity();
    entity.add("InvalidComponent");
} catch (error) {
    console.error("Failed to add component:", error);
}
```

## Available Components

The system provides access to built-in engine components:

- **Position** - Entity world position (x, y coordinates)
- **Sprite** - Sprite rendering data
- **Health** - Entity health/hit points
- **Velocity** - Movement velocity
- **Camera** - Camera viewport settings
- **KeyboardInput** - Keyboard state singleton
- And many more...

## Documentation Sections

- **[Core API](core_api.md)** - Toxoid.API namespace and core functions
- **[Entity API](entity_api.md)** - Entity creation, destruction, and manipulation
- **[Component API](component_api.md)** - Component system and data access
- **[System API](system_api.md)** - Custom system registration and lifecycle
- **[Observer API](observer_api.md)** - Event handling and reactive programming
- **[Query API](query_api.md)** - Entity querying and iteration
- **[Examples](examples.md)** - Practical examples and common patterns

## Best Practices

- **Use descriptive names** - Name entities and systems clearly
- **Batch operations** - Update multiple entities together when possible
- **Handle errors** - Always check for null/undefined components
- **Leverage observers** - Use reactive patterns instead of polling
- **Profile performance** - Use console.log to debug system execution

The WorldLink scripting API provides a powerful yet accessible way to create dynamic game content while maintaining the performance benefits of the underlying Rust engine.