require('dotenv').config();
const express = require('express');
const nodemailer = require('nodemailer');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: parseInt(process.env.SMTP_PORT || '587'),
  secure: process.env.SMTP_SECURE === 'true',
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

app.post('/api/request', async (req, res) => {
  const { name, phone, problem_type, description, urgency } = req.body;

  if (!name || !problem_type || !description) {
    return res.status(400).json({ error: 'Please fill in all required fields.' });
  }

  const urgencyLabel = { urgent: '🔴 URGENT', normal: '🟡 Normal', 'not-urgent': '🟢 Not urgent' }[urgency] || urgency;

  const mailOptions = {
    from: `"Senior Tech Help Portal" <${process.env.SMTP_USER}>`,
    to: 'pat@msthelp.com',
    subject: `[Tech Help Request] ${problem_type} — ${name}`,
    text: [
      `New tech help request received`,
      ``,
      `Name:        ${name}`,
      `Phone:       ${phone || 'Not provided'}`,
      `Problem:     ${problem_type}`,
      `Urgency:     ${urgencyLabel}`,
      ``,
      `Description:`,
      description,
      ``,
      `Submitted:   ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })}`,
    ].join('\n'),
    html: `
      <div style="font-family:Arial,sans-serif;max-width:600px;margin:auto;border:1px solid #ddd;border-radius:8px;overflow:hidden">
        <div style="background:#2563eb;color:#fff;padding:20px 24px">
          <h2 style="margin:0">New Tech Help Request</h2>
        </div>
        <div style="padding:24px">
          <table style="width:100%;border-collapse:collapse;font-size:16px">
            <tr><td style="padding:8px 0;color:#555;width:120px"><strong>Name</strong></td><td style="padding:8px 0">${name}</td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>Phone</strong></td><td style="padding:8px 0">${phone || '<em>Not provided</em>'}</td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>Problem</strong></td><td style="padding:8px 0">${problem_type}</td></tr>
            <tr><td style="padding:8px 0;color:#555"><strong>Urgency</strong></td><td style="padding:8px 0">${urgencyLabel}</td></tr>
          </table>
          <hr style="margin:20px 0;border:none;border-top:1px solid #eee">
          <p style="color:#555;margin:0 0 8px"><strong>Description:</strong></p>
          <p style="background:#f9fafb;border-left:4px solid #2563eb;padding:12px 16px;border-radius:4px;font-size:16px;line-height:1.6;margin:0">${description.replace(/\n/g, '<br>')}</p>
          <p style="color:#aaa;font-size:13px;margin-top:20px">Submitted: ${new Date().toLocaleString('en-US', { timeZone: 'America/New_York' })}</p>
        </div>
      </div>
    `,
  };

  try {
    await transporter.sendMail(mailOptions);
    res.json({ success: true });
  } catch (err) {
    console.error('Email send error:', err);
    res.status(500).json({ error: 'Could not send your request. Please call us directly.' });
  }
});

app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'public', 'index.html')));

app.listen(PORT, () => {
  console.log(`Senior Tech Help Portal running at http://localhost:${PORT}`);
});
