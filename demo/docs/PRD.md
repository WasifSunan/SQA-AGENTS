# TaskDesk - Product Requirements Document

Version 1.0. TaskDesk is a small web application where a signed-in user keeps a personal task list.

## 1. Users and roles
- **User**: signs in and manages only their own tasks.
- Test accounts: `qa_user` / `Password123` (user ID 1), `qa_lead` / `Leadpass456` (user ID 2).

## 2. Sign in
- 2.1 The Sign In screen has a Username field, a Password field and a "Sign In" button.
- 2.2 Both fields are required. An empty field shows "This field is required".
- 2.3 Wrong credentials show "Invalid username or password". The message must not reveal which field was wrong.
- 2.4 After 5 failed attempts for the same username the account is locked for 15 minutes and the message "Account locked. Try again in 15 minutes." is shown.
- 2.5 On success the user is taken to the My Tasks screen.
- 2.6 Session tokens must never appear in the URL.

## 3. Registration
- 3.1 A new user registers with a username and password.
- 3.2 Username: 4 to 20 characters, letters, digits and underscore only, unique.
- 3.3 Password: at least 8 characters with at least one letter and one digit.
- 3.4 Rules 3.2 and 3.3 are enforced by the server, not only by the page.

## 4. My Tasks
- 4.1 The screen lists the signed-in user's tasks with columns Title, Due Date, Status and Actions.
- 4.2 A user sees and changes only their own tasks. Requests for another user's tasks are refused with status 403.
- 4.3 All task requests require a valid session. Without one the server returns 401.
- 4.4 When there are no tasks the screen shows "No tasks yet".

## 5. Add task
- 5.1 Title is required, 1 to 50 characters. Longer titles are rejected with "Title must be 50 characters or fewer".
- 5.2 Due Date is required and must be today or later. A past date is rejected with "Due date cannot be in the past".
- 5.3 A user cannot have two open tasks with the same title. A duplicate is rejected with "Task already exists".
- 5.4 Rules 5.1 to 5.3 are enforced by the server.
- 5.5 Task titles are shown as plain text. HTML or script in a title must never run.
- 5.6 A new task has status "Open" and appears at the top of the list without a page reload.

## 6. Delete task
- 6.1 Each task has a Delete action.
- 6.2 Delete asks for confirmation: "Delete this task?" with Cancel and Delete buttons.
- 6.3 After confirming, the task is removed from the list.

## 7. Search
- 7.1 The search box filters the user's tasks by title.
- 7.2 The search term is shown as plain text in the results heading.

## 8. Design
- 8.1 The built screens must match the prototype in `prototype/` (fonts, sizes, colours, spacing, wording).
- 8.2 The application must be usable from 320px wide phones to desktop screens with no horizontal scrolling.
- 8.3 Buttons and links are at least 44px tall on touch devices.

## 9. Security
- 9.1 Session cookies are HttpOnly and SameSite.
- 9.2 Responses carry the standard security headers (Content-Security-Policy, X-Frame-Options, X-Content-Type-Options).
- 9.3 Error responses never include stack traces or file paths.
- 9.4 Configuration files are never served to the browser.
