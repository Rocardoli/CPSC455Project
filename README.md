# CouchMe

### Team Firehouse (#9)

### Team Members:
- Arshvir Bhandal
- Han Zhang
- Zhaolin Li
- Irwin Wang

### Project Description
Our project ‘CouchMe’ will be a tool that allows verified and trustworthy travelers to find a place to stay for free. Safety is a big focus of the app. Users must register with a valid university email in addition to being referred by an existing user, whom we will seed. Users will be able to find a place that meets their preferences and/or host a place for guests to stay within their given preferences. The stay will be free, and guests may be able to tip the host for their hospitality. Hosts will be able to share information about their rooms through images, video, and text. Stay history will be tracked for both guests and hosts. Guests and hosts will be able to connect via messages, and potentially video calls to arrange stays. Hosts will only be able to host one guest. 

## Milestone 2

## Docker Instructions

### Requirements

* Docker Desktop
* The provided `.env` file

### Setup

1. Clone the repository and switch to the `Milestone2` branch.

2. Place the provided `.env` file in the project root folder, beside `compose.yml`.

3. From the project root, run:

```bash
docker compose up --build
```

4. After both containers start successfully, open:

```text
Frontend: http://localhost:5173
Backend API: http://localhost:8080
Admin Rating Management: http://localhost:5173/admin/ratings
```

### Stop the Application

Press `Ctrl + C` in the terminal, then run:

```bash
docker compose down
```

### Rebuild After Code Changes

```bash
docker compose down
docker compose up --build
```


## Milestone 2 Functionality

| Feature                            | Type        | Status                      | How to Use                                                                                                                                                                                                                                     |
| ---------------------------------- | ----------- | --------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Referral-Based User Rating System  | Non-trivial | Fully functional            | Users have separate Guest and Host ratings. Each user stores a direct base rating and a final displayed rating. The final rating includes a weighted contribution from directly referred users.                                                |
| Referral Rating Cascade            | Non-trivial | Fully functional            | When a user's direct Guest or Host rating changes, the backend recalculates that user's final rating and then recalculates ratings for users higher in the referral chain. Guest and Host rating calculations remain separate.                 |
| Admin Rating Management            | Non-trivial | Core update flow functional | Open `http://localhost:5173/admin/ratings`. Select a user, choose Guest or Host Rating, enter a new direct rating, and submit. The page displays all users affected by the referral rating update, including before and after values.          |
| Rating and Review API              | Standard    | Functional                  | The backend supports loading user ratings, listing ratings, user reviews, and listing reviews. It also validates review ratings, booking participation, review type, completed booking status, and duplicate reviews before creating a review. |
| Profile and Listing Rating Display | Standard    | Partially functional        | Profile and listing pages display ratings and reviews fetched from the backend API. Other profile and listing content may still use seeded mock data during this milestone.                                                                    |
| Guest Preferences Filters | Non-Trivial    | Functional        | Can be set in the users profile settings. User can set their preferences as a guest to have the default browse view only show listings that match their own preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for filters and more filters still needs to be added.                                                                   |
| Host Preferences Filters | Non-Trivial    | Functional        | Can be set in the users profile settings. Can set preferences on one acount, switch user's in the developer options on the same page, and look for the listing on that account. User can set their preferences as a host to have their listing only be shown to people who meet their preferences. This includes an API for setting the preferences and backend functionality to apply the preferences. Weighting for filters and more filters still needs to be added.  
| Search Filters | Non-Trivial    | Functional        | Can be set on the browse page. Can apply filters to search for a listing, will override user preferences. This includes an API backend functionality for filtering listings. Weighting for filters and more filters still needs to be added.                                                                  |
| Map View | Non-Trivial    | Placeholder        | Just a placeholder example for now.     |
| Database-Backed Lodging Detail Page | Standard | Functional | Open a database-backed listing such as `http://localhost:5173/listing/db6a56e0e0d1b63c0e451f0a`. The page loads listing, host, availability, amenities, rules, location, and review/rating data through backend APIs where available. |
| Booking Request Submission | Standard | Functional | On a lodging detail page, choose check-in/check-out dates, enter a message, and click **Request to Book**. The frontend sends the request to the backend and stores it as a pending booking request. |

### Rating System Demonstration

1. Open the Admin Rating Management page at `http://localhost:5173/admin/ratings`.
2. Select **Irwin Wang** and choose **Host Rating**.
3. Update Irwin's direct Host Rating from `4.6` to `1.0`.
4. The page shows Irwin's final Host Rating decrease and Han Zhang's final Host Rating also decrease because Irwin was referred by Han.
5. Open or refresh Han's profile page to confirm that the updated rating is loaded from the backend.

### Testing

Automated and manual test instructions for the rating system are available in:

`doc/RatingSystemTestPlan.md`

