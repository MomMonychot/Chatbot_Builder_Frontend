# Chatbot Builder - Functionality & Requirements Analysis

**Project**: Vue 3 Chatbot Builder Web Application  
**Date**: May 2026  
**Version**: 1.0

---

## 📊 Executive Summary

This document provides a complete analysis of all functional features, user workflows, technical requirements, and API contracts for the Chatbot Builder application. It serves as:
- **Feature reference** for developers
- **Requirements checklist** for testing
- **Onboarding guide** for new team members
- **API contract** for backend coordination

---

## 🏗️ System Architecture Overview

```
┌─────────────────────────────────────────┐
│     Vue 3 Frontend (This Project)       │
│   Routes → Views → Components           │
│   State (Pinia) → Composables → API     │
└────────┬────────────────────────────────┘
         │ HTTP (Axios)
         ▼
┌─────────────────────────────────────────┐
│      Backend REST API (Flask/Node)      │
│   Auth | Datasets | Training | Chat     │
└────────┬────────────────────────────────┘
         │
    ┌────┴────┬──────────┬──────────┐
    ▼         ▼          ▼          ▼
┌────────┐┌────────┐┌────────┐┌─────────┐
│Firebase││Database││Storage ││ML Models│
│(Auth)  ││(Intent)││(Files) ││(Train)  │
└────────┘└────────┘└────────┘└─────────┘

Firebase Login → Backend Auth → Session Token → Authorized Requests
```

---

## 🔐 Feature 1: Authentication & User Management

### 1.1 Authentication Flow

#### **Requirement**: User Identity & Authorization
- ✅ Firebase email/password login
- ✅ Google OAuth login
- ✅ User registration with organization selection
- ✅ Session token persistence
- ✅ Token refresh on app init
- ✅ Logout and session cleanup

#### **Routes**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/login` | Login.vue | Email/password or Google login |
| `/register` | Register.vue | Self-service registration |

#### **Key Components**
- `AuthLanguageSelector.vue` - Language picker on auth pages
- Firebase integration in `src/lib/firebase.ts`
- `useAuthStore` (Pinia) - Auth state management

#### **API Endpoints**
```
POST /auth/login          → User credentials → Session token
POST /auth/register       → User info + org → Account created
POST /auth/me             → Verify token → User profile
POST /auth/google         → Google token → Backend token
POST /auth/logout         → Clear session
```

#### **User Roles**
| Role | Permissions |
|------|-------------|
| `user` | Create datasets, train models, chat, manage own data |
| `admin` | All user permissions + user management + org presets |

#### **Data Model: User**
```typescript
{
  id: number,
  email: string,
  first_name: string,
  last_name: string,
  role: "user" | "admin",
  org_id: number,
  profile_photo_url?: string,
  created_at: ISO8601,
  last_login: ISO8601
}
```

#### **Data Model: Organization**
```typescript
{
  id: number,
  name: string,
  preset_values: string[],  // Custom key preset list
  created_at: ISO8601
}
```

---

### 1.2 User Management (Admin Feature)

#### **Requirement**: Manage Users & Organization Presets
- ✅ List all users with role/status
- ✅ Create new user
- ✅ Update user details (name, email, role)
- ✅ Delete user
- ✅ Upload profile photo
- ✅ Manage organization presets
- ✅ Filter users by status (online, offline, disabled)

#### **Route**
| Route | Component | Access |
|-------|-----------|--------|
| `/users` | Users.vue | Admin only |

#### **API Endpoints**
```
GET /auth/users                                    → User list
POST /auth/users                                   → Create user
PATCH /auth/users/{userId}                         → Update user
PATCH /auth/users/{userId}/role                    → Update role (backward compat)
DELETE /auth/users/{userId}                        → Delete user
POST /upload/                                      → Upload photo
PATCH /auth/organizations/{orgId}                  → Update org presets
```

#### **Key Features**
- Search users by name/email
- Inline role editing
- Organization preset bulk editor
- User status indicators
- Photo upload with preview

---

## 📚 Feature 2: Dataset Management

### 2.1 Dataset CRUD

#### **Requirement**: Create, Read, Update, Delete Datasets
- ✅ Create new dataset
- ✅ List all datasets with search
- ✅ Rename/update dataset
- ✅ Duplicate dataset
- ✅ Delete dataset
- ✅ Export dataset (JSON, CSV, XLSX)
- ✅ Import dataset from file

