import { query } from '../db';

// Columns that are safe to return to API clients (never the password hash).
const PUBLIC_COLUMNS = 'id, firstname, lastname, othernames, email, username, registered, isadmin';

/**
 * Data access for the users table. Every query is parameterised: user input
 * is only ever passed as a bound parameter, never concatenated into SQL.
 */
const UsersRepository = {
  async create(user) {
    const { rows } = await query(
      `INSERT INTO users (firstname, lastname, othernames, email, username, registered, isadmin, password)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING ${PUBLIC_COLUMNS}`,
      [user.firstname, user.lastname, user.othernames, user.email, user.username,
        user.registered, user.isAdmin, user.password]
    );
    return rows[0];
  },

  /** Includes the password hash: only for verifying credentials at login. */
  async findByEmail(email) {
    const { rows } = await query('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0];
  },

  /** The owner of a parcel, for notifications. */
  async findByParcelId(parcelId) {
    const { rows } = await query(
      `SELECT u.id, u.firstname, u.email FROM users u JOIN parcels p ON p.placedby = u.id WHERE p.id = $1`,
      [parcelId]
    );
    return rows[0];
  },

  async findById(id) {
    const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE id = $1`, [id]);
    return rows[0];
  },

  async findAll() {
    const { rows } = await query(`SELECT ${PUBLIC_COLUMNS} FROM users ORDER BY id`);
    return rows;
  },

  async makeAdmin(id) {
    const { rows } = await query(
      `UPDATE users SET isadmin = TRUE WHERE id = $1 RETURNING ${PUBLIC_COLUMNS}`,
      [id]
    );
    return rows[0];
  },
};

export default UsersRepository;
