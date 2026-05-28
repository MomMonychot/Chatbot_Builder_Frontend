# AI Agent Project Analysis Prompt

## Overview
You are analyzing a **Vue 3 + TypeScript + Vite** chatbot builder web application with a backend API integration. The project uses PrimeVue for UI components, Vue Router for navigation, Pinia for state management, Firebase for authentication, and Vue i18n for internationalization.

---

## Project Structure & Architecture

### Tech Stack
- **Framework**: Vue 3 (Composition API)
- **Language**: TypeScript
- **Build Tool**: Vite
- **UI Library**: PrimeVue (v4.5.5) with Aura theme
- **State Management**: Pinia with persisted state
- **Routing**: Vue Router v4
- **Internationalization**: Vue i18n (English, Khmer)
- **Authentication**: Firebase
- **Editor**: Tiptap (Rich text editing)
- **Icons**: Lucide Vue Next, PrimeIcons
- **Styling**: Tailwind CSS v4, Custom CSS
- **HTTP Client**: Axios

### Folder Organization

```
src/
├── components/          # Reusable Vue components
│   ├── ui/             # UI primitives (AppIcon, AppSelect, etc.)
│   ├── auth/           # Auth-specific components
│   ├── chat/           # Chat feature components
│   ├── model/          # Model-related components
│   ├── training/       # Training-related components
│   ├── AppShell.vue    # Main layout wrapper
│   ├── AppSidebar.vue  # Navigation sidebar with chat history
│   └── AppDialogHost.vue # Modal/dialog container
├── composables/        # Reusable logic functions (Composition API)
│   ├── backendApi.js   # API client wrappers
│   ├── apiError.js     # Error handling utilities
│   ├── chatHistory*    # Chat history utilities
│   ├── datasetImportFlow.js
│   ├── trainingJobUtils.js
│   ├── modelType.js
│   ├── storageKeys.js
│   ├── useAppDialog.js
│   ├── useChatSession.js
│   ├── useClickOutside.js
│   └── useTrainingFlow.js
├── config/
│   └── api.ts          # API configuration
├── lib/
│   └── firebase.ts     # Firebase initialization
├── i18n/
│   ├── index.ts        # i18n configuration
│   └── messages/       # Locale files (en.ts, km.ts)
├── router/
│   └── index.ts        # Route definitions
├── stores/             # Pinia stores
│   ├── auth.ts         # Authentication state
│   ├── language.ts     # Language preference
│   └── navigation.ts   # Navigation state
├── styles/             # Global stylesheets
│   ├── Auth.css
│   ├── Chat.css
│   ├── Dataset.css
│   ├── Model.css
│   ├── Training.css
│   └── [feature].css
├── types/
│   └── backendApi.d.ts # API TypeScript definitions
├── views/              # Page-level components (routed views)
│   ├── Chat.vue
│   ├── Dataset.vue     # Dataset management
│   ├── DataList.vue    # Intent list for one dataset
│   ├── Dataform.vue    # Intent editor/form
│   ├── Training.vue    # Training job management
│   ├── TrainModel.vue  # Trained models list
│   ├── Model.vue       # Model detail page
│   ├── Users.vue       # Admin user management
│   ├── Login.vue
│   └── Register.vue
├── assets/             # Static assets
├── App.vue             # Root component
└── main.ts             # Application entry point
```

---

## Core Features & Page Map

| Route | View | Purpose | Auth | Role |
|-------|------|---------|------|------|
| `/login` | Login.vue | User authentication | Guest | - |
| `/register` | Register.vue | User registration | Guest | - |
| `/train-model` | TrainModel.vue | Trained models list & search | Required | User+ |
| `/training` | Training.vue | Training job creation & history | Required | User+ |
| `/dataset` | Dataset.vue | Dataset management (create, import, export) | Required | User+ |
| `/data-list/:name` | DataList.vue | Intent tags for one dataset | Required | User+ |
| `/data-form/:dbName/:tag` | Dataform.vue | Intent editor (patterns, responses, context) | Required | User+ |
| `/chat` | Chat.vue | Chat interface with trained models | Required | User+ |
| `/model/:id` | Model.vue | Model details, metrics, performance | Required | User+ |
| `/users` | Users.vue | User & organization management | Required | Admin |

---

## Key Data Models & Flows

### Authentication Flow
- Firebase auth + backend user profile sync
- Roles: `admin`, `user`
- Organizations manage access scopes
- Organization presets store preset values

### Dataset Structure
- **Dataset**: Collection of intents
- **Intent (Tag)**: Has patterns (questions), responses, context
  - **Response Types**: Static (list of answers) or Dynamic (key-value mapping)
  - **Context Set**: States that can be activated
  - **Context Filter**: States required before matching

