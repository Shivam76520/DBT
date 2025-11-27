// Dummy data seeder for DBT Portal demo
const mongoose = require('mongoose');
const Student = require('../models/Student');
const Parent = require('../models/Parent');
const Volunteer = require('../models/Volunteer');
const Teacher = require('../models/Teacher');
const Admin = require('../models/Admin');
const Campaign = require('../models/Campaign');
const DBTStatus = require('../models/DBTStatus');
const VerificationLog = require('../models/VerificationLog');

const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/dbt_portal_demo';

async function seed(){
  await mongoose.connect(MONGO_URI);
  await mongoose.connection.db.dropDatabase();

  const students = await Student.create([
    {name:'Shivam Upadhyay', collegeId:'2408410100057', password:'97929048', aadhaar:'836050061335'},
     {name:'Aakarshika Tiwari', collegeId:'2408410100076', password:'97929047', aadhaar:'836050061336'},
      {name:'Vaishnavi', collegeId:'2408410100068', password:'97929046', aadhaar:'836050061337'},
       {name:'Raunak', collegeId:'2408410100044', password:'97929045', aadhaar:'836050061338'},
        {name:'Akash kumar pandey', collegeId:'2408410100023', password:'97929044', aadhaar:'836050061339'},
         {name:'Ambika', collegeId:'2408410100022', password:'97929043', aadhaar:'836050061330'}]);
         

  const parents = await Parent.create([
    {name:'Ramesh Sharma', aadhaar:'999988887777', mobile:'9000000011', children:[students[0]._id]},
    {name:'Suresh Gupta', aadhaar:'888877776666', mobile:'9000000012', children:[students[1]._id]}
  ]);

  const volunteers = await Volunteer.create([
    {name:'Volunteer One', aadhaar:'555566667777', mobile:'9000000100', verified:true, credits:40},
    {name:'Volunteer Two', aadhaar:'444455556666', mobile:'9000000101', verified:false, credits:0}
  ]);

  const teachers = await Teacher.create([{name:'Mrs. Rao', mobile:'9000000200', teacherId:'T1', classes:['6A','6B'], schoolId:'SCH1'}]);
  const admins = await Admin.create([{name:'Principal A', mobile:'9000000300', schoolId:'SCH1'}]);

  const campaigns = await Campaign.create([
    {title:'Free Health Camp - Current', description:'Health checkups', startDate:new Date(), endDate:new Date(Date.now()+7*24*3600*1000), status:'current'},
    {title:'Scholarship Drive - Upcoming', description:'Scholarships', startDate:new Date(Date.now()+10*24*3600*1000), endDate:new Date(Date.now()+20*24*3600*1000), status:'upcoming'}
  ]);

  await DBTStatus.create([
    {aadhaar:'111122223333', linkedWithBank:true, dbtEnabled:true, lastUpdated:new Date(), amount:5000},
    {aadhaar:'222233334444', linkedWithBank:true, dbtEnabled:false, lastUpdated:new Date(), amount:0}
  ]);

  await VerificationLog.create([{aadhaar:'111122223333', checkedBy:volunteers[0]._id, role:'volunteer', date:new Date(), result:'DBT Enabled'}]);

  console.log('Seeded demo data');
  process.exit(0);
}

seed().catch(e=>{console.error(e);process.exit(1)});
