import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import sgMail from '@sendgrid/mail'
import config from '../config'

const Helper = {
  hashPassword(password) {
    return bcrypt.hashSync(password, bcrypt.genSaltSync(8))
  },
  comparePassword(hashPassword, password) {
    return bcrypt.compareSync(password, hashPassword);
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
  sendEmail() {
     sgMail.setApiKey(config.sendGridKey);
     const mail = {
       to: "sannimicheal.se@gmail.com",
       from: 'Send-IT <egbunaoluebube@gmail.com',
       subject: `Dear customer`,
       html: "Your PDO has been updated",
     };
     sgMail.send(mail);
  }
}

export default Helper;