/**
 * Issues Route
 * Handles CRUD operations for campus issues
 */

const express = require('express');
const router = express.Router();
const dataService = require('../services/dataService');
const { upload, handleUploadError } = require('../middleware/upload');
const geminiService = require('../services/geminiService');

/**
 * GET /api/issues
 * Get all issues with optional filtering
 */
router.get('/', async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      priority: req.query.priority,
      category: req.query.category,
      search: req.query.search,
    };

    const issues = await dataService.filterIssues(filters);

    res.json({
      success: true,
      issues: issues,
      count: issues.length,
    });

  } catch (error) {
    console.error('[Issues] GET error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve issues',
    });
  }
});

/**
 * GET /api/issues/stats
 * Get issue statistics for dashboard
 */
router.get('/stats', async (req, res) => {
  try {
    const stats = await dataService.getStatistics();

    res.json({
      success: true,
      stats: stats,
    });

  } catch (error) {
    console.error('[Issues] Stats error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve statistics',
    });
  }
});

/**
 * GET /api/issues/insights
 * Gemini-generated campus intelligence insights
 */
router.get('/insights', async (req, res) => {
  try {
    const issues = await dataService.getAllIssues();

    if (!geminiService.isConfigured()) {
      // Return computed fallback without AI prose when key is missing
      const catMap = {};
      issues.forEach(i => { catMap[i.category] = (catMap[i.category] || 0) + 1; });
      const top = Object.entries(catMap).sort((a,b) => b[1]-a[1])[0];
      const resolved = issues.filter(i => i.status === 'Resolved').length;
      return res.json({
        success: true,
        aiGenerated: false,
        insights: {
          campus_health_score      : Math.round((resolved / Math.max(issues.length,1)) * 100),
          health_label             : resolved === issues.length && issues.length > 0 ? 'Excellent' : 'Fair',
          top_category             : top ? top[0] : 'None',
          top_category_count       : top ? top[1] : 0,
          high_priority_unresolved : issues.filter(i => (i.priority==='High'||i.priority==='Critical') && i.status!=='Resolved').length,
          recurring_locations      : [],
          maintenance_recommendations: ['Configure Gemini API key to enable AI recommendations.'],
          campus_health_summary    : 'AI insights unavailable — Gemini API key not configured.',
        },
      });
    }

    const insights = await geminiService.generateInsights(issues);
    res.json({ success: true, aiGenerated: true, insights });

  } catch (error) {
    console.error('[Insights] Error:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * GET /api/issues/:id
 * Get a single issue by ID
 */
router.get('/:id', async (req, res) => {
  try {
    const issue = await dataService.getIssueById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found',
      });
    }

    res.json({
      success: true,
      issue: issue,
    });

  } catch (error) {
    console.error('[Issues] GET by ID error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to retrieve issue',
    });
  }
});

/**
 * POST /api/issues
 * Create a new issue
 */
router.post('/', async (req, res) => {
  try {
    const {
      title,
      category,
      description,
      priority,
      department,
      recommended_action,
      reason,
      location,
      imagePath,
      reportedBy,
    } = req.body;

    // Validate required fields
    if (!title || !category || !description || !location) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: title, category, description, location',
      });
    }

    const newIssue = await dataService.createIssue({
      title,
      category,
      description,
      priority: priority || 'Medium',
      department: department || 'General Maintenance',
      recommended_action: recommended_action || '',
      reason: reason || '',
      location,
      imagePath: imagePath || '',
      reportedBy: reportedBy || 'Anonymous',
    });

    res.status(201).json({
      success: true,
      issue: newIssue,
      message: 'Issue reported successfully',
    });

  } catch (error) {
    console.error('[Issues] POST error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to create issue',
    });
  }
});

/**
 * PATCH /api/issues/:id
 * Update an issue (status, etc.)
 */
router.patch('/:id', async (req, res) => {
  try {
    const updates = {};

    if (req.body.status) {
      updates.status = req.body.status;
      
      if (req.body.status === 'Resolved' && !req.body.resolvedAt) {
        updates.resolvedAt = new Date().toISOString();
      }
    }

    if (req.body.priority) updates.priority = req.body.priority;
    if (req.body.notes) updates.notes = req.body.notes;

    const updatedIssue = await dataService.updateIssue(req.params.id, updates);

    res.json({
      success: true,
      issue: updatedIssue,
      message: 'Issue updated successfully',
    });

  } catch (error) {
    console.error('[Issues] PATCH error:', error.message);
    
    if (error.message === 'Issue not found') {
      return res.status(404).json({
        success: false,
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to update issue',
    });
  }
});

/**
 * POST /api/issues/:id/resolve
 * Add resolution evidence (after-repair image)
 */
router.post('/:id/resolve', upload.single('resolutionImage'), handleUploadError, async (req, res) => {
  try {
    const issue = await dataService.getIssueById(req.params.id);

    if (!issue) {
      return res.status(404).json({
        success: false,
        error: 'Issue not found',
      });
    }

    const updates = {
      status: 'Resolved',
      resolvedAt: new Date().toISOString(),
    };

    if (req.file) {
      updates.resolutionImagePath = `/uploads/${req.file.filename}`;
    }

    if (req.body.resolutionNotes) {
      updates.resolutionNotes = req.body.resolutionNotes;
    }

    const updatedIssue = await dataService.updateIssue(req.params.id, updates);

    res.json({
      success: true,
      issue: updatedIssue,
      message: 'Issue marked as resolved',
    });

  } catch (error) {
    console.error('[Issues] Resolve error:', error.message);
    res.status(500).json({
      success: false,
      error: 'Failed to resolve issue',
    });
  }
});

/**
 * DELETE /api/issues/:id
 * Delete an issue
 */
router.delete('/:id', async (req, res) => {
  try {
    await dataService.deleteIssue(req.params.id);

    res.json({
      success: true,
      message: 'Issue deleted successfully',
    });

  } catch (error) {
    console.error('[Issues] DELETE error:', error.message);
    
    if (error.message === 'Issue not found') {
      return res.status(404).json({
        success: false,
        error: error.message,
      });
    }

    res.status(500).json({
      success: false,
      error: 'Failed to delete issue',
    });
  }
});

module.exports = router;
