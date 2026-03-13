# Appendix 3 — UI Business Rules

## Module
Study Planning Calendar

## Date
March 8, 2026

## Purpose
This document defines the UI-level business rules for the Study Planning Calendar feature.
The rules apply to four required UIs:
1. Calendar View
2. Add Task Form
3. Edit/Reschedule Task
4. Workload Validation Screen

---

## 1) Calendar View — Business Rules

| Rule ID | Business Rule | Condition / Trigger | System Response |
|---|---|---|---|
| CV-BR-01 | Calendar displays one full selected month in a 7-column grid (Sun–Sat). | User opens Calendar View or changes month. | Render all days for selected month with correct weekday alignment. |
| CV-BR-02 | User can navigate month-by-month only. | User clicks Previous or Next month control. | Move calendar exactly one month backward/forward. |
| CV-BR-03 | Today shortcut resets current view to current month and current day. | User clicks Today control. | Set viewed month to current month and selected date to today. |
| CV-BR-04 | Selecting a day updates side panel details. | User clicks a date cell. | Set that date as selected and load all tasks assigned to that date. |
| CV-BR-05 | Each date cell shows task count indicator when one or more tasks exist. | Daily task list length > 0. | Show numeric badge with total task count for that day. |
| CV-BR-06 | Date cells must visually distinguish current day and selected day. | Render cycle. | Apply dedicated styles for today and selected state. |
| CV-BR-07 | Side panel shows “No events for this day” when selected date has no tasks. | Selected date task list is empty. | Show empty state with Add Event entry action. |
| CV-BR-08 | Task labels in day cells are truncated to prevent grid overflow. | Task title exceeds available width. | Display shortened title with no layout break. |

---

## 2) Add Task Form — Business Rules

| Rule ID | Business Rule | Condition / Trigger | System Response |
|---|---|---|---|
| AT-BR-01 | Task Title is mandatory. | User submits form with blank title. | Block submission and display inline error: “Task title is required.” |
| AT-BR-02 | Due Date is mandatory and must be a valid calendar date. | Submit with missing/invalid date. | Block submission and show date validation error. |
| AT-BR-03 | Task Type is mandatory (e.g., deadline/lab/meeting/exam). | Submit without type selected. | Block submission and prompt user to select task type. |
| AT-BR-04 | If time field is provided, it must be valid in 12h/24h format supported by UI control. | Invalid time input detected. | Block submission and highlight time field. |
| AT-BR-05 | Duplicate task prevention: same title + same date + same time is not allowed for same user. | New task matches existing task key fields. | Reject save and display duplicate task warning. |
| AT-BR-06 | Default status for a newly created task is `Pending`. | Successful task creation. | Save task with initial status Pending. |
| AT-BR-07 | Category color is auto-assigned from selected task type if user does not override. | Submit without manual color selection. | Apply default color mapping per task type. |
| AT-BR-08 | On successful creation, task must immediately appear in selected date list and day badge count. | Save success. | Refresh in-memory/UI list and increment visual indicators. |

---

## 3) Edit/Reschedule Task — Business Rules

| Rule ID | Business Rule | Condition / Trigger | System Response |
|---|---|---|---|
| ER-BR-01 | Only existing tasks can be edited/rescheduled. | Task ID not found on open/edit action. | Show not-found error and cancel edit mode. |
| ER-BR-02 | Original values must prefill edit form. | User opens Edit action. | Load current task title/date/time/type/status into fields. |
| ER-BR-03 | Title/date/type validations from Add Task Form also apply on update. | User submits edit form. | Re-run required field and format validations before saving. |
| ER-BR-04 | Rescheduling to a past date is blocked for incomplete tasks. | New date < current date and status not Completed. | Reject update and show “Cannot move incomplete task to past date.” |
| ER-BR-05 | Completed tasks cannot be rescheduled unless status is reverted from Completed. | User tries to change date of completed task. | Block reschedule and request status change first. |
| ER-BR-06 | If date changes, task must move between day groups correctly. | Save update where old date != new date. | Remove task from old date list and insert into new date list. |
| ER-BR-07 | Audit metadata (`updatedAt`) must be refreshed after successful update. | Save success. | Persist update timestamp and refresh task card metadata. |
| ER-BR-08 | User can cancel edit without mutating task data. | User clicks Cancel / closes modal. | Exit edit mode and keep original task unchanged. |

---

## 4) Workload Validation Screen — Business Rules

| Rule ID | Business Rule | Condition / Trigger | System Response |
|---|---|---|---|
| WV-BR-01 | Workload score is computed per task using urgency and impact. | Screen load or task data changes. | Recalculate score for each task and sort descending. |
| WV-BR-02 | Higher urgency (fewer days left) increases priority score. | Days remaining decreases. | Increase computed score proportionally. |
| WV-BR-03 | Higher assessment weight increases priority score. | Task weight/impact value increases. | Increase computed score proportionally. |
| WV-BR-04 | Tasks are grouped into validation bands: Critical, High, Medium, Low. | Score computed. | Assign status band by configured threshold ranges. |
| WV-BR-05 | A “Most Urgent” marker appears on top-ranked task only. | Sorted list generated. | Tag the first ranked task as most urgent. |
| WV-BR-06 | Overload alert is raised when number of Critical tasks exceeds daily threshold. | Critical task count for same day > threshold. | Display overload warning with recommendation to reschedule. |
| WV-BR-07 | Workload visualizations (e.g., burndown/progress widgets) must use latest validated task set. | Any task add/edit/delete. | Trigger data refresh and re-render charts/widgets. |
| WV-BR-08 | Filtering workload view must not alter source task data. | User applies filters. | Show filtered presentation only; keep original data unchanged. |

---

## Cross-UI Validation Notes

| Rule ID | Cross-UI Rule | System Response |
|---|---|---|
| XUI-BR-01 | Date/time should use local timezone consistently across all calendar and workload screens. | Render and validate dates/times in single timezone context. |
| XUI-BR-02 | Any successful create/edit action must update all dependent UIs without requiring full page reload. | Sync Calendar View and Workload Validation widgets immediately. |
| XUI-BR-03 | Validation messages must be clear, field-specific, and non-technical. | Show inline actionable messages near affected control. |
| XUI-BR-04 | Unauthorized users cannot create/edit tasks. | Block action and redirect to login/session recovery flow. |

---

## Approval / Sign-off

- Prepared by: Study Planning Calendar Owner
- Module: Study Planning Calendar
- Revision: v1.0
- Last Updated: March 8, 2026
