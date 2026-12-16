import { query } from './index';

const statements = [
  `CREATE TABLE IF NOT EXISTS
    users(
      id SERIAL PRIMARY KEY,
      firstname VARCHAR(30) NOT NULL,
      lastname VARCHAR(30) NOT NULL,
      othernames VARCHAR(30),
      email VARCHAR(128) UNIQUE,
      username VARCHAR(128) NOT NULL,
      registered TIMESTAMP,
      isAdmin BOOLEAN,
      password VARCHAR NOT NULL
    )`,
  `CREATE TABLE IF NOT EXISTS
    parcels(
      id SERIAL PRIMARY KEY,
      placedBy INTEGER REFERENCES users(id),
      weight FLOAT NOT NULL,
      weightmetric VARCHAR NOT NULL,
      sentOn TIMESTAMP,
      deliveredOn DATE,
      status VARCHAR NOT NULL,
      fromAddress VARCHAR NOT NULL,
      toAddress VARCHAR NOT NULL,
      currentLocation VARCHAR,
      itemname VARCHAR(30),
      recipient VARCHAR(40)
    )`,
];

/**
 * Create the tables if they do not exist yet. Safe to run on every start.
 */
const migrate = async () => {
  // Run sequentially: parcels references users.
  for (const statement of statements) {
    // eslint-disable-next-line no-await-in-loop
    await query(statement);
  }
};

export default migrate;
