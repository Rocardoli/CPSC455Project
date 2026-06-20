## Milestone 2 Functionality

| Feature                            | Type        | Status                      | How to Use                                                                                                                                                                                                                                     |
| ---------------------------------- | ----------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Referral-Based User Rating System  | Non-trivial | Fully functional            | Users have separate Guest and Host ratings. Each user stores a direct base rating and a final displayed rating. The final rating includes a weighted contribution from directly referred users.                                                |
| Referral Rating Cascade            | Non-trivial | Fully functional            | When a user's direct Guest or Host rating changes, the backend recalculates that user's final rating and then recalculates ratings for users higher in the referral chain. Guest and Host rating calculations remain separate.                 |
| Admin Rating Management            | Non-trivial | Core update flow functional | Open `http://localhost:5173/admin/ratings`. Select a user, choose Guest or Host Rating, enter a new direct rating, and submit. The page displays all users affected by the referral rating update, including before and after values.          |
| Rating and Review API              | Standard    | Functional                  | The backend supports loading user ratings, listing ratings, user reviews, and listing reviews. It also validates review ratings, booking participation, review type, completed booking status, and duplicate reviews before creating a review. |
| Profile and Listing Rating Display | Standard    | Partially functional        | Profile and listing pages display ratings and reviews fetched from the backend API. Other profile and listing content may still use seeded mock data during this milestone.                                                                    |

### Rating System Demonstration

1. Open the Admin Rating Management page at `http://localhost:5173/admin/ratings`.
2. Select **Irwin Wang** and choose **Host Rating**.
3. Update Irwin's direct Host Rating from `4.6` to `1.0`.
4. The page shows Irwin's final Host Rating decrease and Han Zhang's final Host Rating also decrease because Irwin was referred by Han.
5. Open or refresh Han's profile page to confirm that the updated rating is loaded from the backend.

### Testing

Automated and manual test instructions for the rating system are available in:

`doc/RatingSystemTestPlan.md`

