## End-to-End User Flow Test Plan

### Preconditions

* Start the application using Docker.
* Import the seeded MongoDB test data.
* All existing test accounts use the password `cm123456`.
* Prepare a valid referral code and an existing listing with available dates.
* Record the initial Host Rating, Guest Rating, and rating counts of the users involved.

### E2E Test 1: Existing Account Login and MongoDB ID Consistency

1. Open the login page.
2. Log in with an existing test account:

   ```text
   Email: han.zhang@utoronto.ca
   Password: cm123456
   ```

3. Open the browser Network tab and inspect the login request.
4. Open Browse, Profile, Bookings, and Listing Detail pages.
5. Inspect requests that contain the current user ID.

Expected result:

* The login request is sent to `POST /api/auth/login`.
* Firebase `accounts:signInWithPassword` is not used for existing test account login.
* The returned user ID is the MongoDB user `_id`.
* The frontend stores the same MongoDB ID as `id`, `_id`, and `uid`.
* Browse, Profile, Bookings, Listings, Reviews, and Ratings use the MongoDB ID.
* User-related pages load without crashing or returning user-not-found errors.

### E2E Test 2: Account Creation to Booking Approval

1. Open the signup page.
2. Create a new account using:
   * A unique university email.
   * A valid referral code.
   * A valid password.
3. Complete the signup process.
4. Confirm that the new user is logged in.
5. Open the Browse page.
6. Select an existing listing owned by another user.
7. Select an available check-in and check-out date.
8. Enter an optional message.
9. Click **Request to Book**.
10. Open the guest Bookings page.

Expected result:

* The new account is created in MongoDB.
* The authenticated user has a valid ID that matches the MongoDB user record.
* The selected listing loads correctly.
* A new booking is created with:
  * The correct guest ID.
  * The correct host ID.
  * The correct listing ID.
  * A `pending` status.
* The booking appears in the new user's Bookings page.

11. Log out of the new account.
12. Log in as the host who owns the selected listing using password `cm123456`.
13. Open the host Bookings page.
14. Locate the new pending request.
15. Approve the booking.
16. Log out of the host account.
17. Log back in as the newly created guest.
18. Open the Bookings page.

Expected result:

* The host can see the correct pending booking request.
* The host can approve a booking for their own listing.
* The booking status changes from `pending` to `approved`.
* The guest can see the updated approved status.
* The booking remains connected to the same guest, host, and listing.

### E2E Test 3: Completed Booking and Mutual Reviews

1. Use an approved booking from the previous test.
2. Mark the booking as completed using the available booking status flow.
3. If booking completion is not exposed in the frontend, use the booking status API or an existing completed seeded booking.
4. Record the host's Host Rating and Host Rating Count.
5. Record the guest's Guest Rating and Guest Rating Count.
6. Log in as the guest.
7. Open **Past Stays**.
8. Leave a rating and review for the host.
9. Open the listing page and host profile.
10. Log out and log in as the host.
11. Open **Past Stays**.
12. Leave a rating and review for the guest.
13. Open the guest's profile.

Expected result:

* Reviews can only be created after the booking is completed.
* The guest can review the host and listing.
* The host can review the guest.
* The reviews are connected to the correct booking, listing, reviewer, and reviewee.
* The `guest-to-host` review changes only the host-related rating.
* The `host-to-guest` review changes only the guest-related rating.
* The relevant rating count increases once when a new review is created.
* Guest reviews appear on the correct listing page.
* User reviews appear on the correct profile or Past Stays page.
* The referral rating cascade is recalculated where applicable.
* Guest and Host Ratings remain separated.

### E2E Test 4: Review Update and Rating Recalculation

1. Log in as a user who already submitted a review.
2. Open **Past Stays**.
3. Select **Edit Review**.
4. Change the rating and review text.
5. Save the updated review.
6. Refresh the related profile and listing pages.
7. Inspect the updated rating and rating count.

Expected result:

* The existing review is updated instead of creating a duplicate review.
* The updated text and star rating are displayed.
* The average rating is recalculated.
* The rating count does not increase when an existing review is edited.
* If the edited review is `guest-to-host`, the listing rating is also recalculated.
* The referral rating cascade is recalculated using the updated rating.

### E2E Test 5: Full Core Flow Summary

This test confirms that the main Milestone 3 flow works from authentication to rating updates.

1. Log in or sign up with a MongoDB-backed user account.
2. Browse listings.
3. Open a listing detail page.
4. Submit a booking request.
5. Log in as the host and approve the booking.
6. Complete the booking.
7. Log in as the guest and review the host.
8. Log in as the host and review the guest.
9. Confirm listing reviews, profile ratings, and referral ratings.

Expected result:

