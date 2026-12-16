// Field checks shared by the services. Each schema returns undefined when the
// input is valid, or "<field> is invalid" for the first field that is not.
// Length limits match the column sizes in db/schema.js.

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const strPresent = (str) => !!str && !!str.toString().trim()

const text = (value, { min = 1, max = 255, optional = false } = {}) => {
  if (value === undefined || value === null || value === '') return optional
  return typeof value === 'string' && value.trim().length >= min && value.length <= max
}

const isEmail = (value) => typeof value === 'string' && value.length <= 128 && EMAIL.test(value)

// bcrypt only uses the first 72 bytes of a password.
const isPassword = (value) => typeof value === 'string' && value.length >= 8 && value.length <= 72

const isWeight = (value) => {
  if (value === null || value === '' || typeof value === 'boolean') return false
  const weight = Number(value)
  return Number.isFinite(weight) && weight > 0 && weight <= 1000
}

const validate = (schema) => {
  // find any field that returns a false
  const errorField = Object.keys(schema).find((field) => !schema[field])
  if (errorField) return `${errorField} is invalid`
}

const signUpSchema = (params) => validate({
  firstname: text(params.firstname, { max: 30 }),
  lastname: text(params.lastname, { max: 30 }),
  othernames: text(params.othernames, { max: 30, optional: true }),
  email: isEmail(params.email),
  username: text(params.username, { max: 128 }),
  password: isPassword(params.password),
})

const loginSchema = (params) => validate({
  email: isEmail(params.email),
  password: typeof params.password === 'string' && strPresent(params.password),
})

const createParcelsSchema = (params) => validate({
  placedBy: strPresent(params.placedBy),
  weight: isWeight(params.weight),
  fromAddress: text(params.fromAddress),
  toAddress: text(params.toAddress),
  currentLocation: text(params.currentLocation),
  itemName: text(params.itemName, { max: 30, optional: true }),
  recipient: text(params.recipient, { max: 40, optional: true }),
})

const destinationSchema = (params) => validate({
  toAddress: text(params.toAddress, { min: 3 }),
})

const currentLocationSchema = (params) => validate({
  currentLocation: text(params.currentLocation, { min: 3 }),
})

const changeStatusSchema = (params) => validate({
  status: params.status === 'delivered',
})

export {
  signUpSchema, loginSchema, createParcelsSchema, destinationSchema, currentLocationSchema,
  changeStatusSchema
}
