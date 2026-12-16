import { query } from '../db';

/**
 * Data access for the parcels table. Every query is parameterised: user input
 * is only ever passed as a bound parameter, never concatenated into SQL.
 */
const ParcelsRepository = {
  async create(order) {
    const { rows } = await query(
      `INSERT INTO parcels (placedby, weight, weightmetric, senton, status, fromaddress,
                            toaddress, currentlocation, itemname, recipient)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [order.placedBy, order.weight, order.weightmetric, order.sentOn, order.status,
        order.fromAddress, order.toAddress, order.currentLocation, order.itemName,
        order.recipient]
    );
    return rows[0];
  },

  async findAll() {
    const { rows } = await query('SELECT * FROM parcels ORDER BY id');
    return rows;
  },

  async findByOwner(userId) {
    const { rows } = await query('SELECT * FROM parcels WHERE placedby = $1 ORDER BY id', [userId]);
    return rows;
  },

  async findById(id) {
    const { rows } = await query('SELECT * FROM parcels WHERE id = $1', [id]);
    return rows[0];
  },

  async findByIdForOwner(id, userId) {
    const { rows } = await query(
      'SELECT * FROM parcels WHERE id = $1 AND placedby = $2',
      [id, userId]
    );
    return rows[0];
  },

  /** Cancel only while the order is still pending. */
  async cancel(id, userId) {
    const { rows } = await query(
      `UPDATE parcels SET status = 'canceled'
       WHERE id = $1 AND placedby = $2 AND status = 'pending'
       RETURNING *`,
      [id, userId]
    );
    return rows[0];
  },

  /** Change the destination only while the order is still pending. */
  async changeDestination(id, userId, toAddress) {
    const { rows } = await query(
      `UPDATE parcels SET toaddress = $1
       WHERE id = $2 AND placedby = $3 AND status = 'pending'
       RETURNING *`,
      [toAddress, id, userId]
    );
    return rows[0];
  },

  async changeCurrentLocation(id, currentLocation) {
    const { rows } = await query(
      'UPDATE parcels SET currentlocation = $1 WHERE id = $2 RETURNING *',
      [currentLocation, id]
    );
    return rows[0];
  },

  async changeStatus(id, status) {
    const { rows } = await query(
      `UPDATE parcels SET status = $1
       WHERE id = $2 AND status = 'pending'
       RETURNING *`,
      [status, id]
    );
    return rows[0];
  },
};

export default ParcelsRepository;