#### **Route**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/dataset` | Dataset.vue | Dataset list & management |

#### **API Endpoints**
```
GET /dataset/                                      → List datasets
POST /dataset/                                     → Create dataset
PATCH /dataset/{name}                              → Update dataset
DELETE /dataset/{name}                             → Delete dataset
POST /dataset/{name}/duplicate                     → Clone dataset
GET /dataset/{name}/export?format=json|csv|xlsx   → Export dataset
POST /dataset/import                               → Import dataset
POST /dataset/{name}/import-preview                → Preview import
GET /dataset/search?q=                             → Search suggestions
```

#### **Data Model: Dataset**
```typescript
{
  dataset_name: string,
  dataset_revision: number,
  description?: string,
  created_at: ISO8601,
  updated_at: ISO8601,
  intent_count: number,
  pattern_count: number,
  model_count: number,
  last_trained_at?: ISO8601
}
```

#### **Import/Export Formats**
- **JSON**: Full intent structure with patterns, responses, context
- **CSV**: Flattened intent data (one row per pattern)
- **XLSX**: Formatted spreadsheet with metadata tabs

#### **Import Preview Response**
```json
{
  "success": true,
  "data": {
    "target_dataset_name": "string",
    "preview_summary": {
      "intents": {
        "added": 5,
        "updated": 2,
        "removed": 0,
        "unchanged": 3
      },
      "patterns": {
        "added": 15,
        "updated": 8,
        "removed": 0,
        "unchanged": 12
      },
      "static_responses": { "added": 8, "updated": 2, ... },
      "dynamic_keys": { "added": 0, ... },
      "dynamic_answers": { "added": 0, ... },
      "context_set": { "added": 2, "updated": 1, ... },
      "context_filter": { "added": 1, ... }
    },
    "conflicts": [
      {
        "type": "intent_exists",
        "tag": "location_irc",
        "action": "skip|replace|merge"
      }
    ]
  }
}
```

#### **Key Features**
- Dataset search with autocomplete
- Bulk import/export with conflict resolution
- Duplicate dataset with one click
- Real-time dataset count updates
- Inline rename support

---

### 2.2 Intent (Tag) Management

#### **Requirement**: Manage Intents Within Dataset
- ✅ List intent tags for dataset
- ✅ Search intents by tag name, pattern, or answer
- ✅ Paginate intent results
- ✅ Create new intent
- ✅ Edit intent (tag, patterns, responses, context)
- ✅ Delete intent

#### **Routes**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/data-list/:name` | DataList.vue | Intent tag list for dataset |
| `/data-form/:dbName/:tag` | Dataform.vue | Intent editor (create/edit) |

#### **API Endpoints**
```
GET /dataset/{name}/intent-tags                    → List intent tags
GET /dataset/{name}/intent-tags?search=q&page=n   → Search intents
POST /dataset/{name}/intent-tags                   → Create intent
GET /dataset/{name}/intent-tags/{tag}              → Get intent details
PATCH /dataset/{name}/intent-tags/{tag}            → Update intent
DELETE /dataset/{name}/intent-tags/{tag}           → Delete intent
GET /dataset/{name}/quick-preset-keys              → Get preset keys for hints
```

#### **Data Model: Intent**
```typescript
{
  tag: string,                      // Unique tag name (e.g., "location_irc")
  patterns: string[],               // User questions/phrases
  response_type: "static|dynamic",  // Response mode
  
  // Static response mode
  answers: string[],                // Bot responses
  
  // Dynamic response mode
  answer_groups: {                  // Response groups
    key: string,
    answers: string[]
  }[],
  
  context_set: string[],            // Context states to set
  context_filter: string[],         // Required context states
  
  created_at: ISO8601,
  updated_at: ISO8601,
  trained_in_models: string[]       // Model IDs that include this intent
}
```

#### **Key Features**
- **Pattern Search**: Find intents by keyword
- **Quick Presets**: Auto-fill organization preset keys
- **Static Responses**: Simple answer list
- **Dynamic Responses**: Response groups mapped to keys
- **Context Management**: Set/filter conversational context
- **Inline Rename**: Edit tag names without full form
- **Bulk Import/Export**: Dataset-level operations

