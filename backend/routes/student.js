const express = require('express');
const router = express.Router();

// Mock student data
const students = [
    {
        collegeId: '2408410100057',
        name: 'Shivam Upadhyay',
        phone: '9792904832',
        email: 'shivamupadhyayupadhyay30@gmail.com',
        aadhaar: '836050061335',
        course: 'B.Tech Computer Science',
        semester: '6th',
        dbtStatus: 'Active',
        lastTransaction: '2024-01-15',
        amount: 15000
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
    
    // In real app, verify JWT token and get student ID
    const student = students[0]; // Demo - get first student
    
    res.json({
        success: true,
        data: {
            student: {
                collegeId: student.collegeId,
                name: student.name,
                course: student.course,
                semester: student.semester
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
});

// Get DBT status
router.get('/dbt-status', (req, res) => {
    res.json({
        success: true,
        data: {
            status: 'Active',
            color: 'green',
            lastPayment: '2024-01-15',
            amount: 15000,
            nextScheduled: '2024-02-15',
            bankDetails: {
                accountNumber: 'XXXXXX4832',
                bankName: 'State Bank of India',
                ifsc: 'SBIN0001234'
            }
        }
    });
});

module.exports = router;