* Authentication, MongoDB user IDs, listings, bookings, reviews, and ratings work together.
* The app does not mix Firebase IDs, mock IDs, and MongoDB IDs in a way that breaks user-related features.
* The full booking-to-review-to-rating flow is functional for Milestone 3.

### E2E Test 6: Browse Page with User Guest Preferences

1. Login into this account.
  ```text
   Email: han.zhang@utoronto.ca
   Password: cm123456
   ```
2. Go to browse page observe Amy's (gender: female, hostRating: 4, languages: ["English", "French"]) listing.
3. Go to the user's Guest Preferences in the the settings.
4. Set Guest Preferences to have gender set to male.
5. Go back to the browse page and observe Amy's listing is missing.
6. Set the Guest Preferences back, change a different field and repeat.
7. Repeat with 'Prefered' weight set for each filter and observe listing that match Amy's listing appear higher.

### E2E Test 7: Browse Page with User Host Preferences

1. Login into this account.
  ```text
   Email: han.zhang@utoronto.ca
   Password: cm123456
   ```
2. Observe an account with listings and switch over to that account.
3. Set Host Preferences to have age 38-40
4. Observe that listing is missing from the browse page
5. Set the accounts Host Preferences back, change a different field and repeat.
6. Repeat with 'Prefered' weight set for each filter and observe the listing appears even if not met.

### E2E Test 8: Search Filter

1. Sign into an account.
2. Go to browse page
3. Click "Show Results" with no filters set
4. Observe results
5. Click "Show Results" with minumum rating set to 2.5
6. Observe results 
7. Click "Show Results" with gender set to male
8. Observe listings
9. Clear filters and show result
10. Observe listings
11. Set university to University of British Columbia.
12. Observe listings.
13. Add Simon Fraser University
14. Observe listings.
15. Clear filter and set search with language set to Spanish.
16. Observe listings
17. Set min stay days to 21, observe results
18. Set min stay days to 1, observe results
19. Clear and set check in to Nov 14 2026 and check out to Nov 16 2026
20. Observe listings.
21. Clear and set age range to 25-30
22. Observe listings.
23. Clear and set amenities to "Wifi" and "Heating"
24. Observe listings.
25. Repeat with weights set to Preferred and observe ordering.

### E2E Test 9: Booking Requests With Host Preferences

1. Sign into an account that has booking requests.
2. Set Host Preferences to have age 38-40
3. Observe requests that don't match preference are noted "... does not meet your required ... preference"
4. Repeat for each preference.
5. Repeat with "Preferred" weight, if not met expect "... does not meet your preferred ...".
6. If everything is met there should be no note releating to preferrences.

### E2E Test 10: Change Password with Normal

1. Sign into an account
2. Go to user settings
3. Change password with correct current password set and a 8 character new password
4. Logout
5. Should be able to sign in with new password


### E2E Test 11: Change Password with Short New Password

1. Sign into an account
2. Go to user settings
3. Change password with correct current password set and a 4 character new password
4. Should get an error 
5. Password should be unchanged

### E2E Test 12: Change Password with New Password Not Matching

1. Sign into an account
2. Go to user settings
3. Change password with correct current password set and 2 different values for new password and confirm password
4. Should get an error 
5. Password should be unchanged

### E2E Test 13: Change Password with Wrong Current Password

1. Sign into an account
2. Go to user settings
3. Change password with wrong current password set and a 8 character new password
4. Should get an error 
5. Password should be unchanged

### E2E Test 14: Change Phone Number Empty

1. Sign into an account without number set
2. Go to user settings
3. Change phone number to regular canadian number
4. Leave and comback to page
5. Number should be set

### E2E Test 15: Change Phone Number Set

1. Sign into an account with number set
2. Go to user settings
3. Change phone number to regular canadian number
4. Leave and comback to page
5. Number should be set

### E2E Test 16: Review Reporting and Admin Moderation

1. Log in as a regular user who can see a completed stay in **Past Stays**.
2. Open **Past Stays**.
3. Find a guest-to-host review that also appears on the related listing page.
4. Click **Report** on that review.
5. Select a report reason and submit the report.
6. Log out.
7. Log in as the admin account using `admin@couchme.local` and password `admin123`.
8. Open the admin review reports page.
9. Confirm the new report appears under **Pending**.
10. Click **View listing** and confirm the related listing opens.
11. Return to the reports page.
12. Click **Dismiss** on the report.
13. Confirm the report moves to **Dismissed** and the review remains visible on the listing page.
14. Reopen the report.
15. Confirm it returns to **Pending** and the review is still visible.
16. Click **Delete Review**.
17. Confirm the report moves to **Deleted**.
18. Log in as a regular user and open the related listing page.


## Automation Tests

1. cd into server directory
2. run `npm test` 
