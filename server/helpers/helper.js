import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import config from '../config'

const Helper = {
  hashPassword(password) {
    return bcrypt.hash(password, config.bcryptRounds)
  },
  comparePassword(hashPassword, password) {
    return bcrypt.compare(password, hashPassword);
  },
  isValidEmail(email) {
    return /\S+@\S+\.\S+/.test(email);
  },
  generateToken(payload) {
    const token = jwt.sign(
      payload,
      config.jwt.secret, { expiresIn: config.jwt.expiresIn, algorithm: config.jwt.algorithm }
    );
    return token;
  },
}

export default Helper;