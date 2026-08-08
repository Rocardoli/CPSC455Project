

# CouchMe



### Team Firehouse (#9)



### Team Members



- Arshvir Bhandal

- Han Zhang

- Zhaolin Li

- Irwin Wang



### Project Description



CouchMe is a platform that allows verified university students and other trusted travelers to find free short-term accommodation. Safety and trust are central to the application: new users must register with a valid university email and a referral code provided by an existing user.



Users can browse and filter lodging listings, create their own listings, submit and manage booking requests, track completed stays, and leave reviews after a stay. Guest and host ratings are connected through the referral system, encouraging users to refer people they trust. Hosts can share listing details such as descriptions, rules, amenities, availability, images, and approximate location information.



## Milestone 5

## Goals

### Student Hosting and Booking

The original goal was to create a web application where students could host lodgings for other students and where guests and hosts could find people who matched their preferences.

**Status: Met**

The final application allows users to create listings with information such as images, descriptions, availability, amenities, rules, and location information. Guests can browse listings and request stays, while hosts can review and manage incoming booking requests.

The preference system also allows guests to find listings that better match their needs and allows hosts to specify preferences for potential guests.

### Safety and Trust

The original application placed a strong focus on creating a safer environment for students arranging stays with one another through university based access, referrals, ratings, and preference matching.

**Status: Met**

The final application supports this goal through university email validation, limited use referral codes, separate guest and host ratings, referral based rating updates, guest and host preferences, completed stay reviews, and review reporting and moderation.

### Communication Between Guests and Hosts

The original application planned to provide an internal messaging system and potentially video calls.

**Status: Changed**

The internal messaging and video calling features were removed after the project scope changed. Instead, the final application allows available contact information such as email, phone number, and social media information to be shared through the booking workflow so guests and hosts can continue communication outside the application.

### Stay History

The original application planned to keep a history of stays for both guests and hosts.

**Status: Met**

Completed bookings are recorded and displayed through the Past Stays functionality. Stay history is also connected to the review system because reviews can only be created after a completed stay.

### Tipping

The original proposal considered allowing guests to tip hosts for their hospitality.

**Status: Dropped**

Tipping was an optional feature and was removed from the final project scope so development could remain focused on the core listing, preference, booking, review, and trust workflows.




## Key Features

### 1. Browse and Preference Matching

Users can browse available listings and apply search filters based on criteria such as age range, gender, university, language, rating, dates, stay length, and amenities.

Users can also save guest preferences for faster matching, while hosts can set preferences for potential guests. Required preferences affect which listings or guests are considered valid matches, while Preferred preferences help prioritize better matches.

![Browse and Preference Matching](doc/images/1.1.png)


### 2. Listing Creation and Listing Details

Users can create a place to host by providing listing information such as a title, description, location, availability, amenities, rules, guest capacity, and images.

During listing creation, hosts can select a location on the map and choose a privacy radius. This allows the application to provide useful location information without publicly displaying the host's exact location.

![Listing Creation and Location Privacy](doc/images/2.1.png)

After a listing is created, other users can open its listing page to view detailed information such as images, host information, description, house rules, amenities, reviews, available dates, and approximate location before deciding whether to request a stay.

![Listing Details](doc/images/2.3.png)


### 3. Booking Requests and Management

Guests can request a stay directly from a listing by selecting available check in and check out dates.

Users can view their bookings from either the guest or host perspective. Hosts can review incoming requests and approve, reject, cancel, or complete bookings depending on the current booking status.

The booking system also works with host preferences. When reviewing a request, hosts can see when a requesting guest does not meet one of their Required or Preferred preferences.

![Booking Requests and Management](doc/images/3.1.png)


### 4. Completed Stays, Reviews, and Ratings

Completed bookings appear in Past Stays and allow users to review people they actually stayed with.

Guests can review hosts, while hosts can review guests. Users can also edit their own reviews after submission. Reviews are connected to completed bookings so that users cannot create reviews for unrelated stays.

