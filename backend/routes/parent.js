const express = require('express');
const router = express.Router();

// Mock parent data
const parents = [
    {
        mobile: '9792904832',
        aadhaar: '836050061335',
        name: 'Shivam Upadhyay Parent',
        children: [
            {
                collegeId: '2408410100057',
                name: 'Shivam Upadhyay',
                course: 'B.Tech Computer Science',
                dbtStatus: 'Active'
            }
        ]
    }
];

// Get parent dashboard
router.get('/dashboard', (req, res) => {
    const token = req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
        return res.status(401).json({
            success: false,
            error: 'Authentication required'
        });
    }
    
    const parent = parents[0]; // Demo
    
    res.json({
        success: true,
        data: {
            parent: {
                name: parent.name,
                loginMethod: 'mobile',
                childrenCount: parent.children.length
            },
            familyOverview: {
                totalChildren: parent.children.length,
                activeDBT: parent.children.filter(c => c.dbtStatus === 'Active').length,
                pendingVerification: 0,
                totalBenefits: 15000
            },
            recentActivity: [
                {
                    child: 'Shivam Upadhyay',
                    action: 'DBT Received',
                    date: '2024-01-15',
                    amount: 15000
                }
            ]
        }
    });
});

module.exports = router;