> Purpose: Manual smoke-check checklist for core frontend flows.
> Used by: Developers/testers before merge or demo.
> Created for: Fast regression validation after UI/API contract changes.

# Frontend Smoke Checklist

Run this after UI or API-contract changes.

## Setup

1. Start backend API.
2. Start frontend: `npm run dev`.
3. Open app in browser.

## Checks

1. Chat send/cancel
   - Select model and version.
   - Send a message.
   - Confirm assistant reply renders.
   - Send another message and click cancel while loading.
   - Try sending with missing dataset/model/version and confirm reminder popup appears.
2. Chat history restore
   - Create at least two chats.
   - Open history panel and load an older chat.
   - Verify full message list is restored (not only last messages).
3. Dataset import/export
   - Download template as `json`, `csv`, `xlsx`.
   - Import valid `json`, `csv`, `xlsx`.
   - Export one dataset as `json`, `csv`, `xlsx`.
   - Confirm exported `xlsx` opens in Excel.
   - Confirm import preview/success summary includes context set/filter counts when backend returns them.
4. Dataset edit/update
   - Rename a dataset and save.
   - Verify success modal appears and new name persists after reload.
5. Training flow
   - Open `Start New Training`.
   - Start training with default config.
   - Verify training popup stepper updates.
   - If supported by backend, test cancel action.
   - Verify training list/status payload fields map consistently (`task_id`, `status`, `stage`, `progress_percent`).
6. Model page
   - Open model details from Training page.
   - Confirm performance/summary blocks load.
   - Click `Go to Chat` and verify model/version preselection.
   - Confirm model metrics payload includes numeric `accuracy`, `macro_f1`, `weighted_f1`.
7. Responsive shell
   - Resize to tablet and phone widths.
   - Verify header, sidebar tabs, and page controls remain usable.

## Build check

1. `npm run build-only` must pass.
