import dotenv from "dotenv";
import sendEmail from "./services/emailService.js";

dotenv.config();

const testBrevo = async () => {
  const result = await sendEmail({
    to: "YOUR_PERSONAL_EMAIL@gmail.com",

    customerName: "Shipora Test Customer",

    subject: "Shipora Email Integration Test",

    htmlContent: `
      <h2>Welcome to Shipora!</h2>

      <p>This is a test email from Shipora.</p>

      <p>Your email integration is working successfully.</p>

      <strong>Shipora Team</strong>
    `,
  });

  console.log(result);
};

testBrevo();