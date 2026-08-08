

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
