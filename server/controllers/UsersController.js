import Users from '../repositories/users'
import Parcels from '../repositories/parcels'
import dotenv from 'dotenv'
import Helper from '../helpers/helper'
import {
  signUpSchema,
  loginSchema
} from '../helpers/validator'

dotenv.config();

class User {
  static signup(req, res) {
    if (!req.body.email || !req.body.password || req.body.password.length<1) {
      return res.status(400).send({'message': 'Some values are missing'});
    }
    if (!Helper.isValidEmail(req.body.email)) {
      return res.status(400).send({ 'message': 'Please enter a valid email address' });
    }
    const hashedPassword = Helper.hashPassword(req.body.password);
    const newUser = {
      firstname: req.body.firstname,
      lastname: req.body.lastname,
      othernames: req.body.othernames,
      email: req.body.email,
      username: req.body.username,
      registered: new Date(),
      isAdmin: false,
      password: hashedPassword
    };
    const fieldError = signUpSchema(newUser)
    if (fieldError) {
      return res.status(400).send({'message': fieldError})
    }
    Users.create(newUser)
    .then(() => {
      res.status(200).json({"status":200,"message":"User saved successfully"})
    })
    .catch((error)=>{
      if (error.code === '23505') {
        return res.status(409).json({"status": 409, "message": "A user with this email already exists"})
      }
      console.error(error)
      res.status(500).json({"status": 500, "message": "An error occured while trying to save user"})
    })
  }

  static login (req, res) {
    if (loginSchema(req.body)) {
      return res.status(400).send({'message': 'Either email or password is missing or incorrect'});
    }
      const loginData = {
        email: req.body.email,
        password: req.body.password,
      }
      Users.findByEmail(loginData.email)
      .then((user) => {
        if(!user) {
          res.status(400).json({ "status": 400, "error": 'An error occured while trying to log you in Check your details again'})
        } else {
            if(!Helper.comparePassword(user.password, req.body.password)) {
              return res.status(400).json({ 'message': 'The credentials you provided are incorrect' });
            } else {
              loginData.userId=user.id
              loginData.isAdmin=user.isadmin
              loginData.username=user.firstname
              delete(loginData.password)
              const token = Helper.generateToken(loginData);
              return res.status(200).json({ "token": token, "message": "Login successful" });
            }
        }
      })
      .catch((error) => {
        console.log("The login error", error)
        res.status(500).json({ "status":500, "error": 'An error occured while trying to log you in Check your details again'})
      })
  }

  static getAll (req, res) {
    if(req.adminStatus){
      Users.findAll()
      .then((users) => {
        if (users.length ===0) {
          res.status(204).json({"status": 204, "message": "No Users Found"})
        } else {
            res.json({"status": 200, "data": users})
        }
      })
      .catch((error) => {
        res.status(500).json({"status": 500, "message":"An error occurd when trying to get users from database"})
      })
    } else {
      res.status(403).json({"Message": "Only Admins can access this route"})
    }
  }
  static getOne (req, res) {
    let id = req.params.id
    if(req.adminStatus) {
      Users.findById(id)
      .then((user) => {
        if (!user) {
          res.status(204).json({"status": 204, "message": "No Such User Found"})
        } else {
            res.json({"status": 200, "data": [user]})
        }
      })
      .catch((error) => {
        res.status(500).json({"status": 500, "message":"An error occurd when trying to get user from database"})
      })   
    } else {
      res.status(403).json({"status": 403, "message":"This is an admin functionality"})
    }
  }
  static getUserParcels (req, res) {
    const id = req.params.id
    if(req.adminStatus) {
      Parcels.findByOwner(id)
      .then((parcels) => {
        if (parcels.length ===0) {
          res.status(400).json({"status": 400, "message": "User has no parcel delivery orders"})
        } else {
            res.status(200).json({"status": 200, "data": parcels})
        }
      })
      .catch((error) => {
        res.status(500).json({"status": 500, "message":"An error occurd when trying to get user parcels from database"})
      })
    } else {
      res.status(403).json({"Message": "Only Admins can access this route"})
    }
  }
  static makeAdmin(req, res) {
    if (req.adminStatus) {
      const id = req.params.id;
      Users.makeAdmin(id)
      .then((user) => {
        if(!user) {
          return res.status(204).json({ "status": 204, "error": 'No such User'})
        } else {
          res.status(200).json({"status": 200, "Message": "The user has been made an Admin successfully "});
        }
      })
      .catch((error) => {
        res.status(500).json({ "status": 500, "error": "An error occured while trying to make user an Admmin, try again"})
      })
  } else {
    res.status(403).json({"Message": "Only Admins can access this route"})
    }
  }
}

export default User