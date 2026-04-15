import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";
import jwt from "jsonwebtoken";

export async function POST(request: Request) {
  try {
    const { email, type } = await request.json();

    if (!email) {
      return NextResponse.json({ error: "Email is required" }, { status: 400 });
    }

    const user = await prisma.user.findUnique({ where: { email } });

    let transporter;

    if (process.env.SMTP_EMAIL && process.env.SMTP_PASSWORD) {
      transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: process.env.SMTP_EMAIL,
          pass: process.env.SMTP_PASSWORD,
        },
      });
    } else {
      console.log("No SMTP credentials found in .env, using Ethereal test account...");
      const testAccount = await nodemailer.createTestAccount();
      transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: {
          user: testAccount.user,
          pass: testAccount.pass,
        },
      });
    }

    let subject = "VegaConnect Account Recovery";
    let text = "";
    let html = "";
    
    // Only generate token if user exists
    let resetUrl = "http://localhost:3000/login";
    if (user) {
      const resetToken = jwt.sign(
        { userId: user.id, purpose: 'reset_password' }, 
        process.env.JWT_SECRET || 'fallback_secret_for_development', 
        { expiresIn: '1h' }
      );
      resetUrl = `http://localhost:3000/reset?token=${resetToken}`;
    }

    if (type === "password") {
      subject = "VegaConnect - Password Reset Request";
      text = "You requested a password reset. Click here to reset: " + resetUrl;
      html = `
        <div style="font-family: sans-serif; padding: 20px; background-color: #f8fafc; border-radius: 10px;">
          <h2 style="color: #4f46e5;">VegaConnect</h2>
          <p>We received a request to reset your password.</p>
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 6px; margin-top: 10px;">Reset Password</a>
          <p style="margin-top: 20px; color: #64748b; font-size: 14px;">If you didn't request this, you can safely ignore this email.</p>
        </div>
      `;
    } else {
      subject = "VegaConnect - Username Recovery";
      text = `You requested your username. If this email is registered, your username is: ${user?.username || 'Not Found'}. Log in at: http://localhost:3000/login`;
       html = `
        <div style="font-family: sans-serif; padding: 20px; background-color: #f8fafc; border-radius: 10px;">
          <h2 style="color: #4f46e5;">VegaConnect</h2>
          <p>We received a request to recover your username associated with this email address.</p>
          ${user ? `<p>Your username is: <strong>${user.username}</strong></p>` : `<p>No account found with this email.</p>`}
          <a href="http://localhost:3000/login" style="display: inline-block; padding: 12px 24px; background-color: #4f46e5; color: white; text-decoration: none; border-radius: 6px; margin-top: 10px;">Return to Login</a>
        </div>
      `;
    }

    // Send the email
    const info = await transporter.sendMail({
      from: `"VegaConnect Security" <${process.env.SMTP_EMAIL || 'test@ethereal.email'}>`,
      to: email,
      subject: subject,
      text: text,
      html: html,
    });

    if (!process.env.SMTP_EMAIL) {
      console.log("Mock Email Sent! Preview URL: %s", nodemailer.getTestMessageUrl(info));
    }

    return NextResponse.json({ success: true, previewUrl: !process.env.SMTP_EMAIL ? nodemailer.getTestMessageUrl(info) : null });
  } catch (error: any) {
    console.error("Forgot API Error:", error);
    return NextResponse.json(
      { error: "Failed to send email. Ensure SMTP variables are configured in .env." },
      { status: 500 }
    );
  }
}