#### **Search Modes**
| Mode | Search In |
|------|-----------|
| Pattern | Intent patterns/questions |
| Answer | Static/dynamic response text |
| Key | Dynamic response group keys |

---

## 🤖 Feature 3: Model Training

### 3.1 Training Job Creation & Monitoring

#### **Requirement**: Create and Track Training Jobs
- ✅ Start new training job with configuration
- ✅ Monitor training progress in real-time
- ✅ Cancel active training job
- ✅ View training history
- ✅ Access in-progress job status from sidebar
- ✅ Move to trained models after completion

#### **Routes**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/training` | Training.vue | Training creation & job history |

#### **API Endpoints**
```
GET /train-intent/config/defaults                  → Get training presets
POST /train-intent/preflight                       → Validate before training
POST /train-intent/start                           → Start training job
GET /train-intent/status                           → Get all job statuses
GET /train-intent/jobs/{job_id}                    → Get job details
POST /train-intent/jobs/{job_id}/cancel            → Cancel training
DELETE /train-intent/jobs/{job_id}                 → Delete job record
GET /train-intent/jobs                             → Training history
```

#### **Data Model: Training Job**
```typescript
{
  job_id: string,                   // UUID or task ID
  dataset_name: string,
  model_type: "dnn|bilstm|mnb|sgd|svm",
  model_id?: string,                // Set after completion
  status: "pending|running|completed|failed|cancelled",
  stage?: string,                   // e.g., "preprocessing", "training", "validation"
  progress_percent: number,         // 0-100
  eta_seconds?: number,
  error_message?: string,           // If failed
  started_at: ISO8601,
  completed_at?: ISO8601,
  config: {
    epochs: number,
    batch_size: number,
    validation_split: number,
    learning_rate: number,
    // ... other hyperparameters
  }
}
```

#### **Training Config**
```typescript
{
  model_type: "dnn" | "bilstm" | "mnb" | "sgd" | "svm",
  epochs: number,           // Default: 50
  batch_size: number,       // Default: 16
  validation_split: number, // Default: 0.2
  learning_rate: number,    // Default: 0.001
  // Additional model-specific params
}
```

#### **Model Types**
| Type | Algorithm | Use Case | Speed |
|------|-----------|----------|-------|
| `dnn` | Deep Neural Network | Complex patterns | Slow |
| `bilstm` | Bidirectional LSTM | Sequential data | Medium |
| `mnb` | Multinomial Naive Bayes | Fast baseline | Fast |
| `sgd` | Stochastic Gradient Descent | Fast classification | Fast |
| `svm` | Support Vector Machine | Binary/multi-class | Medium |

#### **Key Features**
- Configurable hyperparameters per model type
- Real-time progress updates
- Training history with filters
- Job cancellation support
- Error tracking and retry
- In-progress display in sidebar

#### **Training Status States**
```
pending → running → completed (success) ✓
pending → running → failed (error) ✗
pending → running → cancelled (user) ⊘
```

---

### 3.2 Trained Models Management

#### **Requirement**: Manage Completed Models
- ✅ List trained models
- ✅ Search models by name, type, dataset
- ✅ View model details (config, metrics)
- ✅ Filter models by status/type/dataset
- ✅ Launch chat with model
- ✅ Delete model
- ✅ Rename model
- ✅ Recently used models in chat selector

#### **Routes**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/train-model` | TrainModel.vue | Trained models list |
| `/model/:id` | Model.vue | Model detail page |

#### **API Endpoints**
```
GET /models?fetch_full=false                       → Lightweight model list
GET /models?fetch_full=true                        → Full model list with metrics
GET /models/{model_id}                             → Model details
PATCH /models/{model_id}                           → Update model (rename, etc.)
DELETE /models/{model_id}                          → Delete model
GET /models/{model_id}/metrics                     → Detailed metrics
GET /models/{model_id}/matrix                      → Confusion matrix
POST /models/{model_id}/export                     → Export model config
```

