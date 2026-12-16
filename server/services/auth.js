import Users from '../repositories/users'
import Helper from '../helpers/helper'
import HttpError from '../errors/HttpError'
import { signUpSchema, loginSchema } from '../helpers/validator'

const UNIQUE_VIOLATION = '23505'
const INVALID_CREDENTIALS = 'Invalid email or password'
// Compared against when the email is unknown, so both failures take the same time.
const DUMMY_HASH = '$2a$12$C6UzMDM.H6dfI/f/IKcEeO5H4u5R1mRrCjHdK3d4Xb8uJb5r0bF8e'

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
    const passwordMatches = await Helper.comparePassword(user ? user.password : DUMMY_HASH, body.password)
    // Same status and message whether the email or the password is wrong, so
    // the endpoint cannot be used to find out which emails are registered.
    if (!user || !passwordMatches) throw HttpError.unauthorized(INVALID_CREDENTIALS)
    return Helper.generateToken({
      email: body.email,
      userId: user.id,
      isAdmin: user.isadmin,
      username: user.firstname,
    })
  },
}

export default AuthService
