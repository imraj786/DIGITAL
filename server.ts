import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import nodemailer from "nodemailer";
import dotenv from "dotenv";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // API Route for sending automated emails
  app.post("/api/send-link", async (req, res) => {
    const { email, name } = req.body;

    if (!email || !name) {
      return res.status(400).json({ error: "Email and Name are required" });
    }

    // Check if credentials exist
    const emailUser = (process.env.EMAIL_USER || "skimraiali786@gmail.com").trim();
    // Using the password provided by the user as a fallback
    const emailPass = (process.env.EMAIL_APP_PASSWORD || "xomtydkejkjxiobt").trim();
    const driveLink = (process.env.GOOGLE_DRIVE_LINK || "https://drive.google.com/drive/folders/1duwxh379MNnPhUjk7WTkOpT4nO5H2y0W").trim();

    console.log(`Attempting to send email to ${email} using ${emailUser}`);

    if (!emailPass) {
      console.error("CRITICAL: EMAIL_APP_PASSWORD is not set in environment variables.");
      return res.status(500).json({ error: "Server email configuration missing (EMAIL_APP_PASSWORD)" });
    }

    try {
      const transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: emailUser,
          pass: emailPass,
        },
      });

      const mailOptions = {
        from: `"USA Strategy Support" <${emailUser}>`,
        to: email,
        subject: "🚀 Your Access: USA Content Strategy & Canva Pro",
        html: `
          <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; padding: 40px; border: 1px solid #e2e8f0; border-radius: 20px; background-color: #ffffff;">
            <div style="text-align: center; margin-bottom: 30px;">
              <h1 style="color: #2563eb; margin: 0; font-size: 28px;">USA Strategy</h1>
              <p style="color: #64748b; margin-top: 5px;">Financial Freedom Roadmap</p>
            </div>
            
            <h2 style="color: #1e293b; font-size: 22px;">Hello ${name},</h2>
            <p style="color: #475569; line-height: 1.6; font-size: 16px;">
              Thank you for your purchase! We have received your payment details and screenshot. 
              As promised, here is your instant access to the <b>USA Content Strategy</b> and <b>Lifetime Canva Pro</b>.
            </p>
            
            <div style="margin: 40px 0; text-align: center;">
              <a href="${driveLink}" style="background-color: #2563eb; color: #ffffff; padding: 18px 35px; text-decoration: none; font-weight: bold; border-radius: 12px; display: inline-block; font-size: 18px; box-shadow: 0 10px 15px -3px rgba(37, 99, 235, 0.2);">
                📥 Access Your Files Now
              </a>
              <p style="margin-top: 20px; font-size: 12px; color: #94a3b8;">
                If the button doesn't work, copy and paste this link into your browser:<br>
                <a href="${driveLink}" style="color: #2563eb;">${driveLink}</a>
              </p>
            </div>

            <div style="background-color: #fff7ed; padding: 20px; border-radius: 12px; border-left: 4px solid #f97316; margin-bottom: 30px;">
              <h3 style="margin: 0 0 10px 0; color: #9a3412; font-size: 16px;">⚠️ IMPORTANT:</h3>
              <ul style="margin: 0; padding-left: 20px; color: #7c2d12; font-size: 14px; line-height: 1.5;">
                <li><b>Access:</b> Please make sure you are logged into your Google account to view the files.</li>
                <li><b>No Resale:</b> Reselling this product or sharing access is <b>STRICTLY PROHIBITED</b>. Legal action will be taken against unauthorized resale.</li>
              </ul>
            </div>
            
            <div style="background-color: #f8fafc; padding: 20px; border-radius: 12px; border-left: 4px solid #2563eb; margin-bottom: 30px;">
              <p style="margin: 0; color: #475569; font-size: 14px;">
                <b>Note:</b> Our team will verify your payment screenshot within 24 hours. Please ensure the transaction ID matches your submission.
              </p>
            </div>
            
            <p style="color: #64748b; font-size: 14px; line-height: 1.6;">
              If you have any trouble accessing the link, simply reply to this email and our support team will help you immediately.
            </p>
            
            <hr style="border: 0; border-top: 1px solid #e2e8f0; margin: 30px 0;">
            <p style="font-size: 12px; color: #94a3b8; text-align: center;">
              © 2026 USA Strategy. All rights reserved.<br>
              Empowering your digital journey.
            </p>
          </div>
        `,
      };

      await transporter.sendMail(mailOptions);
      res.json({ success: true, message: "Email sent successfully" });
    } catch (error) {
      console.error("Email error:", error);
      res.status(500).json({ error: "Failed to send email" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
