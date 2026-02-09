# Sentinel Anomaly Dashboard

A real-time anomaly detection dashboard for monitoring CPU usage, financial metrics, and security events with automated SMS alerts.

## Features

- Real-time monitoring of CPU utilization and financial metrics
- Anomaly detection using Z-score analysis
- Security event monitoring
- Automated SMS alerts for HIGH severity anomalies
- Visual dashboard with charts and alerts history
- Delivery status tracking for notifications

## Setup

### Frontend

1. Install dependencies:
   ```bash
   npm install
   ```

2. Start the development server:
   ```bash
   npm run dev
   ```

### Backend

1. Navigate to backend directory:
   ```bash
   cd backend
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Configure environment variables in `backend/.env`:
   ```
   MSG91_API_KEY=your_msg91_api_key_here
   MSG91_SENDER_ID=your_sender_id_here
   MSG91_ROUTE=4
   ALERT_MOBILE_NUMBER=9XXXXXXXXX
   PORT=3001
   ```

4. Build and start the backend:
   ```bash
   npm run build
   npm start
   ```

   Or for development:
   ```bash
   npm run dev
   ```

## SMS Integration

The system uses MSG91 API for sending SMS alerts in India. Only HIGH severity anomalies trigger SMS notifications.

### Getting MSG91 Credentials

1. Sign up at [MSG91](https://msg91.com/)
2. Get your API key and sender ID
3. Update the `.env` file with your credentials

### Message Format

SMS alerts follow this format:
```
ALERT: High CPU usage detected (94%) on system at 10:45 AM
```

## Architecture

- **Frontend**: React + TypeScript + Vite
- **Backend**: Node.js + Express + TypeScript
- **SMS Service**: MSG91 API
- **Styling**: Tailwind CSS

## API Endpoints

- `POST /api/notifications/send-alert` - Send SMS alert
- `GET /health` - Health check

## Alert Severity Levels

- **HIGH**: Triggers SMS notification
- **MEDIUM**: Dashboard alert only
- **LOW**: Dashboard alert only

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| MSG91_API_KEY | MSG91 API authentication key | Yes |
| MSG91_SENDER_ID | MSG91 sender ID | Yes |
| MSG91_ROUTE | SMS route (default: 4) | No |
| ALERT_MOBILE_NUMBER | Mobile number for alerts | Yes |
| PORT | Backend server port (default: 3001) | No |
