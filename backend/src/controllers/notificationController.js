const { query } = require('../config/database');
const { asyncHandler } = require('../middleware/errorHandler');

// @desc    Get employee notifications
// @route   GET /api/notifications/employee/:id
// @access  Private
const getEmployeeNotifications = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { limit = 50, unreadOnly = false } = req.query;

  let queryText = `
    SELECT * FROM notifications 
    WHERE employee_id = $1
  `;

  if (unreadOnly === 'true') {
    queryText += ' AND read = false';
  }

  queryText += ' ORDER BY created_at DESC LIMIT $2';

  const result = await query(queryText, [id, limit]);

  // Get unread count
  const unreadResult = await query(
    'SELECT COUNT(*) as count FROM notifications WHERE employee_id = $1 AND read = false',
    [id]
  );

  res.json({
    success: true,
    count: result.rows.length,
    unreadCount: parseInt(unreadResult.rows[0].count),
    notifications: result.rows
  });
});

// @desc    Get HR notifications
// @route   GET /api/notifications/hr
// @access  Private (HR only)
const getHRNotifications = asyncHandler(async (req, res) => {
  const { limit = 50, unreadOnly = false } = req.query;

  let queryText = `
    SELECT hn.*, e.first_name, e.last_name, e.job_title
    FROM hr_notifications hn
    LEFT JOIN employees e ON hn.employee_id = e.id
  `;

  if (unreadOnly === 'true') {
    queryText += ' WHERE hn.read = false';
  }

  queryText += ' ORDER BY hn.created_at DESC LIMIT $1';

  const result = await query(queryText, [limit]);

  // Get unread count
  const unreadResult = await query(
    'SELECT COUNT(*) as count FROM hr_notifications WHERE read = false'
  );

  res.json({
    success: true,
    count: result.rows.length,
    unreadCount: parseInt(unreadResult.rows[0].count),
    notifications: result.rows
  });
});

// @desc    Create notification
// @route   POST /api/notifications
// @access  Private
const createNotification = asyncHandler(async (req, res) => {
  const { employeeId, message, type = 'info', isHR = false } = req.body;

  if (!message) {
    return res.status(400).json({
      success: false,
      message: 'Notification message is required'
    });
  }

  let result;

  if (isHR) {
    // Create HR notification
    result = await query(
      `INSERT INTO hr_notifications (employee_id, message, type)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [employeeId || null, message, type]
    );
  } else {
    // Create employee notification
    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required for employee notifications'
      });
    }

    result = await query(
      `INSERT INTO notifications (employee_id, message, type)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [employeeId, message, type]
    );
  }

  res.status(201).json({
    success: true,
    message: 'Notification created successfully',
    notification: result.rows[0]
  });
});

// @desc    Mark notification as read
// @route   PUT /api/notifications/:id/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isHR = false } = req.body;

  const table = isHR ? 'hr_notifications' : 'notifications';

  const result = await query(
    `UPDATE ${table} SET read = true WHERE id = $1 RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  res.json({
    success: true,
    message: 'Notification marked as read',
    notification: result.rows[0]
  });
});

// @desc    Mark all notifications as read
// @route   PUT /api/notifications/read-all
// @access  Private
const markAllAsRead = asyncHandler(async (req, res) => {
  const { employeeId, isHR = false } = req.body;

  if (isHR) {
    await query('UPDATE hr_notifications SET read = true WHERE read = false');
  } else {
    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required'
      });
    }
    await query(
      'UPDATE notifications SET read = true WHERE employee_id = $1 AND read = false',
      [employeeId]
    );
  }

  res.json({
    success: true,
    message: 'All notifications marked as read'
  });
});

// @desc    Delete notification
// @route   DELETE /api/notifications/:id
// @access  Private
const deleteNotification = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { isHR = false } = req.query;

  const table = isHR === 'true' ? 'hr_notifications' : 'notifications';

  const result = await query(
    `DELETE FROM ${table} WHERE id = $1 RETURNING *`,
    [id]
  );

  if (result.rows.length === 0) {
    return res.status(404).json({
      success: false,
      message: 'Notification not found'
    });
  }

  res.json({
    success: true,
    message: 'Notification deleted successfully'
  });
});

// @desc    Clear all notifications
// @route   DELETE /api/notifications/clear-all
// @access  Private
const clearAllNotifications = asyncHandler(async (req, res) => {
  const { employeeId, isHR = false } = req.body;

  if (isHR) {
    await query('DELETE FROM hr_notifications');
  } else {
    if (!employeeId) {
      return res.status(400).json({
        success: false,
        message: 'Employee ID is required'
      });
    }
    await query('DELETE FROM notifications WHERE employee_id = $1', [employeeId]);
  }

  res.json({
    success: true,
    message: 'All notifications cleared'
  });
});

module.exports = {
  getEmployeeNotifications,
  getHRNotifications,
  createNotification,
  markAsRead,
  markAllAsRead,
  deleteNotification,
  clearAllNotifications
};
