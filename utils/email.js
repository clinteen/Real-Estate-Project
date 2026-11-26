const nodemailer = require("nodemailer");
const htmlToText = require("html-to-text");

const pug = require("pug");

module.exports = class Email {
  constructor(user, url) {
    this.to = user.email;
    ((this.from = "Fyne Clinton"), (this.url = url));
    this.firstName = user.name.split(" ")[0];
  }

  transporter() {
    if (process.env.NODE_ENV === "production") {
      return nodemailer.createTransport({
        host: process.env.MAILTRAP_HOST,
        port: process.env.MAILTRAP_PORT,
        auth: {
          user: process.env.MAILTRAP_USER,
          pass: process.env.MAILTRAP_PASSWORD,
        },
      });
    }

    return nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST,
      port: process.env.MAILTRAP_PORT,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASSWORD,
      },
    });
  }

  async sendEmail(template, subject) {
    const htmlFile = pug.renderFile(
      `${__dirname}/../views/email/${template}.pug`,
      {
        firstName: this.firstName,
        url: this.url,
        subject,
      },
    );

    const mailOptions = {
      from: this.from,
      to: this.to,
      subject,
      html: htmlFile,
      text: htmlToText.convert(htmlFile),
    };

    await this.transporter().sendMail(mailOptions);
  }

  async sendWelcome() {
    await this.sendEmail("welcome", "Welcome to Houses.com!");
  }

  async sendEmailVerification() {
    await this.sendEmail(
      "verifyEmail",
      "Please verify your email address(Valid for 24hrs)",
    );
  }

  async sendPasswordResetToken() {
    await this.sendEmail(
      "passwordReset",
      "Your Password reset token(Valid for 15 minutes",
    );
  }
};

// const { MailtrapClient } = require("mailtrap");

// const TOKEN = "<YOUR_API_TOKEN>";

// const client = new MailtrapClient({
//   token: TOKEN,
// });

// const sender = {
//   email: "hello@demomailtrap.co",
//   name: "Mailtrap Test",
// };
// const recipients = [
//   {
//     email: "clintonfyne1@gmail.com",
//   }
// ];

// client
//   .send({
//     from: sender,
//     to: recipients,
//     subject: "You are awesome!",
//     text: "Congrats for sending test email with Mailtrap!",
//     category: "Integration Test",
//   })
//   .then(console.log, console.error);
