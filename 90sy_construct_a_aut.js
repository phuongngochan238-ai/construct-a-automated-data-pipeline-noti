// Import required libraries
const express = require('express');
const app = express();
const cron = require('node-cron');
const { Pool } = require('pg');
const nodemailer = require('nodemailer');

// Database connection details
const dbConfig = {
  user: 'username',
  host: 'localhost',
  database: 'database',
  password: 'password',
  port: 5432,
};

// Email notification details
const emailConfig = {
  sender: 'sender@example.com',
  recipient: 'recipient@example.com',
  subject: 'Automated Data Pipeline Notification',
};

// Create a PostgreSQL pool
const pool = new Pool(dbConfig);

// Create a transporter for sending emails
const transporter = nodemailer.createTransport({
  host: 'smtp.example.com',
  port: 587,
  secure: false, // or 'STARTTLS'
  auth: {
    user: emailConfig.sender,
    pass: 'email_password',
  },
});

// Define a function to check data pipeline status
async function checkPipelineStatus() {
  const query = {
    text: 'SELECT * FROM data_pipeline_status WHERE status = \'failed\'',
  };
  try {
    const result = await pool.query(query);
    if (result.rowCount > 0) {
      // Send email notification if pipeline fails
      const mailOptions = {
        from: emailConfig.sender,
        to: emailConfig.recipient,
        subject: emailConfig.subject,
        text: `Data pipeline failed. Please check the logs for more information.`,
      };
      transporter.sendMail(mailOptions, (error, info) => {
        if (error) {
          console.log(error);
        } else {
          console.log(`Email sent: ${info.response}`);
        }
      });
    }
  } catch (error) {
    console.log(error);
  }
}

// Schedule the checkPipelineStatus function to run every 10 minutes
cron.schedule('*/10 * * * *', checkPipelineStatus);

// Start the express server
app.listen(3000, () => {
  console.log('Server started on port 3000');
});