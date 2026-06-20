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
