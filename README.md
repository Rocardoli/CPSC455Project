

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
