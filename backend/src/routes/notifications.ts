import express from 'express';
import axios from 'axios';

const router = express.Router();

// MSG91 SMS Configuration
const MSG91_API_KEY = process.env.MSG91_API_KEY;
const MSG91_SENDER_ID = process.env.MSG91_SENDER_ID;
const MSG91_ROUTE = process.env.MSG91_ROUTE || '4';
const ALERT_MOBILE_NUMBER = process.env.ALERT_MOBILE_NUMBER;

interface NotificationRequest {
  message: string;
  severity: 'HIGH' | 'MEDIUM' | 'LOW';
}

router.post('/send-alert', async (req: express.Request, res: express.Response) => {
  const { message, severity }: NotificationRequest = req.body;

  // For demo purposes, simulate SMS sending without real API calls
  // TODO: Replace with real MSG91 API integration using credentials from .env
  // MSG91_API_KEY, MSG91_SENDER_ID, ALERT_MOBILE_NUMBER should be set in .env

  if (severity !== 'HIGH') {
    return res.json({
      success: true,
      message: 'Alert sent (simulated for non-HIGH severity)',
      deliveryStatus: 'SIMULATED'
    });
  }

  // Simulate success/failure for demo (replace with actual MSG91 API call)
  const simulateSuccess = Math.random() > 0.3; // 70% success rate for demo

  if (simulateSuccess) {
    // Simulate successful SMS send
    res.json({
      success: true,
      message: 'SMS sent successfully (simulated)',
      deliveryStatus: 'SENT'
    });
  } else {
    // Simulate failure
    res.status(500).json({
      success: false,
      error: 'Failed to send SMS (simulated failure)',
      deliveryStatus: 'FAILED'
    });
  }

  /*
  // Real MSG91 API implementation (uncomment and configure when ready):
  if (!MSG91_API_KEY || !MSG91_SENDER_ID || !ALERT_MOBILE_NUMBER) {
    return res.status(500).json({
      success: false,
      error: 'SMS configuration incomplete. Please check environment variables.'
    });
  }

  try {
    const response = await axios.post('https://api.msg91.com/api/v2/sendsms', {
      sender: MSG91_SENDER_ID,
      route: MSG91_ROUTE,
      country: '91',
      sms: [{
        message: message,
        to: [ALERT_MOBILE_NUMBER]
      }]
    }, {
      headers: {
        'authkey': MSG91_API_KEY,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.type === 'success') {
      res.json({
        success: true,
        message: 'SMS sent successfully',
        deliveryStatus: 'SENT',
        msg91Response: response.data
      });
    } else {
      res.status(500).json({
        success: false,
        error: 'Failed to send SMS',
        deliveryStatus: 'FAILED',
        msg91Response: response.data
      });
    }
  } catch (error: any) {
    console.error('SMS sending error:', error.response?.data || error.message);
    res.status(500).json({
      success: false,
      error: 'Error sending SMS',
      deliveryStatus: 'ERROR',
      details: error.response?.data || error.message
    });
  }
  */
});

export { router as notificationRouter };
