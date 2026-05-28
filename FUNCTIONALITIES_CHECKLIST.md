# Chatbot Builder - Functionalities & Requirements Checklist

**Project**: Vue 3 Chatbot Builder Web Application  
**Last Updated**: May 2026  
**Format**: Structured List with Acceptance Criteria

---

## 🎯 Quick Navigation

1. [Authentication](#1-authentication--user-management)
2. [User Management](#2-user-management-admin)
3. [Datasets](#3-dataset-management)
4. [Intents](#4-intent-management)
5. [Training](#5-model-training)
6. [Chat](#6-chat-interface)
7. [Models](#7-trained-models)
8. [Navigation](#8-navigation--routing)
9. [i18n](#9-internationalization)
10. [UI/UX](#10-uiux-features)
11. [Error Handling](#11-error-handling)
12. [Quality Assurance](#12-quality-assurance)

---

## 1. Authentication & User Management

### 1.1 User Login
- [ ] Email & password login via Firebase
- [ ] Google OAuth login
- [ ] Session token persistence
- [ ] Token auto-refresh on app init
- [ ] Error handling for invalid credentials
- [ ] Loading state during authentication

**Routes**: `/login`

**API**: 
- `POST /auth/login` - Email/password auth
- `POST /auth/google` - Google OAuth

**User Fields**:
```
email: string (required, unique)
password: string (8+ chars, not plain-text)
first_name: string
last_name: string
org_id: number (foreign key)
role: "user" | "admin"
profile_photo_url: string (optional)
created_at: timestamp
last_login: timestamp
```

---

### 1.2 User Registration
- [ ] Self-service registration form
- [ ] Organization selection on signup
- [ ] Email validation
- [ ] Password strength requirements
- [ ] Password confirmation
- [ ] Terms acceptance (if required)
- [ ] Registration success notification
- [ ] Auto-login after registration

**Routes**: `/register`

**API**: 
- `POST /auth/register` - Create new user
- `GET /auth/organizations` - Fetch org list

**Validation**:
```
First Name: required, 2-50 chars
Last Name: required, 2-50 chars
Email: required, valid format, unique
Password: required, 8+ chars, complexity
Organization: required, from dropdown
```

---

### 1.3 Session Management
- [ ] Logout functionality
- [ ] Session persistence in localStorage
- [ ] Token refresh mechanism
- [ ] Automatic logout on token expiry
- [ ] Clear session on app unload
- [ ] Prevent access without valid token

**API**: 
- `POST /auth/logout` - Clear session
- `POST /auth/refresh` - Refresh token

---

### 1.4 User Profile
- [ ] View current user info
- [ ] Upload/change profile photo
- [ ] Display user's organization
- [ ] Show user role
- [ ] Edit profile details (future)

**API**: 
- `GET /auth/me` - Current user info
- `POST /upload/` - Upload photo
- `PATCH /auth/me` - Update profile

---

## 2. User Management (Admin)

### 2.1 User List & Search
- [ ] Display all users in table
- [ ] Search users by name/email
- [ ] Pagination with configurable page size
- [ ] Sort by name, email, role, status
- [ ] Filter by role (admin, user)
- [ ] Filter by status (online, offline, disabled)
- [ ] Show user count
- [ ] Show last login time

**Route**: `/users` (Admin only)

**API**: 
- `GET /auth/users` - List users
- `GET /auth/users?search=` - Search users

---

### 2.2 Create User
- [ ] Form to create new user
- [ ] Assign email and temporary password (or send invite)
- [ ] Assign to organization
- [ ] Assign role (user or admin)
- [ ] Validation before submission
- [ ] Success confirmation
- [ ] Error handling

**API**: 
- `POST /auth/users` - Create user

**Form Fields**:
```
First Name: required
Last Name: required
Email: required, unique
Organization: required dropdown
Role: required dropdown (user, admin)
```

---

### 2.3 Update User
- [ ] Edit user name
- [ ] Edit user email
- [ ] Change user organization
- [ ] Change user role
- [ ] Inline role editing (quick update)
- [ ] Confirmation before save
- [ ] Success notification

**API**: 
- `PATCH /auth/users/{userId}` - Update user
- `PATCH /auth/users/{userId}/role` - Update role only

---

### 2.4 Delete User
- [ ] Delete user from system
- [ ] Confirmation dialog before delete
- [ ] Warning about data loss
- [ ] Success notification
- [ ] Refresh user list

**API**: 
- `DELETE /auth/users/{userId}` - Delete user

---

### 2.5 Profile Photo Management
- [ ] Upload user profile photo
- [ ] Display photo in user list
- [ ] Display photo in header
- [ ] Support JPG, PNG formats
- [ ] Image preview before upload
- [ ] Error handling for large files

**API**: 
- `POST /upload/` - Upload file

---

### 2.6 Organization Preset Management
- [ ] View organization presets (key list)
- [ ] Select organization from dropdown
- [ ] Edit preset keys
- [ ] Add new preset field
- [ ] Remove preset field
- [ ] Save changes
- [ ] Validation (no empty keys)

**API**: 
- `PATCH /auth/organizations/{orgId}` - Update presets

**Data**:
```
organization_id: number
preset_values: string[] (list of keys)
```

---

## 3. Dataset Management

### 3.1 Dataset CRUD Operations

#### Create Dataset
- [ ] Form to create new dataset
- [ ] Dataset name field (required, unique)
- [ ] Optional description
- [ ] Validation before submission
- [ ] Success notification with redirect
- [ ] Auto-redirect to dataset after creation

**API**: 
- `POST /dataset/` - Create dataset

**Fields**:
```
dataset_name: string (required, unique, alphanumeric + _)
description: string (optional)
```

#### Read Dataset List
- [ ] Display all datasets in table or cards
- [ ] Show dataset name, intent count, pattern count
- [ ] Show last trained date
- [ ] Show dataset creation date
- [ ] Pagination support
- [ ] No datasets message if empty

**API**: 
- `GET /dataset/` - List all datasets

#### Update Dataset
- [ ] Rename dataset inline or form
- [ ] Edit description
- [ ] Confirmation before save
- [ ] Success notification
- [ ] Refresh list after update

**API**: 
- `PATCH /dataset/{name}` - Update dataset

#### Delete Dataset
- [ ] Delete button with confirmation
- [ ] Warning dialog with dataset name
- [ ] Cascade delete intents (if allowed)
- [ ] Success notification
- [ ] Refresh list after delete

**API**: 
- `DELETE /dataset/{name}` - Delete dataset

---

### 3.2 Dataset Search & Filter
- [ ] Search by dataset name
- [ ] Search suggestions (autocomplete)
- [ ] Filter by date range (optional)
- [ ] Sort by name, date created, date modified
- [ ] Show search results count
- [ ] Clear search button

**API**: 
- `GET /dataset/search?q=` - Search suggestions

---

### 3.3 Dataset Duplicate
- [ ] Duplicate existing dataset
- [ ] Auto-generate new name (e.g., "dataset_copy_1")
- [ ] Allow name customization before duplicate
- [ ] Copy all intents/patterns/responses
- [ ] Success notification
- [ ] Redirect to duplicated dataset

**API**: 
- `POST /dataset/{name}/duplicate` - Clone dataset

---

### 3.4 Dataset Import
- [ ] Upload file (JSON, CSV, XLSX)
- [ ] File type validation
- [ ] Preview import results before confirmation
- [ ] Show import summary (intents added/updated/removed)
- [ ] Conflict resolution (skip, replace, merge)
- [ ] Progress indicator for large imports
- [ ] Success summary message
- [ ] Error handling with details

**API**: 
- `POST /dataset/import-preview` - Preview import
- `POST /dataset/import` - Execute import

**Import Summary Fields**:
```
intents: { added, updated, removed, unchanged }
patterns: { added, updated, removed, unchanged }
static_responses: { added, updated, removed, unchanged }
dynamic_keys: { added, updated, removed, unchanged }
dynamic_answers: { added, updated, removed, unchanged }
context_set: { added, updated, removed, unchanged }
context_filter: { added, updated, removed, unchanged }
```

---

### 3.5 Dataset Export
- [ ] Export to JSON format
- [ ] Export to CSV format
- [ ] Export to XLSX (Excel) format
- [ ] Choose format before download
- [ ] Download file with dataset name
- [ ] Include all intents and metadata
- [ ] Proper file formatting

**API**: 
- `GET /dataset/{name}/export?format=json|csv|xlsx`

---

## 4. Intent Management

### 4.1 Intent List & Search

#### List Intents
- [ ] Display intent tags in table/cards
- [ ] Show tag name, pattern count, response type
- [ ] Pagination (default 20 per page)
- [ ] "No intents" message if empty
- [ ] Show total intent count

**Route**: `/data-list/:name` (dataset name)

**API**: 
- `GET /dataset/{name}/intent-tags` - List intents

#### Search Intents
- [ ] Search by tag name
- [ ] Search by pattern text
- [ ] Search by answer/response text
- [ ] Search by key (for dynamic responses)
- [ ] Search mode selector (Pattern/Answer/Key)
- [ ] Highlight matching text
- [ ] Real-time search results

**API**: 
- `GET /dataset/{name}/intent-tags?search=q&mode=pattern|answer|key`

#### Paginate Intents
- [ ] Page size selector (10, 20, 50)
- [ ] Previous/Next buttons
- [ ] Jump to page input
- [ ] Show current page and total
- [ ] Maintain search/filter on pagination

---

### 4.2 Create Intent
- [ ] Navigation to create form
- [ ] Tag name field (required, unique per dataset)
- [ ] Add patterns (questions)
- [ ] Choose response type (Static or Dynamic)
- [ ] Add responses/answer groups
- [ ] Add context set (optional)
- [ ] Add context filter (optional)
- [ ] Validation before save
- [ ] Success notification
- [ ] Redirect to intent list

**Route**: `/data-form/:dbName?` (new intent)

**API**: 
- `POST /dataset/{name}/intent-tags` - Create intent

**Intent Fields**:
```
tag: string (required, unique)
patterns: string[] (1+ required)
response_type: "static" | "dynamic"
answers: string[] (if static)
answer_groups: Array<{key: string, answers: string[]}> (if dynamic)
context_set: string[]
context_filter: string[]
```

---

### 4.3 Edit Intent
- [ ] Load intent data into form
- [ ] Edit tag name (if not used in models)
- [ ] Edit patterns
- [ ] Change response type
- [ ] Edit responses
- [ ] Edit context set/filter
- [ ] Validation before save
- [ ] Track changes before save
- [ ] Success notification

**Route**: `/data-form/:dbName/:tag` (edit intent)

**API**: 
- `GET /dataset/{name}/intent-tags/{tag}` - Get intent
- `PATCH /dataset/{name}/intent-tags/{tag}` - Update intent

---

### 4.4 Delete Intent
- [ ] Delete button on edit page
- [ ] Confirmation dialog with tag name
- [ ] Warning if intent used in trained models
- [ ] Success notification
- [ ] Redirect to intent list

**API**: 
- `DELETE /dataset/{name}/intent-tags/{tag}` - Delete intent

---

### 4.5 Pattern Management
- [ ] Add pattern field dynamically
- [ ] Remove pattern field
- [ ] Pattern validation (not empty)
- [ ] Duplicate pattern detection (warning)
- [ ] "Jump to Pattern" search
- [ ] Sort patterns by quick preset
- [ ] Default pattern order option

**UI Features**:
- Input for each pattern
- Add/Remove buttons per row
- Pattern count display
- Clear/Reset buttons

---

### 4.6 Response Management

#### Static Responses
- [ ] Add answer field dynamically
- [ ] Remove answer field
- [ ] Answer validation (not empty)
- [ ] Multiple answer options per intent
- [ ] Rich text editor for answers (optional)

#### Dynamic Responses
- [ ] Group responses by key
- [ ] Add/remove response groups
- [ ] Key field per group
- [ ] Multiple answers per key
- [ ] Add/remove answers within group
- [ ] Validation (no empty keys/answers)

**UI Features**:
- Response type toggle (Static ↔ Dynamic)
- Group selector for keys
- Add group button
- Answer input fields per group
- Remove group/answer buttons

---

### 4.7 Context Management
- [ ] Context Set: Add states to activate
- [ ] Context Filter: Add required states
- [ ] Tag input with suggestions
- [ ] Quick presets: Auto-fill from org presets
- [ ] Single preset mode (replace)
- [ ] Multiple preset mode (combine)
- [ ] Validation (no duplicates)

**API**: 
- `GET /dataset/{name}/quick-preset-keys` - Get preset suggestions

---

## 5. Model Training

### 5.1 Training Configuration
- [ ] Access training configuration page
- [ ] Select dataset for training
- [ ] Select model type (DNN, BiLSTM, MNB, SGD, SVM)
- [ ] Configure hyperparameters
- [ ] Set epochs, batch size, learning rate
- [ ] Validation split configuration
- [ ] Load default configuration
- [ ] Custom configuration support
- [ ] Configuration reset button

**Route**: `/training`

**API**: 
- `GET /train-intent/config/defaults` - Get default config

**Config Fields**:
```
model_type: "dnn" | "bilstm" | "mnb" | "sgd" | "svm"
epochs: number (default 50)
batch_size: number (default 16)
validation_split: number (0.0-1.0, default 0.2)
learning_rate: number (default 0.001)
```

---

### 5.2 Training Job Preflight
- [ ] Validate dataset exists
- [ ] Validate dataset has intents
- [ ] Validate dataset has patterns
- [ ] Check no training in progress
- [ ] Show preflight errors if any
- [ ] Enable "Start Training" only if valid

**API**: 
- `POST /train-intent/preflight` - Validate before training

---

### 5.3 Start Training
- [ ] "Start Training" button/action
- [ ] Confirmation dialog with config summary
- [ ] Disable form during submission
- [ ] Show progress/loading indicator
- [ ] Display job ID
- [ ] Show start time
- [ ] Auto-refresh status
- [ ] Success notification

**API**: 
- `POST /train-intent/start` - Start training job

**Request**:
```
dataset_name: string
model_type: string
epochs: number
batch_size: number
validation_split: number
learning_rate: number
```

**Response**:
```
job_id: string
status: "pending" | "running"
started_at: timestamp
dataset_name: string
model_type: string
```

---

### 5.4 Monitor Training Progress
- [ ] Display current job status (pending, running, completed, failed)
- [ ] Show progress percentage (0-100%)
- [ ] Display current training stage
- [ ] Estimate time remaining (ETA)
- [ ] Show elapsed time
- [ ] Auto-refresh every 2-5 seconds
- [ ] Stop auto-refresh when complete
- [ ] Error message if training fails

**API**: 
- `GET /train-intent/status` - Get all job statuses
- `GET /train-intent/jobs/{job_id}` - Get job details

**Status Response**:
```
job_id: string
dataset_name: string
model_type: string
status: "pending" | "running" | "completed" | "failed" | "cancelled"
stage: string (e.g., "preprocessing", "training", "validation")
progress_percent: number (0-100)
eta_seconds: number
error_message: string (if failed)
started_at: timestamp
completed_at: timestamp
```

---

### 5.5 Cancel Training
- [ ] Cancel button for running jobs
- [ ] Confirmation before cancel
- [ ] Update status to "cancelled"
- [ ] Stop auto-refresh
- [ ] Success notification
- [ ] Display cancel time

**API**: 
- `POST /train-intent/jobs/{job_id}/cancel` - Cancel job

---

### 5.6 Training History
- [ ] List all training jobs (past and present)
- [ ] Show job status, type, start/end time
- [ ] Show job duration
- [ ] Filter by status (all, running, completed, failed)
- [ ] Filter by dataset
- [ ] Sort by date (newest first)
- [ ] Pagination
- [ ] Delete completed job records
- [ ] Clear all history option (with confirmation)

**API**: 
- `GET /train-intent/jobs` - Training history
- `DELETE /train-intent/jobs/{job_id}` - Delete job
- `DELETE /train-intent/jobs/clear-all` - Clear all history

---

### 5.7 In-Progress Training in Sidebar
- [ ] Display active training jobs in sidebar
- [ ] Show dataset name
- [ ] Show model type
- [ ] Show progress bar with percentage
- [ ] Auto-update progress
- [ ] Click to view full details
- [ ] Show status badge (Running, Pending, etc.)
- [ ] Remove from sidebar when completed
- [ ] Minimize/expand section

---

## 6. Chat Interface

### 6.1 Chat Page Setup
- [ ] Load chat page with empty state
- [ ] Display dataset selector
- [ ] Display model selector (changes based on dataset)
- [ ] Display version selector (for model)
- [ ] Search functionality in selectors
- [ ] Recently used models quick access
- [ ] "Message required" when no model selected

**Route**: `/chat`

**API**: 
- `GET /chatbot/bootstrap` - Load datasets & models

**Bootstrap Response**:
```
datasets: Array<{
  dataset_name: string
  dataset_revision: number
  models: Array<{
    model_id: string
    model_name: string
    model_type: string
    version: string
    status: "ready" | "training" | "failed" | "archived"
    trained_at: timestamp
    metrics: { accuracy, macro_f1, weighted_f1 }
  }>
}>
```

---

### 6.2 Send Message
- [ ] Message input field
- [ ] Send button (disabled if no model selected)
- [ ] Loading indicator while sending
- [ ] Cancel send button during loading
- [ ] Clear input after send
- [ ] Error handling if send fails
- [ ] Keyboard shortcut (Enter to send, optional)
- [ ] Emoji support (optional)

**API**: 
- `POST /chatbot/handle-chat-request` - Send message

**Request**:
```
message: string
selected_model_id: string
conversation_id: string (optional)
selected_dataset_name: string (optional)
```

---

### 6.3 Receive Response
- [ ] Display assistant reply
- [ ] Show detected intent tag
- [ ] Show intent confidence score
- [ ] Display context state changes
- [ ] Show response time
- [ ] Parse reply text for links (optional)
- [ ] Rich formatting of reply (optional)
- [ ] Copy to clipboard option

**Response**:
```
conversation_id: string
reply_text: string
intent: { tag: string, confidence: number }
context: {
  current_state: string[]
  activated: string[]
  required_by_next: string[]
}
metadata: {
  model_version: string
  response_time_ms: number
  fallback_used: boolean
}
```

---

### 6.4 Message History Display
- [ ] Show all messages in conversation thread
- [ ] User messages on one side, assistant on other
- [ ] Timestamps for each message
- [ ] Intent tags displayed for assistant messages
- [ ] Confidence scores for detected intents
- [ ] Scroll to bottom on new message
- [ ] Message count display

**Data Model**:
```
id: string
conversation_id: string
role: "user" | "assistant"
text: string
intent_tag: string (assistant only)
confidence: number (assistant only)
timestamp: ISO8601
metadata: object
```

---

### 6.5 Conversation Management
- [ ] Create new conversation
- [ ] Auto-save conversation
- [ ] Load previous conversation
- [ ] Switch between conversations
- [ ] Full message history on load
- [ ] Maintain context across messages

**API**: 
- `POST /chatbot/conversations` - Create conversation
- `GET /chatbot/conversations/{id}` - Load conversation
- `GET /chatbot/conversations/{id}/messages` - Load messages

---

## 7. Trained Models

### 7.1 Trained Models List
- [ ] Display all trained models in table/cards
- [ ] Show model name, type, dataset, accuracy
- [ ] Show training date
- [ ] Show version
- [ ] Show status (ready, training, archived, failed)
- [ ] Pagination
- [ ] Search by name/type/dataset
- [ ] Filter by status
- [ ] Filter by model type
- [ ] Sort by date, accuracy, name

**Route**: `/train-model`

**API**: 
- `GET /models?fetch_full=false` - Lightweight list
- `GET /models?fetch_full=true` - Full list with metrics

**Model Data**:
```
model_id: string
model_name: string
dataset_name: string
model_type: string
status: "ready" | "training" | "archived" | "failed"
trained_at: timestamp
version: string
accuracy: number (0-1)
macro_f1: number
weighted_f1: number
```

---

### 7.2 Model Details Page
- [ ] Display comprehensive model information
- [ ] Show configuration used for training
- [ ] Display performance metrics
- [ ] Show confusion matrix
- [ ] Display training history
- [ ] Export model option
- [ ] Delete model option
- [ ] Rename model option
- [ ] "Go to Chat" quick action

**Route**: `/model/:id`

**API**: 
- `GET /models/{model_id}` - Model details
- `GET /models/{model_id}/metrics` - Metrics details
- `GET /models/{model_id}/matrix` - Confusion matrix

**Details Response**:
```
model_id: string
model_name: string
dataset_name: string
dataset_revision: number
model_type: string
version: string
status: string
trained_at: timestamp
training_duration_seconds: number
config: {
  epochs: number
  batch_size: number
  learning_rate: number
  ...
}
metrics: {
  accuracy: number
  macro_f1: number
  weighted_f1: number
  precision: number
  recall: number
}
matrix: {
  labels: string[]
  data: number[][]
}
```

---

### 7.3 Model Performance Visualization
- [ ] Display accuracy as gauge/percentage
- [ ] Display F1 scores
- [ ] Display confusion matrix as heatmap
- [ ] Show per-class metrics if available
- [ ] Chart for training history (loss over epochs, optional)
- [ ] Performance comparison vs. other models (optional)

---

### 7.4 Rename Model
- [ ] Inline rename or edit modal
- [ ] Validation (not empty, unique if required)
- [ ] Confirmation before save
- [ ] Success notification
- [ ] Refresh display

**API**: 
- `PATCH /models/{model_id}` - Update model name

---

### 7.5 Delete Model
- [ ] Delete button on details page
- [ ] Confirmation dialog with model name
- [ ] Warning about data loss
- [ ] Success notification
- [ ] Redirect to models list

**API**: 
- `DELETE /models/{model_id}` - Delete model

---

### 7.6 Export Model
- [ ] Export model configuration
- [ ] Export trained model weights (if supported)
- [ ] Export as downloadable file
- [ ] Include metadata in export

**API**: 
- `POST /models/{model_id}/export` - Export model

---

### 7.7 Quick Chat Action
- [ ] "Go to Chat" button on model details
- [ ] Pre-select model in chat page
- [ ] Navigate to chat with context
- [ ] Load model and dataset in chat selector

---

## 8. Navigation & Routing

### 8.1 Route Configuration

| Path | Name | Component | Auth | Admin | Purpose |
|------|------|-----------|------|-------|---------|
| `/` | root | - | - | - | Redirect to trainModel |
| `/login` | login | Login.vue | Guest | - | Login page |
| `/register` | register | Register.vue | Guest | - | Registration page |
| `/train-model` | trainModel | TrainModel.vue | ✓ | - | Trained models |
| `/training` | training | Training.vue | ✓ | - | Training jobs |
| `/dataset` | data | Dataset.vue | ✓ | - | Datasets list |
| `/data-list/:name` | dataList | DataList.vue | ✓ | - | Intent list |
| `/data-form/:dbName/:tag` | dataForm | Dataform.vue | ✓ | - | Intent editor |
| `/chat` | chat | Chat.vue | ✓ | - | Chat |
| `/model/:id` | model | Model.vue | ✓ | - | Model details |
| `/users` | users | Users.vue | ✓ | ✓ | User management |

---

### 8.2 Route Guards
- [ ] `requiresAuth` guard: Redirect to /login if not authenticated
- [ ] `guestOnly` guard: Redirect to /train-model if already auth
- [ ] `requiresAdmin` guard: Redirect to /train-model if not admin
- [ ] Query param redirect: `?redirect=/path` after login
- [ ] Safe redirect validation (prevent open redirects)
- [ ] Initialize auth before checking guards

---

### 8.3 Sidebar Navigation
- [ ] Logo/home button
- [ ] Primary navigation links
- [ ] Responsive collapse on mobile
- [ ] Highlight active route
- [ ] Two tabs: Chat History and Training
- [ ] In-progress training display
- [ ] User profile menu
- [ ] Logout button

---

### 8.4 Header
- [ ] Page title/breadcrumb
- [ ] Search field (context-aware)
- [ ] User profile photo
- [ ] User name display
- [ ] Notifications icon (optional)
- [ ] Settings menu (optional)
- [ ] Responsive design

---

## 9. Internationalization

### 9.1 Language Support
- [ ] English (en) full translations
- [ ] Khmer (km) full translations
- [ ] Language selector on auth pages
- [ ] Language persistence in localStorage
- [ ] Language switch without page reload
- [ ] Store language preference in user profile

---

### 9.2 i18n Keys Structured By Feature
- [ ] `auth.*` - Login, register, errors
- [ ] `common.*` - Shared terms
- [ ] `dataset.*` - Dataset management
- [ ] `dataFormPage.*` - Intent editor
- [ ] `dataListPage.*` - Intent list
- [ ] `chatPage.*` - Chat interface
- [ ] `trainingPage.*` - Training
- [ ] `trainModelPage.*` - Trained models
- [ ] `modelPage.*` - Model details
- [ ] `usersPage.*` - User management
- [ ] `errors.*` - Error messages
- [ ] `dialogs.*` - Modal text

---

### 9.3 Translation Completeness
- [ ] All user-facing text in i18n keys
- [ ] No hardcoded strings in code
- [ ] All supported languages have same keys
- [ ] Placeholder strings in translations
- [ ] Number/date formatting per locale
- [ ] Pluralization support

---

## 10. UI/UX Features

### 10.1 Responsive Design
- [ ] Mobile layout (< 640px)
- [ ] Tablet layout (640px - 1024px)
- [ ] Desktop layout (> 1024px)
- [ ] Sidebar collapses on mobile
- [ ] Touch-friendly button sizes
- [ ] Readable text sizes
- [ ] Proper spacing and padding

---

### 10.2 Accessibility (WCAG 2.1 AA)
- [ ] ARIA labels on interactive elements
- [ ] Semantic HTML structure
- [ ] Keyboard navigation (Tab, Enter, Escape)
- [ ] Focus indicators visible
- [ ] Color contrast ratio ≥ 4.5:1
- [ ] Form labels associated with inputs
- [ ] Error messages linked to fields
- [ ] Alt text for images (if any)
- [ ] Skip to main content link (optional)

---

### 10.3 Loading States
- [ ] Spinner/skeleton on data load
- [ ] Disabled form during submission
- [ ] Button loading state
- [ ] Progress bar for long operations
- [ ] Estimated time remaining (ETA) displays

---

### 10.4 Empty States
- [ ] Empty message when no data
- [ ] Call-to-action button (create new, etc.)
- [ ] Icon/illustration (optional)
- [ ] Clear, helpful instructions

---

### 10.5 Error States
- [ ] Error banner/toast
- [ ] Error message clarity
- [ ] Retry button on failure
- [ ] Error logging for debugging
- [ ] User-friendly error messages (no tech jargon)

---

### 10.6 Confirmation Dialogs
- [ ] Delete confirmations
- [ ] Action confirmations
- [ ] Clear wording
- [ ] Primary action highlighted
- [ ] Keyboard shortcuts (Enter/Escape)

---

### 10.7 Form Validation
- [ ] Real-time field validation
- [ ] Clear error messages per field
- [ ] Disable submit if invalid
- [ ] Visual error indicators
- [ ] Success feedback after submit

---

### 10.8 Notifications
- [ ] Toast notifications for actions
- [ ] Success notifications (create, update, delete)
- [ ] Error notifications with retry
- [ ] Warning notifications
- [ ] Auto-dismiss after timeout
- [ ] Manual dismiss option

---

## 11. Error Handling

### 11.1 API Error Handling
- [ ] Parse axios error responses
- [ ] Extract error message from response
- [ ] Fallback error message if unavailable
- [ ] HTTP status code handling (4xx, 5xx)
- [ ] Network error handling
- [ ] Timeout error handling
- [ ] Retry logic (for transient failures, optional)

**API Error Response Format**:
```json
{
  "success": false,
  "message": "Human-readable error",
  "error_code": "MACHINE_CODE",
  "details": {}
}
```

---

### 11.2 Form Validation Errors
- [ ] Required field validation
- [ ] Email format validation
- [ ] Password strength validation
- [ ] Unique value validation (check backend)
- [ ] Field-level error display
- [ ] Summary of all errors (optional)

---

### 11.3 Authentication Errors
- [ ] Invalid credentials message
- [ ] Expired token handling
- [ ] Refresh token retry
- [ ] Logout on persistent auth failure
- [ ] Session timeout warning (optional)

---

### 11.4 API-Specific Errors
- [ ] Dataset not found (404)
- [ ] Intent not found (404)
- [ ] Model not found (404)
- [ ] Dataset name already exists (409)
- [ ] Training already in progress (400)
- [ ] Invalid configuration (400)
- [ ] Insufficient permissions (403)
- [ ] Server error (500) with retry

---

## 12. Quality Assurance

### 12.1 Build & Lint Checks
- [ ] `npm run lint` passes with 0 warnings
- [ ] `npm run type-check` passes
- [ ] `npm run build-only` succeeds
- [ ] No console errors or warnings
- [ ] No broken imports

---

### 12.2 Smoke Test Checklist
- [ ] Login flow works
- [ ] Registration flow works
- [ ] Create dataset works
- [ ] Edit intent works
- [ ] Import dataset works
- [ ] Export dataset (JSON, CSV, XLSX) works
- [ ] Start training works
- [ ] Monitor training progress works
- [ ] Cancel training works
- [ ] View trained models works
- [ ] View model details works
- [ ] Send chat message works
- [ ] View chat history works
- [ ] Rename/delete history works
- [ ] User management (if admin) works
- [ ] Language switching works
- [ ] Responsive layout on mobile/tablet
- [ ] No broken links

---

### 12.3 Performance
- [ ] Page load time < 3 seconds
- [ ] Chat response time < 2 seconds
- [ ] Search autocomplete < 500ms
- [ ] Dataset import/export handles 1000+ intents
- [ ] Training progress update smooth (≤ 5 sec intervals)
- [ ] No memory leaks in long sessions

---

### 12.4 Browser Compatibility
- [ ] Chrome 90+
- [ ] Firefox 88+
- [ ] Safari 14+
- [ ] Edge 90+
- [ ] Mobile Safari (iOS 14+)
- [ ] Chrome Mobile (Android 10+)

---

### 12.5 Security
- [ ] No hardcoded secrets in code
- [ ] Environment variables for config
- [ ] HTTPS enforced in production
- [ ] CSRF protection (if applicable)
- [ ] XSS prevention (Vue auto-escapes)
- [ ] SQL injection prevention (API responsibility)
- [ ] Rate limiting on API (API responsibility)
- [ ] Secure password handling (Firebase)

---

### 12.6 Data & Privacy
- [ ] User data encrypted in transit
- [ ] Secure token storage (httpOnly cookies, optional)
- [ ] Logout clears sensitive data
- [ ] No sensitive data in localStorage (except safe keys)
- [ ] GDPR compliance (delete account, export data, optional)
- [ ] Audit logs for admin actions (optional)

---

## 📋 Pre-Commit Checklist

Before committing code:
- [ ] ESLint passes: `npm run lint`
- [ ] TypeScript passes: `npm run type-check`
- [ ] Build succeeds: `npm run build-only`
- [ ] No `any` types without justification
- [ ] All imports use `@/` prefix
- [ ] All user text in i18n keys
- [ ] API calls in composables, not views
- [ ] Error handling on all async operations
- [ ] ARIA labels on interactive elements
- [ ] Route guards working
- [ ] No console.log left (use proper logging)
- [ ] Git commit message is clear & descriptive

---

## 🚀 Pre-Release Checklist

Before releasing:
- [ ] Smoke test checklist: ALL PASSED
- [ ] Performance targets met
- [ ] Browser compatibility verified
- [ ] Security review completed
- [ ] Accessibility audit passed
- [ ] Both languages tested (EN & KM)
- [ ] Mobile/tablet/desktop responsive verified
- [ ] Error handling tested
- [ ] Edge cases covered
- [ ] Documentation updated
- [ ] Known issues documented
- [ ] Deployment procedure verified

---

**Document Version**: 1.0  
**Format**: Checklist with Functional Requirements  
**Last Updated**: May 2026  
**Use with**: AI_ANALYSIS_PROMPT.md + FUNCTIONALITY_REQUIREMENTS.md
