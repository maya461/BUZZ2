const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "Gmail",
  auth: {
    user: "your_email@gmail.com",
    pass: "your_app_password",
  },
});

module.exports = async function sendOTP(email, otp) {
  const mailOptions = {
    from: "BuzzBoard <your_email@gmail.com>",
    to: email,
    subject: "Your BuzzBoard OTP",
    text: `Your OTP is: ${otp}`,
  };

  await transporter.sendMail(mailOptions);
};