#### **Data Model: Trained Model**
```typescript
{
  model_id: string,                 // UUID
  model_name: string,               // User-friendly name
  dataset_name: string,
  dataset_revision: number,
  model_type: "dnn|bilstm|mnb|sgd|svm",
  version: string,                  // e.g., "1.3"
  status: "ready|training|archived|failed",
  trained_at: ISO8601,
  training_job_id: string,
  
  // Performance Metrics
  metrics: {
    accuracy: number,               // 0..1
    macro_f1: number,
    weighted_f1: number,
    precision?: number,
    recall?: number,
    training_time_seconds?: number
  },
  
  // Confusion Matrix
  matrix?: {
    labels: string[],
    data: number[][]
  },
  
  // Training Config Used
  config: {
    epochs: number,
    batch_size: number,
    learning_rate: number,
    // ...
  }
}
```

#### **Model Status**
| Status | Meaning |
|--------|---------|
| `ready` | Trained and available for chat |
| `training` | Currently training (in progress) |
| `archived` | No longer actively used |
| `failed` | Training failed |

#### **Key Features**
- Inline rename
- Inline delete with confirmation
- Model metrics dashboard
- Performance comparison
- Recently used tracking
- Version management

---

## 💬 Feature 4: Chat Interface

### 4.1 Chat Messaging

#### **Requirement**: Send/Receive Messages with Chatbot
- ✅ Select dataset and trained model
- ✅ Send user message
- ✅ Receive assistant reply with metadata
- ✅ View message history in conversation
- ✅ Cancel in-flight request
- ✅ Multi-turn conversation with context
- ✅ Real-time response streaming (future)

#### **Route**
| Route | Component | Purpose |
|-------|-----------|---------|
| `/chat` | Chat.vue | Chat interface |

#### **API Endpoints**
```
POST /chatbot/handle-chat-request                  → Send message & get reply
GET /chatbot/bootstrap                             → Load datasets & models
POST /chatbot/conversations                        → Create conversation
GET /chatbot/conversations/{id}                    → Load conversation
GET /chatbot/conversations/{id}/messages           → Load message history
```

#### **Data Model: Chat Request**
```typescript
{
  message: string,
  selected_model_id: string,
  conversation_id?: string,
  selected_dataset_name?: string
}
```

#### **Data Model: Chat Response**
```typescript
{
  success: true,
  data: {
    conversation_id: string,
    reply_text: string,
    intent: {
      tag: string,
      confidence: number
    },
    context: {
      current_state: string[],
      activated: string[],
      required_by_next: string[]
    },
    metadata: {
      model_version: string,
      response_time_ms: number,
      fallback_used: boolean
    }
  }
}
```

#### **Data Model: Message**
```typescript
{
  id: string,
  conversation_id: string,
  role: "user" | "assistant",
  text: string,
  intent_tag?: string,
  confidence?: number,
  timestamp: ISO8601,
  metadata?: {
    model_version?: string,
    context_state?: string[]
  }
}
```

#### **Key Features**
- Model & dataset selector with search
- Message input with send/cancel
- Message list with timestamps
- Detected intent display
- Confidence scoring
- Error handling for missing model/dataset
- Multi-turn context tracking

---

### 4.2 Chat History

#### **Requirement**: Save and Restore Conversations
- ✅ Auto-save conversations
- ✅ List chat history by date
- ✅ Search chat history
- ✅ Rename chat history
- ✅ Delete chat history entry
- ✅ Restore full conversation
- ✅ Bulk delete (clear all)
- ✅ History display in sidebar

#### **API Endpoints**
```
GET /chatbot/conversations                         → List conversations
GET /chatbot/conversations?search=q                → Search conversations
POST /chatbot/conversations/{id}/rename            → Rename conversation
DELETE /chatbot/conversations/{id}                 → Delete conversation
DELETE /chatbot/conversations/clear-all            → Clear all history
GET /chatbot/conversations/{id}/messages           → Load full history
```

#### **Data Model: Conversation**
```typescript
{
  id: string,                    // UUID
  user_id: string,
  title: string,                 // User-provided or auto-generated
  dataset_name: string,
  model_id: string,
  model_version: string,
  message_count: number,
  
  created_at: ISO8601,
  updated_at: ISO8601,
  last_message_preview?: string,
  
  messages?: Message[]           // Populated on full load
}
```

#### **Key Features**
- Search by text content
- Sort by date (newest first)
- Inline rename
- Delete with confirmation
- Last message preview
- Timestamp formatting ("2h ago", "Yesterday", etc.)
- Bulk cleanup option

