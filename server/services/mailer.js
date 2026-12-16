import sgMail from '@sendgrid/mail'
import config from '../config'

/**
 * Send a notification email. Never throws: a mail failure is logged and the
 * request that triggered it still succeeds. Does nothing when email is not
 * configured (no API key or no sender address).
 */
const sendEmail = async ({ to, subject, text }) => {
  if (!config.sendGridKey || !config.mailFrom) {
    console.info('Email not sent: SENDGRID_API_KEY / MAIL_FROM are not configured')
    return false
  }
  try {
    sgMail.setApiKey(config.sendGridKey)
    await sgMail.send({ to, from: config.mailFrom, subject, text })
    return true
  } catch (error) {
    console.error('Failed to send email:', error.message)
    return false
  }
}

export const notifyParcelStatus = (owner, parcel) => sendEmail({
  to: owner.email,
  subject: `Your Send-IT parcel #${parcel.id} is ${parcel.status}`,
  text: `Hello ${owner.firstname},\n\nThe status of your parcel delivery order #${parcel.id} has been updated to "${parcel.status}".\n\nSend-IT`,
})

export default sendEmail
