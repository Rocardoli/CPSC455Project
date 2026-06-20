## Rating System and Referral Cascade

### Automated Tests

Run the backend tests inside the API container:

```text
docker compose exec api npm test
```

The automated tests verify rating validation, ObjectId conversion, average rating calculations, review role mappings, booking reviewer validation, and referral rating calculations.

### Manual Test 1: Admin Rating Update and Referral Cascade

1. Open `http://localhost:5173/admin/ratings`.
2. Select **Irwin Wang**.
3. Select **Host Rating**.
4. Record Irwin and Han’s displayed Host Ratings.
5. Change Irwin’s direct Host Rating from `4.6` to `1.0`.
6. Click **Update Rating**.

Expected result:

* Irwin’s base Host Rating is updated to `1.0`.
* Irwin’s final Host Rating decreases.
* Han Zhang’s final Host Rating also decreases because Irwin was referred by Han.
* Han’s base Host Rating does not change.
* Neither user’s Host Rating Count changes.
* The page displays both users in the affected referral chain.

### Manual Test 2: Role Separation

1. Select Irwin Wang.
2. Change the Guest Rating only.
3. Click **Update Rating**.

Expected result:

* Guest Ratings may change for Irwin and users above Irwin in the referral chain.
* Host Ratings remain unchanged.
* Guest and Host Rating Counts remain unchanged.

### Manual Test 3: Invalid Admin Rating

1. Select a user.
2. Enter a rating below `1`, above `5`, or leave the role invalid.
3. Submit the update.

Expected result:

* The backend returns an error.
* No base rating or final rating is changed.

### Manual Test 4: Frontend and Backend Consistency

1. Use the Admin Ratings page to update Irwin’s Host Rating.
2. Open `/profile/user-3` and refresh the page.
3. Open `/profile/user-1` and refresh the page.
4. Inspect the `GET /api/users/:id/ratings` requests in the browser Network tab.

Expected result:

* The Profile pages display the same rating values returned by the backend API.
* Han’s displayed Host Rating reflects the referral cascade update.

## Filter Test Plan

### Manual Test 1: Browse Page with User Host Preferences

1. Have user account set to Peter Griffin (Male, 29 years old, speaks just French, guest rating of 3.1).
2. Go to browse page observe Amy's listing.
3. Switch to Amy's profile at the bottom of the user settings.
4. Set Host Preferences to have age 18-25
5. Switch back to Peter
6. Observe Amy's listing is missing from the browse page
7. Set Amy's Host Preferences back, change a different field and repeat.

### Manual Test 2: Browse Page with User User Preferences

1. Have user account set to Peter Griffin.
2. Go to browse page observe Amy's (Female, 22 years old, speaks English and French, has a host rating of 3, has a listing for 20 days) listing.
3. Set Guest Preferences to have age 38-40
4. Observe Amy's listing is missing from the browse page
5. Set Peter's Guest Preferences back, change a different field and repeat.

### Manual Test 3: Search Filter

1. Have user account set to Peter Griffin.
2. Go to browse page
3. Click "Show Results" with no filters set
4. Observe 2 results
5. Click "Show Results" with minumum rating set to 2.5
6. Observe 2 results (Amy and Jeff)
7. Click "Show Results" with gender set to male
8. Observe just Jeffs listing
9. Clear filters and show result
10. Observe 2 listings
11. Set university to University of British Columbia.
12. Observe Jeff's listing.
13. Add Simon Fraser University
14. Observe Jeff and Amy's listing.
15. Clear filter and set search with language set to Spanish.
16. Observe no results.
17. With English and Frech there are 2 results
18. Set max stay days to 21, observe 0 results
19. Set max stay days to 20, observe 1 result (Amy)
20. Clear and set check in to Nov 14 2026 and check out to Nov 16 2026
21. Observe Jeff's listing.

## Lodging Page and Booking Request Test Plan

### Manual Test 1: Database-Backed Lodging Detail Page

1. Start the app with Docker.
2. Open `http://localhost:5173/listing/db6a56e0e0d1b63c0e451f0a`.

Expected result:

* The page loads without crashing.
* The title is **Mountain View Studio in Vancouver**.
* The page displays host information, description, rules, amenities, availability, reviews/ratings, and map location.
* The data is loaded from the backend/MongoDB listing endpoint, not only from frontend mock data.

### Manual Test 2: Booking Request Submission

1. Open `http://localhost:5173/listing/db6a56e0e0d1b63c0e451f0a`.
2. Enter a check-in date.
3. Enter a check-out date.
4. Type a message to the host.
5. Click **Request to Book**.

Expected result:

* The request button becomes usable after dates are entered.
* The frontend sends a booking request to the backend.
* A success message appears after the request is submitted.
* The backend stores the request with pending status.

### Manual Test 3: Mock Listing Fallback

1. Open `http://localhost:5173/listing/listing-1`.

Expected result:

* The original mock listing page still loads.
* The page does not show a 404 only because the listing is not a MongoDB ObjectId.
