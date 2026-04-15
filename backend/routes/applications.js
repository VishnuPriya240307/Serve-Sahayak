const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const prisma = new PrismaClient();

// Helper for sending WhatsApp messages via Twilio Sandbox.
// Will dynamically trigger actual SMS if .env is populated, otherwise gracefully simulates in terminal.
const twilio = require('twilio');
const sendWhatsAppNotification = async (phone, message) => {
  if (!phone) return;
  const SID = process.env.TWILIO_ACCOUNT_SID;
  const TOKEN = process.env.TWILIO_AUTH_TOKEN;
  const TWILIO_NUMBER = process.env.TWILIO_WHATSAPP_NUMBER || 'whatsapp:+14155238886'; // default sandbox
  
  if (SID && TOKEN) {
      try {
          const client = twilio(SID, TOKEN);
          await client.messages.create({
              body: message,
              from: TWILIO_NUMBER,
              to: `whatsapp:+91${phone}` // assuming India
          });
          console.log(`[Twilio Success] Sent WhatsApp text to ${phone}!`);
      } catch (err) {
          console.error(`[Twilio API Error] Failed to send WhatsApp to ${phone}:`, err.message);
      }
  } else {
      // Simulator Sandbox Terminal Hook
      console.log(`\n================================`);
      console.log(`[WHATSAPP SIMULATOR ENGINE Hook]`);
      console.log(`To: +91${phone}`);
      console.log(`Body: "${message}"`);
      console.log(`================================\n`);
  }
};

// @route   POST api/applications
// @desc    Apply for a scheme
// @access  Private
router.post('/', auth, async (req, res) => {
  const { scheme_id } = req.body;

  try {
    // Check if ready to apply
    let existingApplication = await prisma.application.findFirst({
      where: {
        user_id: req.user.id,
        scheme_id: parseInt(scheme_id)
      }
    });

    if (existingApplication) {
      return res.status(400).json({ msg: 'Already applied for this scheme' });
    }

    const application = await prisma.application.create({
      data: {
        user_id: req.user.id,
        scheme_id: parseInt(scheme_id),
        status: 'Submitted'
      },
      include: { scheme: true, user: true }
    });

    // --- WHATSAPP TRIGGER (SIMULATOR) ---
    sendWhatsAppNotification(
      application.user.phone, 
      `Serve Sahayak: Your application for "${application.scheme.name}" has been Submitted successfully.`
    );

    res.json(application);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/applications
// @desc    Get user's applications
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const applications = await prisma.application.findMany({
      where: { user_id: req.user.id },
      include: {
        scheme: true
      },
      orderBy: { submitted_at: 'desc' }
    });

    res.json(applications);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/applications/:id/status
// @desc    Update application status (Admin)
// @access  Public (Should be admin properly in production)
router.put('/:id/status', async (req, res) => {
  const { status } = req.body;
  try {
    const updated = await prisma.application.update({
      where: { id: parseInt(req.params.id) },
      data: { status },
      include: { scheme: true, user: true }
    });

    // --- WHATSAPP TRIGGER (SIMULATOR) ---
    sendWhatsAppNotification(
      updated.user.phone, 
      `Serve Sahayak: The status of your application for "${updated.scheme.name}" has been updated to: *${status}*.`
    );

    res.json(updated);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/applications/:id
// @desc    Delete an application
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const app = await prisma.application.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!app) {
      return res.status(404).json({ msg: 'Application not found' });
    }

    // Ensure user owns application
    if (app.user_id !== req.user.id) {
        return res.status(401).json({ msg: 'Not authorized to delete this application' });
    }

    await prisma.application.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.json({ msg: 'Application deleted successfully' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
