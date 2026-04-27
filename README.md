# Cane Health Monitoring System

A comprehensive web application for monitoring sugarcane health metrics including BRIX, POL, Purity, and Moisture levels with real-time updates and historical tracking.

https://magenta-haupia-076afa.netlify.app/

## Features

- User authentication (Register/Login)
- Real-time cane health monitoring dashboard
- Current health metrics display (BRIX, POL, Purity, Moisture)
- Overall health status assessment
- Historical reports tracking
- API endpoint for external data submission
- Real-time data refresh when new reports arrive

## API Endpoint

### Submit Cane Health Data

**Endpoint:** `POST {YOUR_SUPABASE_URL}/functions/v1/submit-cane-health`

**Request Body:**
```json
{
  "uid": "user-uuid-here",
  "brix": 18.5,
  "pol": 16.2,
  "purity": 87.5,
  "moisture": 12.3,
  "overall_health": "Excellent"
}
```

**Response:**
```json
{
  "success": true,
  "data": {
    "id": "report-uuid",
    "user_id": "user-uuid",
    "brix": 18.5,
    "pol": 16.2,
    "purity": 87.5,
    "moisture": 12.3,
    "overall_health": "Excellent",
    "created_at": "2024-01-01T00:00:00Z",
    "is_current": true
  }
}
```

### Getting Your UID

1. Register and log in to the application
2. Your UID is displayed on the dashboard when no data is available
3. Use this UID in API requests to submit health data

## How It Works

1. **Registration**: Create an account with your email and password
2. **Login**: Access your personalized dashboard
3. **Data Submission**: Send health metrics via the API endpoint with your UID
4. **Real-time Updates**: Dashboard automatically refreshes when new data arrives
5. **History Tracking**: Previous reports are moved to the history section

## Tech Stack

- React + TypeScript
- Vite
- Tailwind CSS
- Supabase (Database + Authentication + Edge Functions)
- Lucide React (Icons)

## Database Schema

### Profiles Table
- Stores user profile information
- Linked to Supabase Auth users

### Cane Health Reports Table
- Stores all health metric readings
- Automatically manages current vs historical reports
- Real-time subscriptions enabled

## Security

- Row Level Security (RLS) enabled on all tables
- Users can only access their own data
- Secure authentication with Supabase Auth
- API endpoint validates all required fields