---

## 🔧 Feature 5: Configuration & Localization

### 5.1 Internationalization (i18n)

#### **Requirement**: Multi-Language Support
- ✅ English (en) translations
- ✅ Khmer (km) translations
- ✅ Language selector on auth pages
- ✅ Language persistence in storage
- ✅ Dynamic locale switching
- ✅ All UI text from i18n keys

#### **i18n Structure**
```
src/i18n/
├── index.ts                    # i18n configuration
└── messages/
    ├── en.ts                   # English translations (~800+ keys)
    └── km.ts                   # Khmer translations (~800+ keys)
```

#### **i18n Usage**
```typescript
// In Vue template
{{ t("dataFormPage.tagName") }}

// In JavaScript/TypeScript
const { t } = useI18n();
const message = t("errors.generic");
```

#### **Language Keys Hierarchy**
```
auth                    → Auth/login/register
common                  → Shared terms
dataset                 → Dataset management
dataFormPage            → Intent editor
dataListPage            → Intent list
chatPage                → Chat interface
trainingPage            → Training
trainModelPage          → Trained models
modelPage               → Model details
usersPage               → User management
errors                  → Error messages
dialogs                 → Modal/confirmation text
```

#### **Key Features**
- Language stored in Pinia store
- Persisted to localStorage
- Applied on app init
- Can switch without page reload

---

### 5.2 Environment Configuration

#### **Requirement**: Environment-Based Configuration
- ✅ API base URL from `.env`
- ✅ Firebase config from `.env`
- ✅ Feature flags (future)
- ✅ Build-time compilation

#### **Environment Variables**
```bash
# Firebase
VITE_FIREBASE_API_KEY=<key>
VITE_FIREBASE_AUTH_DOMAIN=<domain>
VITE_FIREBASE_PROJECT_ID=<project>
VITE_FIREBASE_STORAGE_BUCKET=<bucket>
VITE_FIREBASE_MESSAGING_SENDER_ID=<id>
VITE_FIREBASE_APP_ID=<app>

# Backend API
VITE_API_BASE_URL=http://localhost:5000/api/v1
```

---

## 🏠 Feature 6: Navigation & Layout

### 6.1 Main Layout

#### **Requirement**: Persistent Shell & Sidebar
- ✅ AppShell component wrapping all routes
- ✅ Responsive header
- ✅ Collapsible sidebar
- ✅ Tab-based navigation (Chat History, In-Progress Training)
- ✅ Mobile-friendly responsive design

#### **Components**
| Component | Purpose |
|-----------|---------|
| AppShell.vue | Main layout wrapper |
| AppSidebar.vue | Navigation sidebar with tabs |
| AppDialogHost.vue | Modal/dialog container |

#### **Key Features**
- Header with user profile & logout
- Sidebar with two tabs: "History" (chat) and "Training" (jobs)
- In-progress training display in sidebar
- Recently used chat history
- Responsive breakpoints for tablet/mobile
- Dark mode support (Aura theme)

---

### 6.2 Navigation Routes

#### **Complete Route Map**
| Path | Name | Component | Auth | Admin | Purpose |
|------|------|-----------|------|-------|---------|
| `/` | root | - | - | - | Redirect to `/train-model` |
| `/login` | login | Login.vue | Guest | - | Email/password login |
| `/register` | register | Register.vue | Guest | - | User registration |
| `/train-model` | trainModel | TrainModel.vue | ✓ | - | Trained models list |
| `/training` | training | Training.vue | ✓ | - | Training creation & history |
| `/dataset` | data | Dataset.vue | ✓ | - | Dataset management |
| `/data-list/:name` | dataList | DataList.vue | ✓ | - | Intent list for dataset |
| `/data-form/:dbName/:tag` | dataForm | Dataform.vue | ✓ | - | Intent editor |
| `/chat` | chat | Chat.vue | ✓ | - | Chat interface |
| `/model/:id` | model | Model.vue | ✓ | - | Model details |
| `/users` | users | Users.vue | ✓ | ✓ | User management |

