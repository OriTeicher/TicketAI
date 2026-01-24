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

## Next Topics to Cover
- [ ] Creating Task Model (TypeScript interfaces)
- [ ] Services and Dependency Injection
- [ ] HTTP Client and connecting to Express
- [ ] RxJS Observables basics
- [ ] Forms (Template-driven vs Reactive)
- [ ] State management with Signals
- [ ] Change Detection and Zone.js

---

*Last updated: [Auto-generated timestamp]*
