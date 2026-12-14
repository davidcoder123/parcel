const sendEmail = async ({ to, customerName, subject, htmlContent }) => {
  try {
    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",

      headers: {
        accept: "application/json",
        "api-key": process.env.BREVO_API_KEY,
        "content-type": "application/json",
      },

      body: JSON.stringify({
        sender: {
          name: process.env.BREVO_SENDER_NAME,
          email: process.env.BREVO_SENDER_EMAIL,
        },

        to: [
          {
            email: to,
            name: customerName,
          },
        ],

        subject,
        htmlContent,
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Failed to send email");
    }

    console.log("Shipora email sent:", data.messageId);

    return {
      success: true,
      messageId: data.messageId,
    };
  } catch (error) {
    console.error("Brevo email error:", error.message);

    return {
      success: false,
      error: error.message,
    };
  }
};

export default sendEmail;
