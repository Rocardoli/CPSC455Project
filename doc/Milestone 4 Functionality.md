## Milestone 4 Functionality

| Functionality | State | Type | How to Use / Notes |
| --- | --- | --- | --- |
| Guest Preferences Filters | Functional        | Non-Trivial    | Now with ammenities filters. Can be set in the users profile settings. User can set their preferences as a guest to have a easy to acess filter preset in the browse view that only shows listings that match their own preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for these filters is now added, listings that don't meet the 'required' settings won't be shown, listings that don't meet the 'preferred' settings may be shown lower on the list of listings. The more 'preferred' filters met, the higher the listing willl appear.  More filters will be added.                                                                   |
| Host Preferences Filters | Functional        | Non-Trivial    | Can be set in the users profile settings. Can set preferences on one acount, switch user's, and look for the listing on that account. User can set their preferences as a host to have their listing only be shown to people who meet their preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for these filters is now added, listings that don't meet the 'required' settings won't be shown to people who don't meet them, listing with the 'preferred' weight will be shown to everyone, but will notify the host if the preference isn't met. If an unmet preference is set to 'required' after the guest has made a request, it will be noted as not meeting a 'required' preferrence in the booking request on the Bookings page, vice versa. More filters will be added.
| Search Filters | Functional        | Non-Trivial    | Now with ammenities and age range filters. Can be set on the browse page. Can apply filters to search for a listing. This includes an API backend functionality for filtering listings. Weighting here works the same as for the Guest Preferences. More filters will be added        |


## Existing Functionality

| Functionality | State | Type | How to Use / Notes |
| --- | --- | --- | --- |
| New user authentication | Functional | Non-trivial | Before account creation, the system verifies that the user entered a valid university email domain and a valid referral code that has not reached its 5-use limit. Invalid emails, duplicate emails, expired referral codes, and missing required fields are rejected. |
| Existing user login | Functional | Standard | Existing users can log in with their registered university email and password. The backend validates credentials against MongoDB, returns a JWT token, and restores the user’s database profile and ID. Most seeded accounts use the password `cm123456`. |
| New user signup | Functional | Standard | After passing email and referral authentication, a new user can submit their name, password, and optional profile information. The system creates the MongoDB user profile, hashes the password, generates a personal referral code, updates the referrer’s usage count, and logs the new user in automatically. |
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
| Guest Preferences Filters | Functional        | Non-Trivial    | Can be set in the users profile settings. User can set their preferences as a guest to have a easy to acess filter preset in the browse view that only shows listings that match their own preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for these filters is now added, listings that don't meet the 'required' settings won't be shown, listings that don't meet the 'preferred' settings may be shown lower on the list of listings. The more 'preferred' filters met, the higher the listing willl appear.  More filters will be added.                                                                   |
| Host Preferences Filters | Functional        | Non-Trivial    | Can be set in the users profile settings. Can set preferences on one acount, switch user's, and look for the listing on that account. User can set their preferences as a host to have their listing only be shown to people who meet their preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for these filters is now added, listings that don't meet the 'required' settings won't be shown to people who don't meet them, listing with the 'preferred' weight will be shown to everyone, but will notify the host if the preference isn't met. If an unmet preference is set to 'required' after the guest has made a request, it will be noted as not meeting a 'required' preferrence in the booking request on the Bookings page, vice versa. More filters will be added.
| Search Filters | Functional        | Non-Trivial    | Can be set on the browse page. Can apply filters to search for a listing. This includes an API backend functionality for filtering listings. Weighting here works the same as for the Guest Preferences. More filters will be added        |
| Backend tests | Functional | Standard | Mocha/Chai tests cover booking, review, and rating helper logic. |
| Create listing / Host a place | Functional | Non-trivial | A logged-in user can create a new lodging listing from the Host a place page by entering listing details such as title, description, location, availability, amenities, rules, guest capacity, and images. The created listing is saved and can be opened as a normal listing detail page. |
| Review reporting and moderation | Functional | Non-trivial | Users can report received reviews from the Past Stays page. Admin Mode opens a review report queue where reported reviews can be reviewed, dismissed, hidden from user-facing pages, or unhidden later. |










### Seeded Test Accounts and Referral Codes

Most seeded test accounts use the following password:

```text
cm123456
```

Recommended accounts for testing booking, reviews, ratings, and profile flows:

| User | Email | Password | Notes |
| --- | --- | --- | --- |
| Jeff Joe | `jeff@ubc.ca` | `cm123456` | Recommended seeded account for review/rating testing. |
| Amy Rose | `amy@sfu.ca` | `cm123456` | Recommended seeded account for guest/host review testing. |
| Peter Griffin | `peter@mcgill.ca` | `cm123456` | Recommended seeded account for booking and rating testing. |

Referral codes can be used during signup. Each referral code supports up to 5 uses.

| Owner | Referral Code | Notes |
| --- | --- | --- |
| Jeff Joe | `1234567890` | Recommended for signup referral testing. |
| Amy Rose | `0987654321` | Recommended for signup referral testing. |
| Peter Griffin | `5647382910` | Recommended for signup referral testing. |
| Arshvir Bhandal | `ARSH2024` | Existing seeded referral code. |
| Irwin Wang | `IRWIN024` | Existing seeded referral code. |
| Rex Li | `REX20024` | Existing seeded referral code. |

Note: `HAN2024` exists as Han Zhang's referral code, but it may already be at the maximum number of uses in the seeded data, so the codes above are safer for signup testing.
