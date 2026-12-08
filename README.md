# WebMorph

An intent-aware workspace demo. Describe a task and watch the workspace reorganize its navigation, information hierarchy, component layout, density, and next actions.

## Run locally

```sh
npm install
npm run dev
```

## Try it

- Enter **“Investigate today’s failed transactions”** to get a guided flow: failed transactions → root cause → related events → resolution. Select different payments, review their timelines, then queue a demo action and see it in the audit trail.
- Search transactions by customer, ID, or cause; filter by status and sort by newest, oldest, or amount.
- Ask for a revenue review or type **“Prepare a revenue report using last month’s data”**. Report mode lets you choose a period and downloads a CSV with summary metrics and sample transactions.
- Try **“Prepare for a team check-in”** to get team metrics, updates, a generated agenda, completion controls that update readiness, and a copy-to-clipboard action. Agenda progress persists in this browser.
- Enter **“Compare these three products by revenue and returns”** to open a product comparison workspace. Select 2–3 products, rank by revenue, conversion, returns, or units sold, and see the recommendation and table update.
- Intent detection uses weighted phrase and keyword signals, including common English and Roman Hindi task words. Unclear requests ask for a supported task; requests with competing meanings ask you to choose.
- Include words such as **urgent**, **ASAP**, or **due today** to bring priority items forward. A date like “today’s transactions” filters the timeframe without incorrectly marking the task urgent.
- Resize the window to see the workspace reorganize for wide, compact, and phone layouts. The current layout is labeled in the top bar.
- Use the sidebar preferences to switch to larger text and high contrast. Both preferences persist locally.
- Rate an adapted workspace as helpful or not helpful. “Needs work” switches to a reduced focus view; “Show more details” restores the denser layout. The density preference persists locally.
- Reopen a recent goal from **Pick up where you left off**. Intent history is saved in this browser.
- Refresh the page during an investigation or report, and the active task, workflow step, selection, and report settings are restored in this browser.
- **Recent workspace actions** keeps a local audit history of opened workflows, step changes, report exports, team agenda copies, and comparison changes. You can clear it from the workspace.
- Press **Ctrl/⌘ + K** to focus the intent bar. Unknown requests ask the user to clarify with a supported task.
- Recent task history reorders suggested prompts, and report prompts choose a matching date range when they mention this month, last month, or the last seven days.

The dashboard uses illustrative sample data and client-side intent rules so the transformation works without an API key or account. Resolution choices update the sample transaction status in this browser and can be undone; they do not contact a payment provider. Report exports contain the same sample figures shown in the dashboard.
