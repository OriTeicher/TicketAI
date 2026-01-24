# Angular Learning Journal

> This document tracks all the concepts, questions, and answers from building the TaskManager CRUD app.

---

## Table of Contents
1. [Project Setup & Architecture](#project-setup--architecture)
2. [Components & Standalone](#components--standalone)
3. [Routing](#routing)
4. [Git & Best Practices](#git--best-practices)

---

## Project Setup & Architecture

### Q: What is the bootstrap flow in Angular?

**Answer:**
The app starts in `src/main.ts`:
```typescript
bootstrapApplication(App, appConfig)
```

- `bootstrapApplication()` - Modern way to start an Angular app (standalone components)
- `App` - The root component that renders first
- `appConfig` - Configuration object containing providers, routes, etc.

**Flow:**
1. `main.ts` runs
2. Angular loads `App` component
3. `App` renders its template
4. `<router-outlet />` or child components render inside

---

### Q: What does the `providers` array do in `app.config.ts`?

**Answer:**
The `providers` array registers **services** for **Dependency Injection**.

```typescript
providers: [
  provideRouter(routes),    // Makes Router available everywhere
  provideHttpClient(),      // Makes HttpClient injectable
  TaskService              // Makes your custom service injectable
]
```

**Rule:** If you want to **inject** something in a constructor, it must be provided somewhere.

---

### Q: What is a Signal in Angular?

**Answer:**
A **signal** is a reactive wrapper around a value that notifies Angular when it changes.

```typescript
// Old way (might miss changes):
title = 'task-manager';

// New way (Angular always knows when it changes):
title = signal('task-manager');
```

**Usage:**
- **Read:** `this.title()` (call it like a function)
- **Write:** `this.title.set('new value')`
- **Update:** `this.title.update(val => val + '!')`

**Why use it?** Better change detection, better performance, works with zoneless Angular.

---

## Components & Standalone

### Q: What's the difference between Standalone and Module-based components?

**Answer:**

**OLD Way (NgModules):**
```typescript
// Needed a separate NgModule file
@NgModule({
  declarations: [TaskList, TaskItem],
  imports: [CommonModule, RouterModule],
  providers: [TaskService]
})
export class TaskModule { }
```

**NEW Way (Standalone):**
```typescript
// Component declares its own dependencies
@Component({
  selector: 'app-task-list',
  standalone: true,              // ← Self-contained!
  imports: [CommonModule, TaskItem],  // ← Direct imports
  templateUrl: './task-list.html'
})
export class TaskList { }
```

**Benefits:**
- No NgModule boilerplate
- Self-contained components
- Better tree-shaking (smaller bundles)
- Easier to understand

---

### Q: `imports` array vs `providers` array - what's the difference?

**Answer:**

| Array | Purpose | What goes there |
|-------|---------|----------------|
| `imports` | Bring in components/directives/pipes for the **template** | `RouterOutlet`, `CommonModule`, `TaskItemComponent` |
| `providers` | Register services for **Dependency Injection** | `TaskService`, `provideHttpClient()` |

**Rule of thumb:**
- Use it in **template**? → `imports`
- Inject it in **constructor**? → `providers`

**Example:**
```typescript
@Component({
  imports: [CommonModule, TaskItem],  // ← Use in template
  // ...
})
export class TaskList {
  constructor(private taskService: TaskService) {}  // ← Must be in providers
}
```

---

### Q: What does `@Component` decorator do?

**Answer:**
The `@Component` decorator tells Angular "this class is a component" and provides metadata:

```typescript
@Component({
  selector: 'app-task-list',    // ← HTML tag name
  imports: [CommonModule],      // ← Dependencies for template
  templateUrl: './task-list.html',  // ← UI template
  styleUrl: './task-list.scss'  // ← Scoped styles
})
```

Without the decorator, it's just a regular TypeScript class.

---

### Q: Should styles be in the HTML template or in the .scss file?

**Answer:**
**Always use the `.scss` file!**

**Why:**
1. **View Encapsulation** - Angular automatically scopes styles to only that component
2. **Separation of concerns** - Keep styles separate from markup
3. **SASS features** - Use variables, mixins, nesting
4. **Better tooling** - Linters and formatters work better

**Angular's Style Scoping (View Encapsulation):**
```scss
// You write in component.scss:
.main { color: red; }

// Angular compiles to:
.main[_ngcontent-abc-123] { color: red; }
```

This prevents style leaks between components!

---

## Routing

### Q: What is `<router-outlet />` and when do you need it?

**Answer:**
`<router-outlet />` is a **placeholder** that renders routed components.

**How it works:**
```typescript
// Routes defined:
routes = [
  { path: 'tasks', component: TaskList },
  { path: 'about', component: About }
]
```

When user visits `/tasks` → `TaskList` renders **inside** `<router-outlet />`

**When you need it:**
- Multiple pages/views
- URL-based navigation
- Route guards (protecting pages)

**When you DON'T need it:**
- Single-page app with one view
- Just embed components directly: `<app-task-list />`

---

### Q: How do Angular routes work?

**Answer:**
Routes are an array of configurations:

```typescript
export const routes: Routes = [
  { path: '', component: TaskList },           // Root: /
  { path: 'tasks', component: TaskList },      // /tasks
  { path: 'tasks/:id', component: TaskDetail }, // /tasks/123 (with param)
  { path: '**', component: NotFound }          // Wildcard (404)
];
```

**Route Properties:**
- `path` - URL segment
- `component` - Which component to render
- `redirectTo` - Redirect to another route
- `children` - Nested routes
- `canActivate` - Route guards (auth protection)

---

## Git & Best Practices

### Q: Why should `/node_modules` be ignored in git?

**Answer:**
- Contains 100,000+ files, hundreds of MBs
- **Generated** from `package.json`
- Anyone can recreate it with `npm install`
- Committing it would:
  - Make repo HUGE
  - Slow down git operations
  - Cause merge conflicts
  - Waste GitHub space

**Rule:** Never commit generated/downloaded dependencies.

---

### Q: Why should `/dist` be ignored?

**Answer:**
- Contains **compiled/bundled production code**
- Generated by `ng build`
- It's **output**, not **source**
- Can be regenerated anytime from source code

**Analogy:** Like ignoring `.exe` files in C++ - commit source, not compiled binary.

---

### Q: Should `package.json` be committed to git?

**Answer:**
**YES! Always commit `package.json`**

**Why:**
- Lists project's **dependencies**
- Defines **scripts** (`npm start`, etc.)
- Blueprint for recreating `node_modules`
- Without it, project can't be installed or run

**Think of it as:**
- `package.json` = Recipe ✅ Commit
- `node_modules/` = Cooked meal ❌ Ignore
- `package-lock.json` = Exact ingredient versions ✅ Commit

---

### Q: What's the proper Angular project organization?

**Answer:**
```
src/app/
├── components/          ← Reusable UI components
│   ├── task-list/
│   └── task-item/
├── services/            ← Business logic services
│   └── task.service.ts
├── models/              ← TypeScript interfaces/types
│   └── task.model.ts
├── shared/              ← Shared utilities, pipes, directives
│   ├── pipes/
│   └── directives/
└── core/                ← Singleton services, guards, interceptors
    ├── guards/
    └── interceptors/
```

---

### Q: What's the Angular naming convention for components?

**Answer:**

| Aspect | Convention | Example |
|--------|------------|---------|
| CLI command | kebab-case | `ng g c task-list` |
| File names | kebab-case | `task-list.ts` |
| Class name | PascalCase + Component suffix (old) or just PascalCase (Angular 21) | `TaskList` or `TaskListComponent` |
| Selector (HTML tag) | kebab-case with prefix | `<app-task-list />` |

**Angular CLI creates:**
```
ng g c components/task-list
→ Creates: src/app/components/task-list/
  - task-list.ts          (class: TaskList)
  - task-list.html
  - task-list.scss
  - task-list.spec.ts
```

---

## Testing with Vitest

### Q: What are `.spec.ts` files?

**Answer:**
`.spec.ts` files are **unit test files** (spec = specification).

Angular 21 uses **Vitest** as the testing framework (modern, fast alternative to Karma/Jasmine).

**Run tests:**
```bash
npm test
# or
ng test
```

---

### Q: What is `describe()` in tests?

**Answer:**
`describe()` creates a **test suite** - a group of related tests.

```typescript
describe('TaskList', () => {   // ← Test suite name
  // Multiple tests go here
  it('should create', () => { ... });
  it('should display tasks', () => { ... });
});
```

**Think of it as:** A folder containing multiple test files.

---

### Q: What is `beforeEach()` in tests?

**Answer:**
`beforeEach()` runs **before each test** to set up a clean testing environment.

```typescript
beforeEach(async () => {
  await TestBed.configureTestingModule({
    imports: [TaskList]
  }).compileComponents();
});
```

**Why?** Each test should be isolated - changes in one test shouldn't affect others.

---

### Q: What is `TestBed` in Angular testing?

**Answer:**
`TestBed` is Angular's primary testing utility that creates a testing module.

```typescript
TestBed.configureTestingModule({
  imports: [MyComponent],      // ← Import standalone components
  providers: [MyService]       // ← Provide services
})
```

**What it does:**
- Creates a mini Angular environment for testing
- Sets up Dependency Injection
- Compiles components

**Key methods:**
- `configureTestingModule()` - Configure the testing module
- `createComponent()` - Create a component instance
- `inject()` - Get a service from DI

---

### Q: What is `ComponentFixture` in tests?

**Answer:**
`ComponentFixture` is a wrapper around a component instance with testing utilities.

```typescript
const fixture = TestBed.createComponent(TaskList);

// Access the component
fixture.componentInstance  // ← The TypeScript class (like 'this')
fixture.nativeElement      // ← The actual DOM element
fixture.debugElement       // ← Angular's debug wrapper

// Utilities
fixture.detectChanges()    // ← Manually trigger change detection
fixture.whenStable()       // ← Wait for async operations
fixture.destroy()          // ← Clean up
```

---

### Q: What is `it()` in tests?

**Answer:**
`it()` defines a **single test case**.

```typescript
it('should create the component', () => {
  const fixture = TestBed.createComponent(TaskList);
  const component = fixture.componentInstance;
  expect(component).toBeTruthy();
});
```

**Structure:**
- First argument: Description of what should happen
- Second argument: The test code

**Read as:** "It should create the component"

---

### Q: What is `expect()` and matchers?

**Answer:**
`expect()` creates an assertion - checking if a value meets expectations.

```typescript
expect(value).toBe(10)           // Strict equality (===)
expect(value).toEqual({a: 1})    // Deep equality (objects/arrays)
expect(value).toBeTruthy()       // Is truthy
expect(value).toBeFalsy()        // Is falsy
expect(string).toContain('text') // String contains substring
expect(array).toHaveLength(3)    // Array length
```

**Example:**
```typescript
const compiled = fixture.nativeElement;
expect(compiled.querySelector('h1')?.textContent).toContain('Welcome');
```

Translation: "The h1 tag's text should contain 'Welcome'"

---

### Q: How do you test rendered HTML?

**Answer:**
Use `fixture.nativeElement` to access the DOM:

```typescript
const fixture = TestBed.createComponent(TaskList);
await fixture.whenStable();  // Wait for rendering

const element = fixture.nativeElement as HTMLElement;

// Query the DOM
element.querySelector('h1')?.textContent  // Get text
element.querySelectorAll('li').length     // Count elements
element.querySelector('button')?.click()  // Trigger events
```

---

### Q: Should you keep test files while learning?

**Answer:**
**Two approaches:**

**Keep Tests:**
- Learn testing from the start
- Good practice for production apps
- Tests document how code should work

**Remove Tests (Focus on Angular first):**
- Less mental overhead while learning
- Faster iteration
- Add testing later once comfortable with Angular

**To disable test generation:**
```json
// angular.json
"schematics": {
  "@schematics/angular:component": {
    "style": "scss",
    "skipTests": true
  }
}
```

Or use flag:
```bash
ng g c my-component --skip-tests
```

---

## TypeScript Fundamentals

### Q: What's the difference between `protected`, `private`, and `public`?

**Answer:**
These are **access modifiers** that control **WHO** can access a class property or method.

```typescript
export class MyComponent {
  public name = 'John';        // ← Anyone can access
  protected age = 30;          // ← This class + child classes + template
  private salary = 50000;      // ← Only this class
}
```

**Access Rules:**

| Modifier | Inside Class | Child Class | Template | Outside Class |
|----------|-------------|-------------|----------|---------------|
| `public` | ✅ | ✅ | ✅ | ✅ |
| `protected` | ✅ | ✅ | ✅ | ❌ |
| `private` | ✅ | ❌ | ❌ | ❌ |

**Example:**
```typescript
export class App {
  protected title = signal('task-manager');
}

// ✅ In template - works!
<h1>{{ title() }}</h1>

// ❌ Outside class - error!
const app = new App();
app.title();  // Error: 'title' is protected
```

**Best practice in Angular:** Use `protected` for properties used in templates (prevents accidental external access).

---

### Q: What's the difference between `readonly` and `const`?

**Answer:**

| Feature | `const` | `readonly` |
|---------|---------|-----------|
| **Use case** | Variables | Class properties |
| **Scope** | Block-scoped (JavaScript) | Class-scoped (TypeScript) |
| **Reassignment** | ❌ Can't reassign | ❌ Can't reassign |
| **Mutation** | ✅ Can mutate objects/arrays | ✅ Can mutate objects/arrays |

**`const` - for variables:**
```typescript
const name = 'John';
name = 'Jane';  // ❌ ERROR: Can't reassign
```

**`readonly` - for class properties:**
```typescript
class MyClass {
  readonly name = 'John';

  changeName() {
    this.name = 'Jane';  // ❌ ERROR: Can't reassign
  }
}
```

**Important:** Both prevent **reassignment**, NOT **mutation**:
```typescript
readonly items = [1, 2, 3];

this.items = [4, 5, 6];     // ❌ Can't reassign
this.items.push(4);         // ✅ Can mutate - now [1, 2, 3, 4]
```

---

### Q: What does `protected readonly` mean together?

**Answer:**
```typescript
protected readonly title = signal('task-manager');
//  ↑         ↑
//  |         └─ Mutability: Can't reassign
//  └─ Visibility: Only accessible in class/children/template
```

**Can't do:**
```typescript
this.title = signal('new');  // ❌ Can't reassign (readonly)
```

**Can do:**
```typescript
this.title.set('new');       // ✅ Can change signal's value
this.title.update(v => v);   // ✅ Can update signal
```

**Why?** `readonly` prevents reassigning the **variable**, but the signal **object itself** is still mutable.

---

### Q: When should I use `public`, `protected`, or `private`?

**Answer:**

**Use `public` when:**
- Other components need to access the property
- Creating a component API
```typescript
public isLoading = signal(false);  // Other components can read this
```

**Use `protected` when (RECOMMENDED DEFAULT):**
- Property is used in the template
- Want to prevent external access
- Following Angular best practices
```typescript
protected tasks = signal<Task[]>([]);  // Template can use, external can't
```

**Use `private` when:**
- Internal implementation detail
- Should never be accessed from outside
- Not used in template
```typescript
private apiUrl = 'http://localhost:3000';  // Internal only
```

**Example:**
```typescript
export class TaskList {
  public componentId = 'task-list';           // External API
  protected tasks = signal<Task[]>([]);       // Template use
  private refreshInterval = 5000;             // Internal detail
}
```

---

## Component Communication - Parent to Child

### Q: What does `[property]="value"` syntax mean?

**Answer:**
Square brackets `[]` indicate **property binding** - passing data from parent to child component.

```html
<app-task-item [task]="task" />
<!--            ↑     ↑  ↑
                │     │  └─ Value (from parent)
                │     └─ Assignment
                └─ Property (on child component) -->
```

**Without brackets (string literal):**
```html
<app-task-item task="hello" />
<!-- Passes the STRING "hello" -->
```

**With brackets (expression/variable):**
```html
<app-task-item [task]="task" />
<!-- Evaluates 'task' and passes the OBJECT -->
```

---

### Q: What's the difference between `@Input()` and `input()`?

**Answer:**
Two ways to receive data from parent component:

**OLD Way - Decorator-based (pre-Angular 17):**
```typescript
import { Component, Input } from '@angular/core';

export class TaskItem {
  @Input({ required: true }) task!: Task;

  ngOnInit() {
    console.log(this.task.title);  // Direct access
  }
}
```

**Template:**
```html
<p>{{ task.title }}</p>  <!-- Direct property -->
```

**NEW Way - Signal-based (Angular 17.1+):**
```typescript
import { Component, input } from '@angular/core';

export class TaskItem {
  task = input.required<Task>();  // Returns a signal!

  ngOnInit() {
    console.log(this.task().title);  // Call as function!
  }
}
```

**Template:**
```html
<p>{{ task().title }}</p>  <!-- Function call! -->
```

**Why signal-based is better:**
- Better performance (fine-grained reactivity)
- Works with zoneless Angular
- More functional, less magic
- Consistent with other signals

---

### Q: Why do signal inputs need `()` parentheses?

**Answer:**
Signal inputs are **functions** that return the current value.

```typescript
task = input.required<Task>();

// ❌ WRONG - task is the signal function itself
console.log(task.title);  // Error!

// ✅ CORRECT - call the signal to get the value
console.log(task().title);  // Works!
```

**Think of it like:**
```typescript
// Regular property
name = 'John';
console.log(name);  // "John"

// Signal
name = signal('John');
console.log(name);    // [Signal object]
console.log(name());  // "John"
```

**In templates:**
```html
<!-- Signal input -->
<p>{{ task().title }}</p>

<!-- Regular property -->
<p>{{ title }}</p>
```

---

### Q: What does `input.required<Task>()` mean?

**Answer:**
Breaking it down:

```typescript
task = input.required<Task>();
//     ↑     ↑        ↑     ↑
//     │     │        │     └─ Call the function
//     │     │        └─ TypeScript generic (what type)
//     │     └─ Make it required (parent MUST provide it)
//     └─ Create signal-based input
```

**Options:**

```typescript
// Required input (parent must provide)
task = input.required<Task>();

// Optional input (can be undefined)
task = input<Task>();

// Optional with default value
status = input<string>('pending');
```

**In parent template:**
```html
<!-- ✅ Works - required input provided -->
<app-task-item [task]="task" />

<!-- ❌ Error - required input missing -->
<app-task-item />
```

---

### Q: How do you pass data from parent to child component?

**Answer:**

**Step 1: Child declares input**
```typescript
// child.component.ts
export class TaskItem {
  task = input.required<Task>();
}
```

**Step 2: Child uses input in template**
```html
<!-- child.component.html -->
<h3>{{ task().title }}</h3>
```

**Step 3: Parent passes data**
```html
<!-- parent.component.html -->
@for (task of tasks; track task.id) {
  <app-task-item [task]="task" />
}
```

**Flow:**
```
Parent Component
  └─> tasks = [{ id: 1, title: 'Task 1' }, ...]
       └─> @for loops over tasks
            └─> [task]="task" passes each task to child
                 └─> Child Component receives via input()
```

---

### Q: What's the difference between `{{ }}` and `[]`?

**Answer:**

| Syntax | Name | Direction | Purpose |
|--------|------|-----------|---------|
| `{{ value }}` | Interpolation | Component → Template | Display data in template |
| `[property]="value"` | Property Binding | Parent → Child | Pass data to child component |

**Examples:**

```html
<!-- Interpolation - display in template -->
<p>{{ task().title }}</p>

<!-- Property binding - pass to child -->
<app-task-item [task]="task" />

<!-- Both can use expressions -->
<p>{{ task().title.toUpperCase() }}</p>
<app-task-item [task]="tasks[0]" />
```

---

## Models and Interfaces

### Q: What is a TypeScript interface?

**Answer:**
An **interface** defines the **shape** of an object - what properties it has and their types.

```typescript
export interface Task {
  id: number;
  title: string;
  description: string;
  isCompleted: boolean;
}
```

**Benefits:**
- **Type safety** - Catch errors at compile time
- **Autocomplete** - IDE knows what properties exist
- **Documentation** - Clear contract

**Valid Task:**
```typescript
const task: Task = {
  id: 1,
  title: 'Learn Angular',
  description: 'Complete tutorial',
  isCompleted: false
};  // ✅ Matches interface
```

**Invalid Task:**
```typescript
const badTask: Task = {
  id: 'one',  // ❌ Error: should be number
  title: 'Learn Angular'
  // ❌ Error: missing required properties
};
```

---

### Q: Interface vs Type vs Class - what's the difference?

**Answer:**

**Interface (most common for models):**
```typescript
export interface Task {
  id: number;
  title: string;
}
```
- Only defines shape (no implementation)
- Purely compile-time (no runtime code)
- Best for data models

**Type (similar to interface):**
```typescript
export type Task = {
  id: number;
  title: string;
}
```
- Can do everything interface does + more (unions, intersections)
- Also compile-time only

**Class (if you need methods):**
```typescript
export class Task {
  constructor(
    public id: number,
    public title: string
  ) {}

  toggle() {
    this.isCompleted = !this.isCompleted;
  }
}
```
- Can have methods and implementation
- Creates runtime JavaScript code
- Use when you need behavior, not just shape

**For data models, prefer interface or type.**

---

## Component Communication - Child to Parent

### Q: What does `(event)="handler()"` syntax mean?

**Answer:**
Parentheses `()` indicate **event binding** - listening to events from child components or DOM elements.

```html
<button (click)="onSave()">Save</button>
<!--     ↑       ↑
         │       └─ Method to call
         └─ Event name -->

<app-task-item (taskToggled)="onTaskToggle($event)" />
<!--            ↑             ↑              ↑
                │             │              └─ Event data
                │             └─ Handler method
                └─ Custom event from child -->
```

---

### Q: What's the difference between `[]`, `()`, and `[()]`?

**Answer:**

| Syntax | Name | Direction | Purpose |
|--------|------|-----------|---------|
| `[property]="value"` | Property Binding | Parent → Child | Pass data IN |
| `(event)="handler()"` | Event Binding | Child → Parent | Send events OUT |
| `[(ngModel)]="value"` | Two-way Binding | Both | Data IN + Events OUT |

**Examples:**

```html
<!-- Property binding - data flows IN -->
<app-task-item [task]="task" />

<!-- Event binding - events flow OUT -->
<button (click)="onSave()">Save</button>

<!-- Custom output event -->
<app-task-item (taskToggled)="onToggle($event)" />

<!-- Two-way binding (later topic) -->
<input [(ngModel)]="name" />
```

---

### Q: How do you emit events from child to parent?

**Answer:**

**Step 1: Child declares output**
```typescript
import { Component, output } from '@angular/core';

export class TaskItem {
  taskToggled = output<number>();

  onToggle() {
    this.taskToggled.emit(this.task().id);
  }
}
```

**Step 2: Child template triggers event**
```html
<div (click)="onToggle()">
  Click me
</div>
```

**Step 3: Parent listens to event**
```html
<app-task-item
  [task]="task"
  (taskToggled)="onTaskToggle($event)"
/>
```

**Step 4: Parent handles event**
```typescript
export class TaskList {
  onTaskToggle(taskId: number) {
    console.log('Task toggled:', taskId);
  }
}
```

---

### Q: What's the difference between `@Output()` and `output()`?

**Answer:**

**OLD Way - Decorator-based:**
```typescript
import { Component, Output, EventEmitter } from '@angular/core';

export class TaskItem {
  @Output() taskToggled = new EventEmitter<number>();

  onToggle() {
    this.taskToggled.emit(123);
  }
}
```

**NEW Way - Signal-based (Angular 17.1+):**
```typescript
import { Component, output } from '@angular/core';

export class TaskItem {
  taskToggled = output<number>();

  onToggle() {
    this.taskToggled.emit(123);
  }
}
```

**Why signal-based is better:**
- Simpler syntax (no EventEmitter)
- Consistent with signal inputs
- Better type inference
- Works with zoneless Angular

---

### Q: What is `$event` in event binding?

**Answer:**
`$event` is a special variable that contains the **data emitted by the event**.

**DOM events:**
```html
<button (click)="onClick($event)">Click</button>
```
```typescript
onClick(event: MouseEvent) {
  console.log(event.target);
  console.log(event.clientX, event.clientY);
}
```

**Custom component events:**
```html
<app-task-item (taskToggled)="onToggle($event)" />
```
```typescript
taskToggled = output<number>();

taskToggled.emit(123);
```
```typescript
onToggle(taskId: number) {
  console.log(taskId);
}
```

**You can name it anything in the handler:**
```html
<app-task-item (taskToggled)="onToggle($event)" />
<app-task-item (taskToggled)="onToggle(123)" />
<app-task-item (taskToggled)="doSomething()" />
```

---

### Q: How do you update a signal's value?

**Answer:**

Three methods to update signals:

**1. `set()` - Replace entirely**
```typescript
tasks = signal<Task[]>([...]);

tasks.set([newTask1, newTask2]);
```

**2. `update()` - Transform current value**
```typescript
tasks = signal<Task[]>([...]);

tasks.update(currentTasks => {
  return [...currentTasks, newTask];
});

count = signal(0);
count.update(n => n + 1);
```

**3. `mutate()` - Modify in place (arrays/objects)**
```typescript
tasks = signal<Task[]>([...]);

tasks.mutate(tasks => {
  tasks.push(newTask);
  tasks[0].isCompleted = true;
});
```

**Best practice:**
- Use `update()` for immutable updates (recommended)
- Use `set()` for complete replacement
- Use `mutate()` only when performance matters

---

### Q: How do you toggle a task's completion state?

**Answer:**

**Complete flow:**

**Child component (TaskItem):**
```typescript
export class TaskItem {
  task = input.required<Task>();
  taskToggled = output<number>();

  onToggle() {
    this.taskToggled.emit(this.task().id);
  }
}
```

**Child template:**
```html
<div (click)="onToggle()">
  <span>{{ task().isCompleted ? '✅' : '⏳' }}</span>
</div>
```

**Parent component (TaskList):**
```typescript
export class TaskList {
  tasks = signal<Task[]>([...]);

  onTaskToggle(taskId: number) {
    this.tasks.update(tasks =>
      tasks.map(task =>
        task.id === taskId
          ? { ...task, isCompleted: !task.isCompleted }
          : task
      )
    );
  }
}
```

**Parent template:**
```html
@for (task of tasks(); track task.id) {
  <app-task-item
    [task]="task"
    (taskToggled)="onTaskToggle($event)"
  />
}
```

**Flow:**
```
User clicks → (click) fires → onToggle() runs → emit(id)
  → (taskToggled) catches → onTaskToggle(id) runs
  → tasks.update() modifies signal → Angular re-renders → Icon updates
```

---

### Q: Why use `{ ...task, isCompleted: !task.isCompleted }` instead of `task.isCompleted = !task.isCompleted`?

**Answer:**

**Immutable update (CORRECT):**
```typescript
tasks.update(tasks =>
  tasks.map(task =>
    task.id === taskId
      ? { ...task, isCompleted: !task.isCompleted }
      : task
  )
);
```

**Mutable update (WRONG with signals):**
```typescript
tasks.update(tasks => {
  const task = tasks.find(t => t.id === taskId);
  task.isCompleted = !task.isCompleted;
  return tasks;
});
```

**Why immutable?**

1. **Signals track references** - If you mutate the object, the reference doesn't change, signal might not detect it
2. **Prevents bugs** - Immutability makes data flow predictable
3. **Angular best practice** - Works with OnPush change detection
4. **Easier debugging** - Can track state changes

**The spread operator `{ ...task }` creates a new object:**
```typescript
const original = { id: 1, name: 'John' };
const copy = { ...original, name: 'Jane' };

console.log(original);  // { id: 1, name: 'John' }
console.log(copy);      // { id: 1, name: 'Jane' }
```

---

## Class and Style Binding

### Q: How do you conditionally add a CSS class?

**Answer:**

**Class binding syntax:**
```html
[class.className]="condition"
```

**Example:**
```html
<div
  class="task-item"
  [class.completed]="task().isCompleted"
  [class.urgent]="task().priority === 'high'"
>
```

**How it works:**
- `true` → adds the class
- `false` → removes the class

**Result:**
```html
<!-- When isCompleted = false -->
<div class="task-item">

<!-- When isCompleted = true -->
<div class="task-item completed">
```

---

### Q: What are the different ways to bind CSS classes?

**Answer:**

**1. Single class binding**
```html
<div [class.active]="isActive">
```

**2. Multiple class bindings**
```html
<div
  [class.active]="isActive"
  [class.disabled]="isDisabled"
  [class.highlight]="isHighlighted"
>
```

**3. Class object binding**
```html
<div [class]="{
  'active': isActive,
  'disabled': isDisabled,
  'highlight': isHighlighted
}">
```

**4. Class string binding**
```html
<div [class]="'active disabled highlight'">
<div [class]="activeClass">
```

**5. NgClass directive (old way, still works)**
```html
<div [ngClass]="{
  'active': isActive,
  'disabled': isDisabled
}">
```

**Best practice:** Use `[class.name]="condition"` for single classes (clearest, most performant).

---

### Q: Can you combine static and dynamic classes?

**Answer:**
**YES!** You can mix static `class` with dynamic `[class.name]`.

```html
<div
  class="task-item card"
  [class.completed]="isCompleted"
  [class.urgent]="isUrgent"
>
```

**Result when completed and urgent:**
```html
<div class="task-item card completed urgent">
```

**Angular merges them:**
- Static classes always present
- Dynamic classes added/removed based on conditions

---

### Q: How do you bind inline styles?

**Answer:**

**Single style binding:**
```html
<div [style.color]="isActive ? 'green' : 'red'">
<div [style.font-size.px]="fontSize">
<div [style.background-color]="backgroundColor">
```

**Style object binding:**
```html
<div [style]="{
  'color': textColor,
  'font-size': fontSize + 'px',
  'background-color': bgColor
}">
```

**Examples:**
```html
<div [style.width.%]="progress">
<div [style.opacity]="isVisible ? 1 : 0.5">
<div [style.display]="isHidden ? 'none' : 'block'">
```

---

### Q: What's the difference between `class` and `[class]`?

**Answer:**

| Syntax | Type | Use Case |
|--------|------|----------|
| `class="name"` | Static | Classes that never change |
| `[class]="expression"` | Dynamic | Replace all classes |
| `[class.name]="condition"` | Conditional | Toggle single class |

**Examples:**

```html
<!-- Static - never changes -->
<div class="card">

<!-- Dynamic - replaces all classes -->
<div [class]="dynamicClasses">

<!-- Conditional - toggles one class -->
<div class="card" [class.active]="isActive">

<!-- Combined -->
<div
  class="card"
  [class.active]="isActive"
  [class.disabled]="isDisabled"
>
```

---

### Q: How do you use SCSS nesting with conditional classes?

**Answer:**

**SCSS syntax:**
```scss
.task-item {
  padding: 15px;
  background-color: #102030;

  &:hover {
    background-color: #1a3040;
  }

  &.completed {
    opacity: 0.6;
    text-decoration: line-through;
  }

  &.urgent {
    border: 2px solid red;
  }
}
```

**The `&` means "parent selector":**
```scss
&:hover     → .task-item:hover
&.completed → .task-item.completed
&.urgent    → .task-item.urgent
```

**Compiled CSS:**
```css
.task-item { padding: 15px; }
.task-item:hover { background-color: #1a3040; }
.task-item.completed { opacity: 0.6; }
.task-item.urgent { border: 2px solid red; }
```

---

## Services and Dependency Injection

### Q: What is a Service in Angular?

**Answer:**
A **service** is a class that contains **business logic and data** that can be shared across components.

**Purpose:**
- Centralize data management
- Share logic between components
- Separate concerns (component = UI, service = data/logic)
- Make code testable and reusable

**Example:**
```typescript
@Injectable({
  providedIn: 'root',
})
export class TaskService {
  private tasksSignal = signal<Task[]>([]);
  readonly tasks = this.tasksSignal.asReadonly();

  addTask(task: Task) {
    this.tasksSignal.update(tasks => [...tasks, task]);
  }
}
```

---

### Q: What does `@Injectable({ providedIn: 'root' })` mean?

**Answer:**

```typescript
@Injectable({
  providedIn: 'root',
})
export class TaskService {}
```

**Breaking it down:**
- `@Injectable` - Makes the class injectable (can be used with DI)
- `providedIn: 'root'` - Service is a **singleton** (one instance for entire app)

**What's a singleton?**
```
Component A ──┐
              ├──> Same TaskService instance
Component B ──┘
```

All components share the same service instance, so they share the same data!

**Other options:**
```typescript
providedIn: 'root'
providedIn: 'platform'
providedIn: null
```

---

### Q: How do you inject a service into a component?

**Answer:**

**NEW Way - `inject()` function (Angular 14+):**
```typescript
import { Component, inject } from '@angular/core';

export class TaskList {
  private taskService = inject(TaskService);

  ngOnInit() {
    console.log(this.taskService.tasks());
  }
}
```

**OLD Way - Constructor injection:**
```typescript
import { Component } from '@angular/core';

export class TaskList {
  constructor(private taskService: TaskService) {}

  ngOnInit() {
    console.log(this.taskService.tasks());
  }
}
```

**Why `inject()` is better:**
- Cleaner syntax
- Works in functions (not just constructors)
- Better for testing
- Modern Angular best practice

---

### Q: What is Dependency Injection (DI)?

**Answer:**
**Dependency Injection** is a design pattern where Angular provides (injects) dependencies instead of you creating them manually.

**Without DI:**
```typescript
export class TaskList {
  private taskService = new TaskService();
}
```

**Problems:**
- Hard to test (can't mock)
- Tightly coupled
- Can't share instances
- Have to manage lifecycle manually

**With DI:**
```typescript
export class TaskList {
  private taskService = inject(TaskService);
}
```

**Benefits:**
- Angular manages instance creation
- Easy to test (can provide mocks)
- Automatic singleton management
- Loosely coupled

---

### Q: What's the difference between `private` and `public` in service injection?

**Answer:**

```typescript
export class TaskList {
  private taskService = inject(TaskService);
  public userService = inject(UserService);
  protected authService = inject(AuthService);
}
```

**Access levels:**
- **`private`** - Only accessible inside the component class (most common for services)
- **`protected`** - Accessible in class and template
- **`public`** - Accessible everywhere (rarely needed)

**Best practice:** Use `private` for injected services unless you need to access them in the template.

**Example needing public/protected:**
```typescript
export class TaskList {
  protected taskService = inject(TaskService);
}
```

```html
<div>{{ taskService.tasks().length }} tasks</div>
```

---

### Q: What is `asReadonly()` for signals?

**Answer:**
`asReadonly()` creates a **read-only view** of a signal - you can read it but not modify it.

**In service:**
```typescript
export class TaskService {
  private tasksSignal = signal<Task[]>([]);
  readonly tasks = this.tasksSignal.asReadonly();

  addTask(task: Task) {
    this.tasksSignal.update(tasks => [...tasks, task]);
  }
}
```

**In component:**
```typescript
export class TaskList {
  private taskService = inject(TaskService);
  protected tasks = this.taskService.tasks;
}
```

**This prevents:**
```typescript
taskService.tasks.set([]);
taskService.tasks.update(tasks => []);
```

**Must use service methods:**
```typescript
taskService.addTask(newTask);
taskService.toggleTask(1);
```

**Why?**
- **Encapsulation** - Component can't bypass service logic
- **Single source of truth** - All updates go through service
- **Easier debugging** - All mutations in one place

---

### Q: Why use services instead of just putting data in components?

**Answer:**

**Component-based (BAD):**
```typescript
export class TaskList {
  tasks = signal<Task[]>([...]);
}

export class TaskSummary {
  tasks = signal<Task[]>([...]);
}
```

**Problems:**
- Data duplicated
- Changes in TaskList don't affect TaskSummary
- Hard to keep in sync

**Service-based (GOOD):**
```typescript
@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasksSignal = signal<Task[]>([...]);
  readonly tasks = this.tasksSignal.asReadonly();
}

export class TaskList {
  taskService = inject(TaskService);
  tasks = this.taskService.tasks;
}

export class TaskSummary {
  taskService = inject(TaskService);
  tasks = this.taskService.tasks;
}
```

**Benefits:**
- ✅ Single source of truth
- ✅ Data automatically synced
- ✅ Easy to test
- ✅ Easy to reuse
- ✅ Separation of concerns

---

### Q: How do you organize service methods?

**Answer:**

**Best practices:**

```typescript
@Injectable({ providedIn: 'root' })
export class TaskService {
  private tasksSignal = signal<Task[]>([]);
  readonly tasks = this.tasksSignal.asReadonly();

  getById(id: number): Task | undefined {
    return this.tasksSignal().find(t => t.id === id);
  }

  addTask(task: Task): void {
    this.tasksSignal.update(tasks => [...tasks, task]);
  }

  updateTask(id: number, updates: Partial<Task>): void {
    this.tasksSignal.update(tasks =>
      tasks.map(task =>
        task.id === id ? { ...task, ...updates } : task
      )
    );
  }

  deleteTask(id: number): void {
    this.tasksSignal.update(tasks =>
      tasks.filter(task => task.id !== id)
    );
  }

  toggleTask(id: number): void {
    this.updateTask(id, {
      isCompleted: !this.getById(id)?.isCompleted
    });
  }

  private getNextId(): number {
    const tasks = this.tasksSignal();
    return tasks.length > 0
      ? Math.max(...tasks.map(t => t.id)) + 1
      : 1;
  }
}
```

**Patterns:**
- **CRUD operations** - Create, Read, Update, Delete
- **Helper methods** - getNextId(), getById()
- **Business logic** - toggleTask(), markAllComplete()

---

## Next Topics to Cover
- [ ] HTTP Client and connecting to Express
- [ ] RxJS Observables basics
- [ ] Forms (Template-driven vs Reactive)
- [ ] State management with Signals
- [ ] Change Detection and Zone.js

---

*Last updated: [Auto-generated timestamp]*
