# Test Log – Client Deliverable Review Tracker

## 1. Project Information

- Project: Client Deliverable Review Tracker
- Client: LaunchEd Global
- Technologies: HTML, CSS, JavaScript, Node.js, Express.js, SQLite
- Repository: https://github.com/Pragati3677/client-deliverable-review-tracker

## 2. Test Cases

| Test ID | Test Scenario | Expected Result | Actual Result | Status |
|---|---|---|---|---|
| TC01 | Submit project with valid details | Project saved with Pending status | Submission created successfully | PASS |
| TC02 | Submit invalid GitHub URL | Server rejects the URL | Invalid GitHub URL rejected with validation message | PASS |
| TC03 | Submit project with missing feedback | Validation error displayed | Empty feedback rejected with validation message | PASS |
| TC04 | Request changes with feedback | Status updated to Changes Requested | Status updated and feedback displayed | PASS |
| TC05 | Approve a project | Status updated to Approved | Project successfully approved | PASS |
| TC06 | Restart the server | Previously saved records remain available | Submissions and feedback remained after restart | PASS |
| TC07 | Developer-specific submissions | Developer sees only their own projects | Different project lists observed for two developer accounts | PASS |
| TC08 | Developer attempts reviewer operation | Access denied | Backend returned HTTP 403 Forbidden | PASS |

## 3. Bug Found and Fix

**Bug:** The Developer and Reviewer interfaces were initially displayed together on the same page, creating confusion between the two user roles.

**Fix:** Created separate Developer and Reviewer dashboard pages and implemented role-based redirection after login.

## 4. Database Persistence

The application uses SQLite to store project submissions. Database persistence was verified by restarting the server and checking that previously saved submissions, statuses, and feedback remained available.

## 5. Test Summary

- Total test cases: 8
- Passed: 8
- Failed: 0

All eight listed test cases passed during local testing.