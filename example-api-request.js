// Example: How to send cane health data to the API endpoint
// Replace YOUR_SUPABASE_URL and USER_UID with actual values

const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const USER_UID = 'USER_UID';

const healthData = {
  uid: USER_UID,
  brix: 18.5,
  pol: 16.2,
  purity: 87.5,
  moisture: 12.3,
  overall_health: 'Excellent'
};

async function submitHealthData() {
  try {
    const response = await fetch(`${SUPABASE_URL}/functions/v1/submit-cane-health`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(healthData)
    });

    const result = await response.json();

    if (result.success) {
      console.log('Health data submitted successfully!', result.data);
    } else {
      console.error('Error submitting data:', result.error);
    }
  } catch (error) {
    console.error('Request failed:', error);
  }
}

submitHealthData();
