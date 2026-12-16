import Users from '../repositories/users'
import Helper from '../helpers/helper'
import HttpError from '../errors/HttpError'
import { signUpSchema, loginSchema } from '../helpers/validator'

const UNIQUE_VIOLATION = '23505'

/** Registration and login. */
const AuthService = {
  async signup(body) {
    if (!body.email || !body.password || body.password.length < 1) {
      throw HttpError.badRequest('Some values are missing')
    }
    if (!Helper.isValidEmail(body.email)) {
      throw HttpError.badRequest('Please enter a valid email address')
    }
    const fieldError = signUpSchema(body)
    if (fieldError) throw HttpError.badRequest(fieldError)

    try {
      await Users.create({
        firstname: body.firstname,
        lastname: body.lastname,
        othernames: body.othernames,
        email: body.email,
        username: body.username,
        registered: new Date(),
        isAdmin: false,
        password: await Helper.hashPassword(body.password),
      })
    } catch (error) {
      if (error.code === UNIQUE_VIOLATION) {
        throw HttpError.conflict('A user with this email already exists')
      }
      throw error
    }
  },

  /** Returns a signed JWT for valid credentials. */
  async login(body) {
    if (loginSchema(body)) {
      throw HttpError.badRequest('Either email or password is missing or incorrect')
    }
    const user = await Users.findByEmail(body.email)
    if (!user) {
      throw HttpError.badRequest('An error occured while trying to log you in Check your details again')
    }
    if (!(await Helper.comparePassword(user.password, body.password))) {
      throw HttpError.badRequest('The credentials you provided are incorrect')
    }
    return Helper.generateToken({
      email: body.email,
      userId: user.id,
      isAdmin: user.isadmin,
      username: user.firstname,
    })
  },
}

export default AuthService
