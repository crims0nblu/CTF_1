export const sendVerificationEmail = async (email, code) => {
  if (process.env.NODE_ENV === 'development') {
    console.log(`--- DEV MODE ---`);
    console.log(`To: ${email}`);
    console.log(`Verification Code: ${code}`);
    console.log(`----------------`);
    return; // Skip actual sending
  }

  // PRODUCTION: Use Resend/SendGrid here
  // await resend.emails.send({ ... });
};