Creating or editing reviews updates the related ratings. CouchMe keeps guest and host ratings separate and also connects rating changes to the referral rating system.

![Completed Stays, Reviews, and Ratings](doc/images/4.1.png)




## Non-Trivial Elements

### Filter and Preference System

**Status: Finished**

Users can save guest preferences, set host preferences, and manually apply filters while browsing listings. Required and Preferred weighting is used to control matching and ordering.

### Rating System

**Status: Finished**

CouchMe maintains separate guest and host ratings. Ratings are also connected to the referral system, allowing ratings from referred users to affect the person who referred them.

### Listing and Browse Pages

**Status: Finished**

Users can browse lodging listings, view important information at a glance, open individual listing pages, create listings, and request stays.

### Map Browsing and Location Privacy

**Status: Finished**

Users can browse listing locations through the map. Hosts can select a listing location and control how accurately that location is displayed using the privacy radius.

### Review Reporting and Moderation

**Status: Finished**  
Users can report reviews from Past Stays. Admin users can review reported content, open the related listing, dismiss reports, delete inappropriate reviews from public listing pages, and reopen reports for another review.

## Final Release

### Milestone 5 Highlights

Milestone 5 primarily focused on debugging, integration fixes, validation, and final application polish rather than adding another major workflow.

#### Authentication and Navigation

Authentication related routing was improved so that logged out users cannot access protected application pages and logged in users cannot unnecessarily return to the Login or Signup flow.

Signup validation was also improved so required account information must be provided before registration can continue.

#### Booking Improvements

The booking workflow received additional validation and debugging to improve how booking dates and booking states are handled.

Issues involving booking data and user IDs were also corrected to improve consistency between the frontend and MongoDB data.

#### Listing Improvements

Listing creation validation and availability date inputs were improved.

Listings with missing or invalid images now use a consistent fallback image rather than displaying an image belonging to another listing.

#### UI and Final Polish

Several UI issues were corrected during the final milestone, including readability problems in dark mode and display issues on Bookings and Past Stays.

#### Final Testing and Bug Resolution

The application was tested across its main user flows, including authentication, listings, preferences, bookings, completed stays, reviews, and ratings.

Release bugs were reviewed and either resolved or marked as Won't Fix with a documented reason where appropriate.

#### Review Reporting and Moderation

Users can report reviews from the Past Stays review area. Admin users can view reported reviews, open the related listing, dismiss reports that do not require action, delete inappropriate reviews from public listing pages, and reopen reports for another review.


## XSS Security Assessment (Milestone 4)

- https://drive.google.com/file/d/1vzdetsTjlve5OwfYl_VD5guD5pdUaPg1/view?usp=drive_link


## Docker Instructions



### Requirements



- Docker Desktop

- The provided `.env` configuration file



### Environment File Setup



Before starting the application, place a copy of the provided `.env` file in all three of the following locations:



```text

.env

frontend/.env

server/.env

```



The root `.env` file must be located in the same folder as `compose.yml`.



The project structure should include:



```text

team09/

├── .env

├── compose.yml

├── frontend/

│   ├── .env

│   └── ...

└── server/

    ├── .env

    └── ...

```



### Setup



1. Open the repository folder.



2. Switch to the `FinalRelease` branch:



```bash

git checkout FinalRelease

```



3. Confirm that the `.env` file is present in the project root, `frontend`, and `server` folders.



4. From the project root, run:



```bash

docker compose up --build

```



5. After the containers start successfully, access the application through:



```text

Frontend: http://localhost:5173

Backend API: http://localhost:8080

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



## Milestone 5 Documentation



Detailed descriptions of the implemented Milestone 5 features, seeded test accounts, login credentials, and referral codes are available in:



```text

doc/Milestone 5 Functionality.md

```



The complete manual testing instructions and expected results are available in:



```text

doc/TestPlan.md

```
