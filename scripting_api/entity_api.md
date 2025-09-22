# Entity API - Toxoid.Entity

The `Toxoid.Entity` class provides the primary interface for working with entities in the ECS. Entities are lightweight identifiers that serve as containers for components and can be created, manipulated, and destroyed through the JavaScript API.

## Table of Contents

- [Entity Creation](#entity-creation)
- [Entity Properties](#entity-properties)
- [Component Management](#component-management)
- [Entity Relationships](#entity-relationships)
- [Utility Methods](#utility-methods)
- [Static Methods](#static-methods)

## Entity Creation

### Constructor: new Toxoid.Entity(name?)

Creates a new entity with an optional name.

**Parameters:**
- `name` (string, optional) - Name for the entity

**Returns:**
- `Entity` - New entity instance

**Example:**
```javascript
// Create anonymous entity
const entity = new Toxoid.Entity();

// Create named entity
const player = new Toxoid.Entity("Player");
```

### Toxoid.Entity.fromId(entityId)

Creates an entity wrapper from an existing entity ID.

**Parameters:**
- `entityId` (number) - Existing entity ID

**Returns:**
- `Entity` - Entity wrapper for the existing entity

**Example:**
```javascript
const existingEntity = Toxoid.Entity.fromId(12345);
console.log("Entity name:", existingEntity.name);
```

## Entity Properties

### id

The unique identifier for this entity.

**Type:** `number` (read-only)

**Example:**
```javascript
const entity = Toxoid.API.createEntity("TestEntity");
console.log("Entity ID:", entity.id);
```

### name

The name of the entity.

**Type:** `string` (read/write)

**Example:**
```javascript
const entity = new Toxoid.Entity("OriginalName");
console.log("Original name:", entity.name); // "OriginalName"

entity.name = "NewName";
console.log("Updated name:", entity.name); // "NewName"
```

## Component Management

### add(componentName)

Adds a component to the entity.

**Parameters:**
- `componentName` (string) - Name of the component to add

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Player");

// Add individual components
entity.add("Position");
entity.add("Health");
entity.add("Sprite");

// Chain multiple adds
const success = entity.add("Velocity");
if (success) {
    console.log("Velocity component added");
}
```

### has(componentName)

Checks if the entity has a specific component.

**Parameters:**
- `componentName` (string) - Name of the component to check

**Returns:**
- `boolean` - `true` if entity has the component, `false` otherwise

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Player");
entity.add("Position");

if (entity.has("Position")) {
    console.log("Entity has position component");
}

if (!entity.has("Health")) {
    entity.add("Health");
}
```

### getComponent(componentName)

Gets a component from the entity by name.

**Parameters:**
- `componentName` (string) - Name of the component to retrieve

**Returns:**
- `object` - Component data object with properties, or `null` if not found

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Player");
entity.add("Position");

const position = entity.getComponent("Position");
if (position) {
    console.log(`Player at (${position.x}, ${position.y})`);
    position.x = 100;
    position.y = 200;
}
```

### setComponent(componentName, data)

Sets component data on the entity (adds component if it doesn't exist).

**Parameters:**
- `componentName` (string) - Name of the component
- `data` (object) - Component data to set

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Player");

// Set position component data
entity.setComponent("Position", { x: 50, y: 75 });

// Set health component data
entity.setComponent("Health", { 
    value: 100, 
    maxValue: 100 
});
```

### remove(componentName)

Removes a component from the entity.

**Parameters:**
- `componentName` (string) - Name of the component to remove

**Returns:**
- `boolean` - `true` if successful, `false` otherwise

**Note:** This method is planned but not yet implemented in the current version.

**Example:**
```javascript
// Future implementation
const success = entity.remove("Velocity");
if (success) {
    console.log("Velocity component removed");
}
```

## Entity Relationships

### childOf(parentId)

Sets this entity as a child of another entity.

**Parameters:**
- `parentId` (number) - ID of the parent entity

**Returns:**
- `boolean` - `true` if successful

**Example:**
```javascript
const parent = Toxoid.API.createEntity("Parent");
const child = Toxoid.API.createEntity("Child");

child.childOf(parent.id);
```

### parent()

Gets the parent entity of this entity.

**Parameters:**
- None

**Returns:**
- `Entity` - Parent entity, or `null` if no parent

**Example:**
```javascript
const parentEntity = child.parent();
if (parentEntity) {
    console.log("Parent name:", parentEntity.name);
}
```

### children()

Gets all child entities of this entity.

**Parameters:**
- None

**Returns:**
- `Array<Entity>` - Array of child entities

**Example:**
```javascript
const children = parent.children();
children.forEach(child => {
    console.log("Child:", child.name);
});
```

## Utility Methods

### getId()

Gets the entity ID (same as the `id` property).

**Parameters:**
- None

**Returns:**
- `number` - Entity ID

**Example:**
```javascript
const entity = Toxoid.API.createEntity();
const id = entity.getId();
console.log("Entity ID:", id);
```

### getName()

Gets the entity name (same as the `name` property).

**Parameters:**
- None

**Returns:**
- `string` - Entity name

**Example:**
```javascript
const entity = Toxoid.API.createEntity("TestEntity");
const name = entity.getName();
console.log("Entity name:", name);
```

### setName(newName)

Sets the entity name (same as setting the `name` property).

**Parameters:**
- `newName` (string) - New name for the entity

**Returns:**
- `boolean` - `true` if successful

**Example:**
```javascript
const entity = Toxoid.API.createEntity("OldName");
entity.setName("NewName");
console.log("Updated name:", entity.name);
```

### destroy()

Destroys the entity and removes it from the ECS.

**Parameters:**
- None

**Returns:**
- `void`

**Example:**
```javascript
const entity = Toxoid.API.createEntity("Temporary");
// ... use entity ...
entity.destroy();
```

## Static Methods

### Toxoid.Entity.fromId(entityId)

Creates an entity wrapper from an existing entity ID.

**Parameters:**
- `entityId` (number) - Existing entity ID

**Returns:**
- `Entity` - Entity wrapper

**Example:**
```javascript
const entity = Toxoid.Entity.fromId(12345);
```

## Common Usage Patterns

### Creating a Player Entity

```javascript
const player = Toxoid.API.createEntity("Player");
player.add("Position");
player.add("Health");
player.add("Sprite");
player.add("LocalPlayer");

// Set initial position
const position = player.getComponent("Position");
position.x = 400;
position.y = 300;

// Set initial health
const health = player.getComponent("Health");
health.value = 100;
health.maxValue = 100;
```

### Entity Factory Pattern

```javascript
function createEnemy(x, y, enemyType) {
    const enemy = Toxoid.API.createEntity(`Enemy_${enemyType}`);
    
    enemy.add("Position");
    enemy.add("Health");
    enemy.add("Sprite");
    enemy.add("Enemy");
    
    // Set position
    const pos = enemy.getComponent("Position");
    pos.x = x;
    pos.y = y;
    
    // Set health based on type
    const health = enemy.getComponent("Health");
    switch(enemyType) {
        case "weak":
            health.value = 50;
            break;
        case "strong":
            health.value = 150;
            break;
    }
    
    return enemy;
}

const enemy1 = createEnemy(100, 100, "weak");
const enemy2 = createEnemy(200, 200, "strong");
```

### Component Checking Pattern

```javascript
function updateEntity(entity) {
    // Check for required components
    if (!entity.has("Position")) {
        console.warn(`Entity ${entity.name} missing Position component`);
        return;
    }
    
    const position = entity.getComponent("Position");
    
    // Optional component handling
    if (entity.has("Velocity")) {
        const velocity = entity.getComponent("Velocity");
        position.x += velocity.x;
        position.y += velocity.y;
    }
    
    // Health management
    if (entity.has("Health")) {
        const health = entity.getComponent("Health");
        if (health.value <= 0 && !entity.has("Dead")) {
            entity.add("Dead");
            console.log(`${entity.name} has died`);
        }
    }
}
```

### Cleanup Pattern

```javascript
function cleanupDeadEntities(entities) {
    entities.forEach(entity => {
        if (entity.has("Dead") && entity.has("Health")) {
            const health = entity.getComponent("Health");
            if (health.value <= 0) {
                console.log(`Cleaning up dead entity: ${entity.name}`);
                entity.destroy();
            }
        }
    });
}
```

## Error Handling

Always check for null/undefined when working with components:

```javascript
const entity = Toxoid.API.createEntity("Player");

// Safe component access
const position = entity.getComponent("Position");
if (position) {
    position.x = 100;
} else {
    console.warn("Entity missing Position component");
    entity.add("Position");
}

// Safe component addition
if (!entity.has("Health")) {
    const success = entity.add("Health");
    if (!success) {
        console.error("Failed to add Health component");
    }
}
```

## Performance Tips

1. **Cache entity references** - Don't recreate entity wrappers unnecessarily
2. **Batch component operations** - Add multiple components before setting data
3. **Check component existence** - Use `has()` before `getComponent()` to avoid null checks
4. **Use entity IDs for storage** - Store entity IDs in data structures, not entity objects
5. **Clean up destroyed entities** - Remove references to destroyed entities from your code