#### **Route Guards**
```typescript
// Before each route:
// 1. Ensure auth store initialized
// 2. Check requiresAuth: redirect to /login if not auth
// 3. Check guestOnly: redirect to /train-model if auth
// 4. Check requiresAdmin: redirect to /train-model if not admin
// 5. Apply safe redirect from query params
```

---

## 🎨 Feature 7: UI Components & Design

### 7.1 Component Library

#### **Requirement**: Consistent UI Component Set
- ✅ PrimeVue components (DataTable, Paginator, etc.)
- ✅ Custom UI primitives
- ✅ Lucide icons for consistency
- ✅ Accessible form elements

#### **Custom Components**
| Component | Purpose |
|-----------|---------|
| AppIcon | Icon wrapper (Lucide + PrimeIcons) |
| AppIconActionButton | Icon button with tooltip |
| AppPageHeader | Page title with breadcrumb |
| AppPageTitle | Styled title text |
| AppSegmentedTabs | Tab switcher |
| AppDropdownSelect | Custom select with keyboard nav |
| HeaderSearchField | Search input in header |
| RequiredMark | Red asterisk for required fields |
| TiptapEditor | Rich text editor for responses |

#### **Styling Approach**
- **Tailwind CSS** v4 for layout & utilities
- **BEM CSS** for component-specific styles
- **CSS Modules** avoided (keep in separate `.css` files)
- **Design Tokens** in `assets/tokens.css`
- **PrimeVue Aura theme** as base theme

#### **Key Classes**
```css
.auth-field           /* Auth form field wrapper */
.auth-input           /* Input element */
.auth-select-menu     /* Select wrapper */
.chat-message         /* Message in chat */
.dataset-card         /* Dataset item */
.model-card           /* Model item */
.training-progress    /* Training status bar */
```

---

## 🧪 Feature 8: Quality Assurance

### 8.1 Testing Requirements

#### **Smoke Test Checklist**
```markdown
✓ Chat send/cancel
✓ Chat history restore
✓ Dataset import/export (JSON, CSV, XLSX)
✓ Dataset edit/update
✓ Training flow (create, monitor, cancel)
✓ Model page (details, metrics, chat action)
✓ Responsive shell (tablet, phone, desktop)
✓ Build verification (npm run build)
```

#### **Build Verification**
```bash
npm run lint           # ESLint max-warnings=0
npm run type-check     # TypeScript strict mode
npm run test:smoke     # Build-only smoke test
npm run verify         # All three checks
```

---

## 📋 Feature 9: Error Handling & Validation

### 9.1 Error Handling Strategy

#### **Requirement**: Graceful Error Handling
- ✅ API error parsing with user messages
- ✅ Field validation on forms
- ✅ Timeout handling
- ✅ Network retry logic (future)
- ✅ Error boundary (via dialog modals)

#### **API Error Response**
```json
{
  "success": false,
  "message": "Dataset with name already exists",
  "error_code": "DATASET_NAME_EXISTS",
  "details": {
    "field": "dataset_name",
    "conflict_value": "my_dataset"
  }
}
```

#### **Error Display Methods**
1. **Form Field Errors**: Below input field
2. **Toast/Alert**: Top notification (SweetAlert2)
3. **Dialog Modal**: Confirmation or error details
4. **Page-Level Error**: Error state with retry button

#### **Key Composables**
```typescript
// src/composables/apiError.js
export function getApiErrorMessage(error, fallback) {
  // Extract error from axios error, validation, or use fallback
}
```

---

### 9.2 Form Validation

#### **Requirement**: Input Validation
- ✅ Required field validation
- ✅ Email format validation
- ✅ Password strength validation
- ✅ Duplicate name detection
- ✅ Real-time field errors

#### **Validation Rules**
| Field | Rules |
|-------|-------|
| Email | Required, valid format, unique |
| Password | Required, min 8 chars, complexity |
| Dataset Name | Required, unique, alphanumeric + underscore |
| Intent Tag | Required, unique per dataset |
| Pattern/Answer | Required, not empty |

---

## 🔄 Feature 10: State Management

### 10.1 Pinia Stores

#### **Auth Store** (`stores/auth.ts`)
```typescript
// State
state: {
  user: User | null,
  backendUser: BackendUser | null,
  isInitialized: boolean,
  isLoading: boolean,
  error: string
}

// Actions
registerAccount(credentials)
loginAccount(credentials)
loginWithGoogle()
logoutAccount()
syncBackendProfile()
ensureInitialized()

// Getters
canAccessApp: boolean
isAdmin: boolean
```

