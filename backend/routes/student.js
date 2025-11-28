const express = require('express');
const router = express.Router();

// Mock student data - UPDATED
const students = [
    {
        collegeId: '2408410100057',
        name: 'Shivam Upadhyay',
        phone: '9792904832',
        email: 'shivamupadhyayupadhyay30@gmail.com',
        aadhaar: '836050061335',
        course: 'B.Tech Computer Science',
        semester: '6th',
        dbtStatus: 'active',
        lastTransaction: '2024-01-15',
        amount: 15000
    },
    {
        collegeId: '2408410100058', 
        name: 'Demo Student',
        phone: '9876543210',
        email: 'demo@student.com',
        aadhaar: '123456789012',
        course: 'B.Tech Mechanical',
        semester: '4th',
        dbtStatus: 'inactive',
        lastTransaction: null,
        amount: 0
    }
];

// Get student dashboard data
router.get('/dashboard', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }
    
    try {
        // Get student ID from token
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
        const studentId = decoded.userId;
        
        const student = students.find(s => s.collegeId === studentId);
        
        if (!student) {
            return res.status(404).json({
                success: false,
                error: 'Student not found'
            });
        }
        
        res.json({
            success: true,
            data: {
                student: {
                    collegeId: student.collegeId,
                    name: student.name,
                    course: student.course,
                    semester: student.semester,
                    aadhaar: student.aadhaar
                },
                dbtStatus: {
                    status: student.dbtStatus,
                    lastTransaction: student.lastTransaction,
                    amount: student.amount,
                    nextExpected: '2024-02-15'
                },
                quickStats: {
                    learningModules: 5,
                    quizzesCompleted: 3,
                    rewardsEarned: 2,
                    issuesRaised: 1
                }
            }
        });
        
    } catch (error) {
        console.error('Dashboard error:', error);
        res.status(401).json({
            success: false,
            error: 'Invalid token'
        });
    }
});

// Get DBT status via College ID
router.get('/dbt-status', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }
    
    try {
        // Get student ID from token
        const jwt = require('jsonwebtoken');
        const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret_key');
        const studentId = decoded.userId;
        
        console.log(`🎯 DBT Status Check for student: ${studentId}`);
        
        // Find student
        const student = students.find(s => s.collegeId === studentId);
        
        if (!student) {
            console.log('❌ Student not found in database');
            return res.status(404).json({
                success: false,
                error: 'Student not found in database'
            });
        }
        
        console.log('✅ Student found:', student.name);
        
        // SPECIAL RULE: Only collegeId '2408410100057' gets active status
        let dbtStatus, amount, lastTransaction, nextExpected;
        
        if (student.collegeId === '2408410100057') {
            // Active status for specific student
            dbtStatus = 'active';
            amount = 15000;
            lastTransaction = '2024-01-15';
            nextExpected = '2024-02-15';
            console.log('🎉 Setting DBT status: ACTIVE for Shivam');
        } else {
            // Inactive status for all other students
            dbtStatus = 'inactive';
            amount = 0;
            lastTransaction = null;
            nextExpected = null;
            console.log('❌ Setting DBT status: INACTIVE for other student');
        }
        
        const dbtData = {
            status: dbtStatus,
            amount: amount,
            lastTransaction: lastTransaction,
            nextExpected: nextExpected,
            bankName: 'State Bank of India',
            accountNumber: 'XXXXXX4832',
            studentName: student.name,
            collegeId: student.collegeId,
            aadhaar: student.aadhaar,
            timestamp: new Date().toISOString(),
            color: dbtStatus === 'active' ? 'green' : 'red',
            ifsc: 'SBIN0001234',
            message: student.collegeId === '2408410100057' 
                   ? '🎉 Your DBT is active and running!' 
                   : '❌ Your DBT is currently inactive. Please contact administration.'
        };
        
        console.log(`✅ Final DBT Status: ${dbtStatus} for ${student.name} (${student.collegeId})`);
        
        res.json({
            success: true,
            data: dbtData,
            message: `DBT status checked successfully`
        });
        
    } catch (error) {
        console.error('DBT status error:', error);
        res.status(500).json({
            success: false,
            error: 'Internal server error'
        });
    }
});

module.exports = router;