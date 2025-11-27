const express = require('express');
const router = express.Router();

// Mock official data
const officials = [
    {
        officialId: 'OFF-001',
        name: 'Demo Official',
        role: 'beo',
        district: 'Demo District',
        state: 'Demo State'
    }
];

// Mock campaign data
const campaigns = [
    {
        id: 1,
        name: 'DBT Awareness Drive 2024',
        status: 'Active',
        schoolsCovered: 45,
        studentsReached: 2500,
        startDate: '2024-01-01',
        endDate: '2024-03-31'
    }
];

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
            official: officials[0],
            campaigns: campaigns,
            statistics: {
                totalSchools: 156,
                totalStudents: 12500,
                dbtCoverage: 78,
                pendingApplications: 234
            }
        }
    });
});

module.exports = router;