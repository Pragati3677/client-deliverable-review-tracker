# Test Log – Client Deliverable Review Tracker

## 1. Create Submission API
- **Method:** POST
- **Endpoint:** `/api/submissions`
- **Test:** Submitted valid project details.
- **Expected Result:** Submission created with Pending status.
- **Actual Result:** Submission created successfully.
- **Status:** PASS

## 2. Get All Submissions API
- **Method:** GET
- **Endpoint:** `/api/submissions`
- **Test:** Retrieved all stored submissions.
- **Expected Result:** All submissions displayed with their status and feedback.
- **Actual Result:** Submission retrieved successfully.
- **Status:** PASS

## 3. Review Submission API
- **Method:** PATCH
- **Endpoint:** `/api/submissions/:id/review`

### Test A: Missing Feedback
- **Test:** Requested changes with empty feedback.
- **Expected Result:** Request rejected with HTTP 400.
- **Actual Result:** Feedback-required validation message returned.
- **Status:** PASS

### Test B: Changes Requested
- **Test:** Updated submission with feedback.
- **Expected Result:** Status and feedback saved.
- **Actual Result:** Changes Requested status and feedback saved successfully.
- **Status:** PASS

### Test C: Approved
- **Test:** Approved submission with empty feedback.
- **Expected Result:** Status changed to Approved.
- **Actual Result:** Submission approved successfully.
- **Status:** PASS

## 4. Invalid GitHub URL Validation
- **Test:** Submitted `https://www.google.com` as the repository URL.
- **Expected Result:** Invalid URL rejected with HTTP 400.
- **Actual Result:** Valid GitHub repository URL error returned.
- **Status:** PASS

## 5. SQLite Persistence Test
- **Test:** Restarted the backend server and retrieved submissions again.
- **Expected Result:** Previously saved submission remains available.
- **Actual Result:** Submission remained stored with Approved status and feedback preserved.
- **Status:** PASS

## 6. Bug Found and Fixed
- **Bug:** The `updated_at` field was initially NULL for an existing database record.
- **Cause:** The database table had been created before the `updated_at` column was added.
- **Fix:** Updated existing records using:
  `UPDATE submissions SET updated_at = created_at WHERE updated_at IS NULL;`
- **Result:** Existing records now have a populated updated_at value, and the review API updates it when a submission is reviewed.