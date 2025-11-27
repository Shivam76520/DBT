const mongoose = require('mongoose');

const StudentSchema = new mongoose.Schema({
  name: String,
  aadhaar: {type:String, unique:true},
  collegeId: {type:String, unique:true, sparse:true},
  password: String,
  schoolId: String
});

module.exports = mongoose.model('Student', StudentSchema);
