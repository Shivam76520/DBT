const express = require('express');
const router = express.Router();

// Mock teacher data
const teachers = [
    {
        teacherId: 'TCHR-001',
        name: 'Demo Teacher',
        mobile: '9876543210',
        email: 'teacher@school.com',
        school: 'Demo Public School',
        subjects: ['Mathematics', 'Computer Science']
    }
];

// Mock class data
const classData = {
    totalStudents: 45,
    dbtEnrolled: 38,
    pendingVerification: 7,
    students: [
        { name: 'Shivam Upadhyay', collegeId: '2408410100057', dbtStatus: 'Active' },
        { name: 'Aakarshika Tiwari', collegeId: '2408410100058', dbtStatus: 'Pending' }
    ]
};

router.get('/dashboard', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }
    
    res.json({
        success: true,
        data: {
            teacher: teachers[0],
            classSummary: classData,
            quickActions: [
                { name: 'Upload Student Data', icon: '📤', link: 'bulk_upload.html' },
                { name: 'View Reports', icon: '📊', link: 'class_summary.html' },
                { name: 'Awareness Toolkit', icon: '📚', link: 'teacher_awareness_toolkit.html' }
            ]
        }
    });
});

module.exports = router;