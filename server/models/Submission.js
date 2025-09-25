// models/Submission.js
const mongoose = require('mongoose');

const FileMetaSchema = new mongoose.Schema({
  fieldname: String,
  originalname: String,
  filename: String,
  path: String,
  mimetype: String,
  size: Number
}, { _id: false });

const SubmissionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: false },
  data: { type: Object }, // store all form fields as an object
  files: [FileMetaSchema],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Submission', SubmissionSchema);
