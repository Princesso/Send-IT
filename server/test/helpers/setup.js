import { query } from '../../db';
import migrate from '../../db/schema';
import Helper from '../../helpers/helper';

export const fixtures = {
  admin: {
    firstname: 'Ada',
    lastname: 'Admin',
    email: 'admin@sendit.test',
    username: 'admin',
    password: 'admin-password-123',
    isAdmin: true,
  },
  user: {
    firstname: 'Udum',
    lastname: 'Ngozi',
    email: 'user@sendit.test',
    username: 'udungozi',
    password: 'user-password-123',
    isAdmin: false,
  },
  otherUser: {
    firstname: 'Obi',
    lastname: 'Okafor',
    email: 'other@sendit.test',
    username: 'obiokafor',
    password: 'other-password-123',
    isAdmin: false,
  },
};

const insertUser = async (user) => {
  const { rows } = await query(
    `INSERT INTO users (firstname, lastname, email, username, registered, isadmin, password)
     VALUES ($1, $2, $3, $4, NOW(), $5, $6) RETURNING id`,
    [user.firstname, user.lastname, user.email, user.username, user.isAdmin,
      await Helper.hashPassword(user.password)]
  );
  user.id = rows[0].id;
};

/**
 * Reset the database to a known state: create the schema if needed, empty
 * every table and insert the fixture users.
 */
export const resetDatabase = async () => {
  await migrate();
  await query('TRUNCATE parcels, users RESTART IDENTITY CASCADE');
  for (const user of Object.values(fixtures)) {
    // eslint-disable-next-line no-await-in-loop
    await insertUser(user);
  }
};

// Root-level hook: runs once before the whole suite.
before(async () => {
  await resetDatabase();
});
