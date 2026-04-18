import nodemailer from "nodemailer";
import { email, password } from "../../../config/config.service";
import Mail from "nodemailer/lib/mailer";
export const sendEmail = async ( mailOptions: Mail.Options ) => {
  const transporter = nodemailer.createTransport({
   
    service: "gmail",   
    auth: {
      user: email,
      pass: password,
    },
  });
  const info = await transporter.sendMail({
    from: `"shosho : " <${email}>`,
    ...mailOptions
  });

  console.log("Message sent:", info.messageId);

  return info.accepted.length > 0 ? "Email sent successfully" : "Failed to send email";

}

export const generateOtp = async () => {
  return Math.floor(Math.random() * 900000 + 100000)
}