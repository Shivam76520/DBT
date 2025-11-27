const express = require('express');
const router = express.Router();
const Parent = require('../models/Parent');

// Middleware to check authentication
const requireAuth = (req, res, next) => {
  if (!req.session.isLoggedIn) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required'
    });
  }
  next();
};

// Get parent dashboard data
router.get('/dashboard', requireAuth, async (req, res) => {
  try {
    const parent = await Parent.findById(req.session.parentId);
    
    if (!parent) {
      return res.status(404).json({
        success: false,
        message: 'Parent not found'
      });
    }
    
    // Mock dashboard data - in real app, this would come from your database
    const dashboardData = {
      parent: {
        name: parent.name,
        mobileNumber: parent.mobileNumber,
        aadhaarNumber: parent.aadhaarNumber,
        loginMethod: req.session.loginMethod
      },
      familyOverview: {
        totalChildren: parent.children.length,
        activeBenefits: 3,
        pendingApplications: 1,
        totalAmountReceived: 15000
      },
      recentActivities: [
        {
          id: 1,
          action: 'Scholarship Applied',
          date: '2024-01-15',
          status: 'Approved'
        },
        {
          id: 2,
          action: 'Fee Reimbursement',
          date: '2024-01-10',
          status: 'Pending'
        }
      ],
      children: parent.children.length > 0 ? parent.children : [
        {
          name: 'Rahul Kumar',
          age: 14,
          school: 'Delhi Public School',
          class: '9th Grade'
        },
        {
          name: 'Priya Kumar',
          age: 12,
          school: 'Kendriya Vidyalaya',
          class: '7th Grade'
        }
      ]
    };
    
    res.json({
      success: true,
      data: dashboardData
    });
    
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to load dashboard'
    });
  }
});

module.exports = router;