### Training Flow
- Dataset → Create training job → Monitor progress → Trained model
- Model types: `dnn`, `bilstm`, `mnb`, `sgd`, `svm`
- Training status: Pending, Running, Completed, Failed

### Chat Flow
- Select trained model → Send message → Get response
- Chat history stored & retrievable by ID
- Support for model-switching mid-conversation

---

## Naming & Path Conventions

### Route Parameters
- `:name` = Dataset name (kebab-case or snake_case from backend)
- `:dbName` = Dataset name (query parameter equivalent)
- `:tag` = Intent tag name
- `:id` = Model ID (numeric)

### Store Keys (Pinia)
- `auth` store → User, org, profile state
- `language` store → Current locale (`en` or `km`)
- `navigation` store → UI navigation state

### API Endpoint Pattern
- All API calls via composables in `src/composables/backendApi.js`
- Functions named: `{action}{Entity}Api()` (e.g., `fetchDatasetsApi()`, `createDatasetApi()`)

### Storage Keys
- Keys defined in `src/composables/storageKeys.js`
- Pattern: `FEATURE_ENTITY_STATE` (e.g., `CHAT_HISTORY_IDS`)

### Component Props Pattern
- Required props explicitly marked
- Optional props with defaults in TypeScript interface
- Event emitters defined via `defineEmits()`

### Composable Pattern
```javascript
// composable file: useFeature.js or featureUtils.js
export function utilityFunction(param) { /* logic */ }
export const CONSTANT_VALUE = 'value'
```

---

## Code Quality Standards

### Expected Standards
1. **TypeScript**: Use strict mode, no `any` types without justification
2. **Imports**: 
   - Use absolute paths with `@/` prefix (aliased to `src/`)
   - Avoid relative imports `../../../`
3. **Naming**:
   - Variables/functions: `camelCase`
   - Classes: `PascalCase`
   - Constants: `UPPER_SNAKE_CASE`
   - Vue components: `PascalCase.vue`
4. **Accessibility**: ARIA labels, semantic HTML, keyboard navigation
5. **Error Handling**: API errors caught and displayed via `getApiErrorMessage()`
6. **Styling**: BEM for CSS class names (e.g., `auth-field`, `auth-field__label`)
7. **Comments**: 
   - JSDoc for functions in composables
   - Purpose statement at top of view components
   - Inline comments for complex logic

### ESLint Configuration
- Max warnings: 0 (strict)
- Vue 3 plugin enabled
- TypeScript support enabled

---

## Common Patterns & Anti-Patterns

### ✅ Correct Patterns

**1. API Calling in Views**
```typescript
import { fetchDatasetsApi } from "@/composables/backendApi";
import { getApiErrorMessage } from "@/composables/apiError";

const datasets = ref([]);
const loading = ref(false);
const error = ref("");

const loadDatasets = async () => {
  loading.value = true;
  error.value = "";
  try {
    const response = await fetchDatasetsApi();
    datasets.value = response.data?.data || [];
  } catch (err) {
    error.value = getApiErrorMessage(err, t("defaultErrorMsg"));
  } finally {
    loading.value = false;
  }
};
```

**2. Absolute Path Imports**
```typescript
import AppIcon from "@/components/ui/AppIcon.vue";
import { useAuthStore } from "@/stores/auth";
```

**3. Route Parameter Reading**
```typescript
const route = useRoute();
const datasetName = String(route.params.name || "").trim();
```

**4. i18n Usage**
```typescript
const { t } = useI18n();
// In template: {{ t("dataFormPage.tagName") }}
// In script: t("dataFormPage.tagName")
```

**5. Dialog/Modal Usage**
```typescript
const { showConfirm, showError } = useAppDialog();
await showConfirm("Are you sure?", "Delete Item");
```

### ❌ Anti-Patterns to Avoid

1. **Relative imports**: `import x from "../../../components/"`
2. **Direct HTTP calls**: Use composables, never raw axios in views
3. **Hardcoded strings**: Always use i18n keys
4. **Missing error handling**: Always wrap API calls in try-catch
5. **Untyped parameters**: Avoid `any` types
6. **Global state mutation**: Use proper Pinia store actions
7. **Mixed naming conventions**: Keep camelCase/PascalCase consistent
8. **Missing ARIA attributes**: Form inputs need labels, buttons need descriptions
9. **CSS class naming chaos**: Not following BEM or project conventions
10. **No comments on view purpose**: Top of view files should explain purpose/usage

---

## Import Path Aliases
- `@/` → `src/`
- Configure in `tsconfig.json` and `vite.config.ts`

---

## Analysis Checklist

When analyzing code changes or new features, verify:

### Path & Import Issues
- [ ] All imports use `@/` prefix (not relative paths)
- [ ] Imported modules exist in correct locations
- [ ] TypeScript import paths match file locations
- [ ] Circular dependencies avoided

