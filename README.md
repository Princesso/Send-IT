[![CI](https://github.com/Princesso/Send-IT/actions/workflows/ci.yml/badge.svg?branch=develop)](https://github.com/Princesso/Send-IT/actions/workflows/ci.yml)
[![Coverage Status](https://coveralls.io/repos/github/Princesso/Send-IT/badge.svg?branch=develop)](https://coveralls.io/github/Princesso/Send-IT?branch=develop)
[![Maintainability](https://api.codeclimate.com/v1/badges/a99a88d28ad37a79dbf6/maintainability)](https://codeclimate.com/github/Princesso/Send-IT/maintainability)
[![Test Coverage](https://api.codeclimate.com/v1/badges/a99a88d28ad37a79dbf6/test_coverage)](https://codeclimate.com/github/Princesso/Send-IT/test_coverage)

# Send-IT
SendIT is a courier service that helps users deliver parcels to different destinations. SendIT provides courier quotes based on weight categories.

## Features
* There are two types of users: admin and regular user.
* Users can Register if they have no account or login otherwise.
* Users can create a new parcel delivery order by adding the required fields.
* Users can change the destination of their parcels.
* Users can cancel a parcel delivery order.
* Users can see a list of delivery orders they have made if they have made any.
* Admin can change the status of a delivery order.
* Admin can change the location of a parcel delivery order.

## Technologies Used
* Nodejs: an open-source server framework that allows you to run JavaScript on the server.
* Postgresql: open source object-relational database system

## Link to GitHub pages

https://princesso.github.io/Send-IT/UI/index.html

## Link to API endpoints 

https://sendit-it.herokuapp.com/


## API endpoints

* View all parcel delivery orders: /api/v1/parcels
* View one parcel delivery order: /api/v1/parcels/<id>
* Cancel a parcel delivery order: /api/v1/parcels/<id>/cancel
* View all users:                 /api/v1/users
* View a single user:             /api/v1/users/<id>
* View parcels belonging to user: /api/v1/users/<id>/parcels


## Getting started

### Prerequisites

* Node.js 22 or newer (the repo includes an `.nvmrc`, so `nvm use` picks the right version)
* PostgreSQL

### Setup

1. Clone the repository:

   ```bash
   git clone https://github.com/Princesso/Send-IT.git
   cd Send-IT
   ```

2. Install dependencies:

   ```bash
   npm ci
   ```

3. Create a `.env` file in the project root:

   ```bash
   DATABASE_URL=postgres://<user>:<password>@localhost:5432/sendit
   SECRET=<any-long-random-string>   # used to sign JWTs
   sendGridKey=<your-sendgrid-api-key>  # optional, only needed for email notifications
   ```

   The `users` and `parcels` tables are created automatically when the server starts.

4. Start the API server (defaults to port 4000, override with `PORT`):

   ```bash
   npm start
   ```

5. Open the pages in the `UI` directory to view the frontend.

### Other scripts

* `npm run build` compiles the server to `dist/`, and `npm run start:prod` runs the compiled build.
* `npm test` runs the Mocha test suite with coverage. It needs `DATABASE_URL` and `SECRET` to be set.
* `npm run dev` starts the webpack dev server for the React frontend in `src/`.

## Author

* **Princess Egbuna** - https://github.com/princesso

## Acknowledgments

* The inspiration behind this project is the Andela community
