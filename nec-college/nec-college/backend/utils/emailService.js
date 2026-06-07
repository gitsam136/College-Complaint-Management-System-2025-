const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Send OTP email
const sendOTPEmail = async (email, otp) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: 'NEC College - Email Verification OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Email Verification</h2>
        <p>Thank you for registering with NEC College Complaint Management System.</p>
        <p>Your OTP for email verification is:</p>
        <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="color: #007bff; font-size: 32px; margin: 0;">${otp}</h1>
        </div>
        <p>This OTP will expire in 10 minutes.</p>
        <p>If you didn't request this, please ignore this email.</p>
        <hr>
        <p style="color: #666; font-size: 12px;">NEC College Complaint Management System</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

// Send complaint status update email
const sendComplaintUpdateEmail = async (email, complaint, status) => {
  const statusMessages = {
    'in-progress': 'Your complaint is now being processed',
    'resolved': 'Your complaint has been resolved',
    'escalated': 'Your complaint has been escalated to higher authority'
  };

  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `Complaint Update - ${complaint.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">Complaint Status Update</h2>
        <p>Dear Student,</p>
        <p><strong>Complaint:</strong> ${complaint.title}</p>
        <p><strong>Status:</strong> ${statusMessages[status] || status}</p>
        <p><strong>Category:</strong> ${complaint.category}</p>
        <p>You can track your complaint status on the dashboard.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">View Dashboard</a>
        <hr>
        <p style="color: #666; font-size: 12px;">NEC College Complaint Management System</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

// Send assignment notification
const sendAssignmentEmail = async (email, complaint, assignedBy) => {
  const mailOptions = {
    from: process.env.EMAIL_USER,
    to: email,
    subject: `New Complaint Assigned - ${complaint.title}`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #333;">New Complaint Assigned</h2>
        <p>Dear Staff Member,</p>
        <p>A new complaint has been assigned to you:</p>
        <p><strong>Complaint:</strong> ${complaint.title}</p>
        <p><strong>Category:</strong> ${complaint.category}</p>
        <p><strong>Priority:</strong> ${complaint.priority}</p>
        <p><strong>Location:</strong> ${complaint.location}</p>
        <p><strong>Assigned by:</strong> ${assignedBy.name}</p>
        <p>Please log in to your dashboard to view and resolve the complaint.</p>
        <a href="${process.env.FRONTEND_URL}/dashboard" style="background-color: #007bff; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px; display: inline-block; margin: 20px 0;">View Dashboard</a>
        <hr>
        <p style="color: #666; font-size: 12px;">NEC College Complaint Management System</p>
      </div>
    `
  };

  await transporter.sendMail(mailOptions);
};

module.exports = {
  sendOTPEmail,
  sendComplaintUpdateEmail,
  sendAssignmentEmail
};
