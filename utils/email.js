const nodemailer = require("nodemailer");
const axios = require("axios");
const htmlToText = require("html-to-text");
const pug = require("pug");

module.exports = class Email {
  constructor(user, url) {
    this.to = user.email;
    this.fromName = "Fyne Clinton";
    this.url = url;
    this.firstName = user.name.split(" ")[0];
  }

  // Development only: emails go to your Mailtrap inbox, never to real people
  devTransporter() {
    return nodemailer.createTransport({
      host: process.env.MAILTRAP_HOST,
      port: process.env.MAILTRAP_PORT,
      auth: {
        user: process.env.MAILTRAP_USER,
        pass: process.env.MAILTRAP_PASSWORD,
      },
    });
  }

  // Production: send through Brevo's HTTP API (works on Render's free tier)
  async sendWithBrevo(subject, html, text) {
    try {
      await axios.post(
        "https://api.brevo.com/v3/smtp/email",
        {
          sender: { name: this.fromName, email: process.env.EMAIL_FROM },
          to: [{ email: this.to, name: this.firstName }],
          subject,
          htmlContent: html,
          textContent: text,
        },
        {
          headers: {
            "api-key": process.env.BREVO_API_KEY,
            "content-type": "application/json",
          },
        },
      );
    } catch (err) {
      // Brevo explains what went wrong in err.response.data
      console.error("Brevo error:", err.response?.data || err.message);
      throw err;
    }
  }

  async sendEmail(template, subject) {
    const html = pug.renderFile(`${__dirname}/../views/email/${template}.pug`, {
      firstName: this.firstName,
      url: this.url,
      subject,
    });
    const text = htmlToText.convert(html);

    if (process.env.NODE_ENV === "production") {
      await this.sendWithBrevo(subject, html, text);
    } else {
      await this.devTransporter().sendMail({
        from: `${this.fromName} <${process.env.EMAIL_FROM}>`,
        to: this.to,
        subject,
        html,
        text,
      });
    }
  }

  async sendWelcome() {
    await this.sendEmail("welcome", "Welcome to Houses.com!");
  }

  async sendEmailVerification() {
    await this.sendEmail(
      "verifyEmail",
      "Please verify your email address (Valid for 24hrs)",
    );
  }

  async sendPasswordResetToken() {
    await this.sendEmail(
      "passwordReset",
      "Your password reset token (Valid for 15 minutes)",
    );
  }
};
