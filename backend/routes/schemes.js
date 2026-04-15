const express = require('express');
const router = express.Router();
const { PrismaClient } = require('@prisma/client');
const auth = require('../middleware/auth');

const prisma = new PrismaClient();

// @route   GET api/schemes
// @desc    Get all schemes, with optional filtering
// @access  Public
router.get('/', async (req, res) => {
  const { life_event } = req.query;
  try {
    let whereClause = {};
    if (life_event) {
      whereClause.life_event = life_event;
    }

    const schemes = await prisma.scheme.findMany({
      where: whereClause
    });
    res.json(schemes);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/schemes/recommended
// @desc    Get recommended schemes for user with eligibility score
// @access  Private
router.get('/recommended', auth, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      include: {
        documents: true
      }
    });

    const userDocumentsStr = user.documents.map(d => d.document_type.toLowerCase());

    const schemes = await prisma.scheme.findMany();
    
    const recommended = schemes.map(scheme => {
      let score = 0;

      // Income matching (40%)
      if (scheme.income_limit === 0 || scheme.income_limit === null) {
        score += 40; // No income limit
      } else if (user.income && user.income <= scheme.income_limit) {
        score += 40;
      }

      // Category matching (30%)
      if (scheme.eligible_category === 'All' || scheme.eligible_category === null) {
        score += 30; // Open to all
      } else if (user.category && scheme.eligible_category && scheme.eligible_category.toLowerCase().includes(user.category.toLowerCase())) {
        score += 30;
      }

      // Document matching (30%)
      let docScore = 0;
      if (scheme.required_documents) {
        const requiredDocs = scheme.required_documents.split(',').map(d => d.trim().toLowerCase());
        const matchedDocs = requiredDocs.filter(d => userDocumentsStr.some(ud => ud.includes(d) || d.includes(ud)));
        if (requiredDocs.length > 0) {
          docScore = (matchedDocs.length / requiredDocs.length) * 30;
        } else {
          docScore = 30;
        }
      } else {
        docScore = 30; // No docs required
      }
      score += docScore;

      return {
        ...scheme,
        eligibility_score: Math.round(score)
      };
    });

    // Sort by eligibility score descending
    recommended.sort((a, b) => b.eligibility_score - a.eligibility_score);

    res.json(recommended);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/schemes
// @desc    Create a scheme (Admin)
// @access  Public (Should be admin guarded in production)
router.post('/', async (req, res) => {
  try {
    const scheme = await prisma.scheme.create({
      data: req.body
    });
    res.json(scheme);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/schemes/:id
// @desc    Update a scheme (Admin)
// @access  Public (Should be admin guarded in production)
router.put('/:id', async (req, res) => {
  try {
    const scheme = await prisma.scheme.update({
      where: { id: parseInt(req.params.id) },
      data: req.body
    });
    res.json(scheme);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/schemes/:id
// @desc    Delete a scheme (Admin)
// @access  Public (Should be admin guarded in production)
router.delete('/:id', async (req, res) => {
  try {
    await prisma.scheme.delete({
      where: { id: parseInt(req.params.id) }
    });
    res.json({ msg: 'Scheme deleted' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});


module.exports = router;
