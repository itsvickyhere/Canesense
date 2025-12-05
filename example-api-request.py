#!/usr/bin/env python3
"""
Example: How to send cane health data to the API endpoint using Python
Replace YOUR_SUPABASE_URL and USER_UID with actual values
"""

import requests
import json

SUPABASE_URL = 'YOUR_SUPABASE_URL'
USER_UID = 'USER_UID'

health_data = {
    'uid': USER_UID,
    'brix': 18.5,
    'pol': 16.2,
    'purity': 87.5,
    'moisture': 12.3,
    'overall_health': 'Excellent'
}

def submit_health_data():
    try:
        url = f'{SUPABASE_URL}/functions/v1/submit-cane-health'

        response = requests.post(
            url,
            headers={'Content-Type': 'application/json'},
            data=json.dumps(health_data)
        )

        result = response.json()

        if result.get('success'):
            print('Health data submitted successfully!')
            print(json.dumps(result['data'], indent=2))
        else:
            print(f"Error submitting data: {result.get('error')}")

    except Exception as error:
        print(f'Request failed: {error}')

if __name__ == '__main__':
    submit_health_data()