### API Integration
- [ ] API calls happen in composables, not directly in components
- [ ] All API calls have error handling
- [ ] Loading states managed properly
- [ ] Response payload validation present

### State Management
- [ ] Store actions used for mutations (not direct state changes)
- [ ] Pinia stores properly typed
- [ ] Persisted state keys defined in `storageKeys.js`

### i18n
- [ ] No hardcoded user-facing strings
- [ ] All text uses `t()` function
- [ ] Translation keys exist in both `en.ts` and `km.ts`

### TypeScript
- [ ] No `any` types without justification
- [ ] Props and emits properly typed
- [ ] Return types specified for functions
- [ ] API response types defined in `backendApi.d.ts`

### UI/UX
- [ ] Components use PrimeVue or custom UI primitives
- [ ] Consistent styling (no inline styles mixing with CSS files)
- [ ] Responsive design (Tailwind breakpoints used)
- [ ] ARIA labels present on interactive elements

### Accessibility
- [ ] Form inputs have associated labels
- [ ] Buttons have aria-label or descriptive text
- [ ] Keyboard navigation works (Tab, Enter, Escape)
- [ ] Error messages associated with fields

---

## Commands Reference

```bash
# Development
npm run dev          # Start dev server (hot reload)

# Quality Checks
npm run lint         # Run ESLint (max-warnings=0)
npm run type-check   # Run TypeScript type checking
npm run verify       # Run lint + type-check + smoke test

# Building
npm run build        # Compile & minify for production
npm run preview      # Preview production build locally

# Smoke Tests
npm run test:smoke   # Basic smoke test (build-only)
```

---

## Common Gotchas & Notes

1. **Route redirects**: Root path `/` redirects to `/train-model`
2. **Auth guards**: 
   - `requiresAuth: true` → needs authentication
   - `guestOnly: true` → only for non-authenticated users
   - `requiresAdmin: true` → requires admin role
3. **i18n initialization**: Happens before app mount, locale defaults to `en`
4. **Firebase**: Only initialized if all required env vars present (see `firebase.ts`)
5. **Pinia persistence**: Automatically persists state to localStorage
6. **Dataset names**: Can contain special characters; often slugified in routes
7. **Training jobs**: Progress fetched from separate polling; stored in sidebar
8. **Chat history**: Limited to 100 items by default; cleanup available

---

## When Creating New Features

1. **Choose the right location**:
   - UI primitive? → `components/ui/`
   - Feature component? → `components/{feature}/`
   - Page route? → `views/{FeatureName}.vue` + add to `router/index.ts`
   - Shared logic? → `composables/{feature}Utils.js`
   - State? → `stores/{feature}.ts` (Pinia)

2. **API Integration**:
   - Add functions to `composables/backendApi.js`
   - Add types to `types/backendApi.d.ts`
   - Follow naming: `{verb}{Entity}Api()`

3. **Internationalization**:
   - Add keys to `i18n/messages/en.ts` and `i18n/messages/km.ts`
   - Use `t("key")` in templates/scripts

4. **Styling**:
   - Create `styles/{FeatureName}.css` if needed
   - Import in view component or `main.ts`
   - Use BEM naming: `.feature-name`, `.feature-name__element`, `.feature-name--modifier`

5. **Types**:
   - If accepting/returning API data, define in `types/backendApi.d.ts`
   - Use TypeScript interfaces for prop types

6. **Testing**: Run `npm run verify` before committing

---

## Output Format for Agent Responses

When analyzing or providing recommendations:

1. **Issue Format**:
   ```
   **Location**: `src/path/to/file.vue:lineNumber`
   **Issue**: Brief description
   **Severity**: Critical | Warning | Info
   **Current**: (show problematic code)
   **Recommended**: (show fixed code)
   **Reason**: Why this matters
   ```

2. **Summary**:
   - List all issues by category (Paths, Types, API, Styles, etc.)
   - Prioritize by severity (Critical first)
   - Provide actionable recommendations

3. **Planning Response**:
   - Break feature into component/store/composable pieces
   - List files to create/modify
   - Provide snippet examples
   - Note any path/naming standards to follow

---

## Questions to Guide Analysis

- Are import paths using `@/` prefix or relative imports?
- Are API calls isolated in composables or scattered in views?
- Is error handling present on all async operations?
- Are route parameters validated/sanitized?
- Are all user-facing strings using i18n keys?
- Are TypeScript types properly defined (no `any`)?
- Is state management using Pinia stores correctly?
- Are components following the established structure?
- Is accessibility (ARIA) properly implemented?
- Does the code pass `npm run lint` and `npm run type-check`?

---

**Use this prompt to provide AI agents with full context for analyzing, improving, and extending your chatbot builder project. It ensures consistency, maintainability, and adherence to project standards.**