#### **Language Store** (`stores/language.ts`)
```typescript
// State
state: {
  locale: "en" | "km"
}

// Actions
setLocale(locale)

// Getters
currentLocale: string
```

#### **Navigation Store** (`stores/navigation.ts`)
```typescript
// State
state: {
  sidebarOpen: boolean
  currentTab: "history" | "training"
}

// Actions
toggleSidebar()
setCurrentTab(tab)
```

#### **Storage Persistence**
- Pinia auto-persists stores to localStorage
- Keys defined in `composables/storageKeys.js`
- Restored on app init

---

## 📊 Feature 11: Data Models Summary

### Complete Data Flow

```
User Registration
  ├─ Email, password, name, organization
  └─ → Backend → Firebase auth + DB user record

Dataset Creation
  ├─ Dataset name, description
  └─ → Backend → Store in database

Intent (Tag) Creation
  ├─ Tag name, patterns, answers, context
  └─ → Dataset → Backend → Database

Training Job
  ├─ Dataset + model config
  ├─ → Backend → Start ML training
  ├─ → Poll for progress
  └─ → Create model on completion

Chat Message
  ├─ Message text + model ID
  ├─ → Backend → ML inference
  ├─ → Get reply + intent + confidence
  └─ → Save to conversation

Model Metrics
  ├─ Accuracy, F1, precision, recall
  ├─ Confusion matrix
  └─ → Display on Model detail page
```

---

## 🔗 Feature 12: API Contract Summary

### Standard Response Format
```json
{
  "success": true,
  "message": "optional",
  "data": {}
}
```

### Standard Error Format
```json
{
  "success": false,
  "message": "Human-readable error",
  "error_code": "MACHINE_CODE",
  "details": {}
}
```

### Authentication Header
```
Authorization: Bearer <access_token>
```

### Base URL
```
http://localhost:5000/api/v1
```

---

## ✅ Verification Checklist

### Before Committing Code

- [ ] ESLint passes: `npm run lint`
- [ ] TypeScript passes: `npm run type-check`
- [ ] Build succeeds: `npm run build-only`
- [ ] No broken imports (all `@/` relative)
- [ ] All user text uses i18n keys
- [ ] API calls in composables, not views
- [ ] Error handling on all async
- [ ] TypeScript types defined (no `any`)
- [ ] ARIA labels on interactive elements
- [ ] Route guards working
- [ ] Auth flow tested
- [ ] No hardcoded environment values

### Before Demo/Release

- [ ] Smoke test checklist passed
- [ ] Responsive design verified
- [ ] Chat functionality working
- [ ] Training flow working
- [ ] Dataset import/export working
- [ ] Model metrics displaying
- [ ] User management working (if admin)
- [ ] Both languages rendering correctly

---

## 📚 Related Documentation

- `AI_ANALYSIS_PROMPT.md` - Project code analysis prompt for AI agents
- `docs/backend-summary-upgrade-spec.md` - Backend API contract specification
- `docs/frontend-smoke-checklist.md` - Manual testing checklist
- `README.md` - Project setup and scripts
- `package.json` - Dependencies and scripts

---

## 📞 Development Workflow

### Adding a New Feature

1. **Plan**: Define routes, components, API endpoints
2. **Create**: Implement view, components, composables
3. **API**: Add functions to `backendApi.js`
4. **i18n**: Add keys to `en.ts` and `km.ts`
5. **Types**: Add types to `backendApi.d.ts`
6. **Style**: Add CSS to `styles/{Feature}.css`
7. **Test**: Run `npm run verify`
8. **Smoke**: Manual testing per checklist
9. **Commit**: Push with clear commit message

### Modifying an Existing Feature

1. **Understand**: Read purpose comment in view file
2. **Locate**: Find related composables and stores
3. **Update**: Modify logic, add handling for edge cases
4. **Validate**: Ensure all paths covered
5. **Test**: `npm run verify` + smoke tests
6. **Commit**: Reference issue/feature in message

---

**Document Version**: 1.0  
**Last Updated**: May 2026  
**Maintainers**: Development Team  
**Status**: Active & In Use
