const express = require('express');
const router = express.Router();
const multer = require('multer');
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');
const path = require('path');
const fs = require('fs');

const prisma = new PrismaClient();

// Multer Config
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const dir = path.join(__dirname, '../storage');
    // create if not exist
    if (!fs.existsSync(dir)){
        fs.mkdirSync(dir, { recursive: true });
    }
    cb(null, dir);
  },
  filename: function (req, file, cb) {
    cb(null, `${req.user.id}-${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage: storage });

// @route   POST api/wallet/upload
// @desc    Upload document to wallet
// @access  Private
router.post('/upload', auth, upload.single('document'), async (req, res) => {
  try {
    const documentType = req.body.document_type || 'Other';
    
    if (!req.file) {
      return res.status(400).json({ msg: 'Please provide a file' });
    }

    const file_url = `/storage/${req.file.filename}`;

    const newDoc = await prisma.document.create({
      data: {
        user_id: req.user.id,
        file_url: file_url,
        document_type: documentType
      }
    });

    res.json(newDoc);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/wallet
// @desc    Get user's uploaded documents
// @access  Private
router.get('/', auth, async (req, res) => {
  try {
    const documents = await prisma.document.findMany({
      where: { user_id: req.user.id }
    });
    res.json(documents);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/wallet/:id
// @desc    Delete document from wallet
// @access  Private
router.delete('/:id', auth, async (req, res) => {
  try {
    const document = await prisma.document.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!document) {
      return res.status(404).json({ msg: 'Document not found' });
    }

    // Make sure user owns the document
    if (document.user_id !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    // Delete file
    const filePath = path.join(__dirname, '..', document.file_url);
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }

    await prisma.document.delete({
      where: { id: parseInt(req.params.id) }
    });

    res.json({ msg: 'Document removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/wallet/:id
// @desc    Rename/update document type
// @access  Private
router.put('/:id', auth, async (req, res) => {
  try {
    let document = await prisma.document.findUnique({
      where: { id: parseInt(req.params.id) }
    });

    if (!document) {
      return res.status(404).json({ msg: 'Document not found' });
    }

    if (document.user_id !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    document = await prisma.document.update({
      where: { id: parseInt(req.params.id) },
      data: { document_type: req.body.document_type || document.document_type }
    });

    res.json(document);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;
