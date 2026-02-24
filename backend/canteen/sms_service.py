import requests
from django.conf import settings

def send_bill_sms(phone_number, order_number, total_amount, payment_method, bill_url=None):
    """
    Send SMS notification with bill link using MSG91
    """
    url = "https://api.msg91.com/api/v5/flow/"
    
    # Get AUTH_KEY from settings
    auth_key = getattr(settings, 'MSG91_AUTH_KEY', '')
    
    if not auth_key:
        print("❌ MSG91_AUTH_KEY not configured in settings")
        return {'success': False, 'message': 'SMS service not configured'}
    
    # Template ID from your MSG91 dashboard
    template_id = "697c58b19293126059564a4a"
    
    # Prepare message
    if bill_url:
        message = f"Your order #{order_number} has been placed! Total: ₹{total_amount}. View your bill: {bill_url}"
    else:
        message = f"Your order #{order_number} has been placed successfully! Total: ₹{total_amount}. Payment: {payment_method}"
    
    payload = {
        "template_id": template_id,
        "short_url": "1",  # Shorten the URL automatically
        "recipients": [
            {
                "mobiles": phone_number,
                "VAR1": order_number,
                "VAR2": str(total_amount),
                "VAR3": payment_method,
                "VAR4": bill_url if bill_url else ""
            }
        ]
    }
    
    headers = {
        "authkey": auth_key,
        "content-type": "application/json"
    }
    
    try:
        response = requests.post(url, json=payload, headers=headers)
        response.raise_for_status()
        
        print(f"✅ SMS sent successfully to {phone_number}")
        if bill_url:
            print(f"📎 Bill URL included: {bill_url}")
        
        return {
            'success': True,
            'message': 'SMS sent successfully'
        }
    
    except requests.exceptions.RequestException as e:
        print(f"❌ Error sending SMS: {str(e)}")
        return {
            'success': False,
            'message': str(e)
        }
    
    except Exception as e:
        print(f"❌ Unexpected error: {str(e)}")
        return {
            'success': False,
            'message': str(e)
}