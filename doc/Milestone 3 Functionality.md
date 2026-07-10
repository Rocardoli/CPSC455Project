## Milestone 3 Functionality

| Functionality | State | Type | How to Use / Notes |
| --- | --- | --- | --- |
| Booking requests | Functional | Non-trivial | Guests can request a stay from a listing detail page by selecting check-in/check-out dates and submitting a message. |
| Booking management | Functional | Non-trivial | Users can view bookings as a guest or host. Hosts can approve, reject, cancel, or complete bookings depending on booking status. |
| Completed stays | Functional | Standard | Completed bookings appear in the Past Stays page and are used to enable review creation. |
| Review creation | Functional | Non-trivial | Users can leave reviews only after a completed stay. The system supports guest-to-host and host-to-guest reviews. |
| Review editing | Functional | Non-trivial | Users can edit their own review rating and comment after submitting a review. |
| Listing reviews | Functional | Non-trivial | Listing detail pages display real database reviews for the current listing. Only guest-to-host reviews are shown on listing pages. |
| Review validation | Functional | Non-trivial | The backend checks booking status, reviewer/reviewee relationship, review type, duplicate reviews, and valid rating range. |
| Rating updates from reviews | Functional | Non-trivial | Creating or editing reviews updates related user ratings and listing ratings. |
| Referral-based rating updates | Functional | Non-trivial | Rating changes can propagate through the referral chain and update affected users’ final ratings. |
| Admin rating management | Functional | Stretch / Non-trivial | Admin rating page allows direct user rating updates and shows affected users in the referral chain. |
| Backend tests | Functional | Standard | Mocha/Chai tests cover booking, review, and rating helper logic. |
