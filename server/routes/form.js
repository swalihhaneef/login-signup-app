// routes/form.js
const express = require('express');
const multer = require('multer');
const path = require('path');
const uuid = require('uuid').v4;
const Submission = require('../models/Submission');
const auth = require('../middleware/auth');

const router = express.Router();

// configure multer storage
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, path.join(__dirname, '..', 'uploads'));
  },
  filename: function (req, file, cb) {
    const ext = path.extname(file.originalname);
    cb(null, `${Date.now()}-${uuid()}${ext}`);
  }
});
const upload = multer({ storage });

// define expected fields (from your original UI)
// allow multiple files for clinicImages or multiple same field names: use .fields()
const cpUpload = upload.fields([
  { name: 'panFile', maxCount: 1 },
  { name: 'logoFile', maxCount: 1 },
  { name: 'complianceDoc1', maxCount: 1 },
  { name: 'complianceDoc2', maxCount: 1 },
  { name: 'medicalProof', maxCount: 1 },
  { name: 'clinicImages', maxCount: 5 } // allow multiple clinic images
]);

router.post('/submit', cpUpload, async (req, res) => {
  try {
    // req.body will have text fields
    // req.files will have the uploaded files by fieldname
    const filesMeta = [];
    if (req.files) {
      for (const field of Object.keys(req.files)) {
        for (const f of req.files[field]) {
          filesMeta.push({
            fieldname: f.fieldname,
            originalname: f.originalname,
            filename: f.filename,
            path: f.path,
            mimetype: f.mimetype,
            size: f.size
          });
        }
      }
    }

    const sub = await Submission.create({
      userId: req.user ? req.user._id : null,
      data: req.body,
      files: filesMeta
    });

    return res.status(201).json({ message: 'Submission saved', submissionId: sub._id });
  } catch (err) {
    console.error('submit error', err);
    return res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
