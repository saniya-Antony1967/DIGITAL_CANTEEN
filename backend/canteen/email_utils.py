from django.core.mail import EmailMessage
from django.conf import settings
from django.template.loader import render_to_string
from datetime import datetime

def send_bill_email(bill_data):
    """
    Send bill/invoice email to customer
    """
    try:
        # Extract data
        customer_email = bill_data.get('customerEmail')
        customer_name = bill_data.get('customerName', 'Customer')
        order_number = bill_data.get('orderNumber')
        total = bill_data.get('total')
        cart = bill_data.get('cart', [])
        payment_method = bill_data.get('paymentMethod')
        subtotal = bill_data.get('subtotal')
        discount = bill_data.get('discount', 0)
        discount_percent = bill_data.get('discountPercent', 0)
        order_date = bill_data.get('date', datetime.now().strftime('%B %d, %Y %I:%M %p'))
        
        # Create email subject
        subject = f'Your Urban Feast Bill - Order #{order_number}'
        
        # Create email body (HTML)
        html_content = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{ font-family: Arial, sans-serif; line-height: 1.6; color: #333; }}
                .container {{ max-width: 600px; margin: 0 auto; padding: 20px; }}
                .header {{ text-align: center; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); 
                           color: white; padding: 30px; border-radius: 10px 10px 0 0; }}
                .header h1 {{ margin: 0; font-size: 2rem; }}
                .header p {{ margin: 5px 0 0 0; font-size: 1rem; }}
                .content {{ background: #f8f9ff; padding: 30px; }}
                .details {{ background: white; padding: 20px; border-radius: 8px; margin-bottom: 20px; }}
                .detail-row {{ display: flex; justify-content: space-between; padding: 8px 0; border-bottom: 1px solid #eee; }}
                .detail-label {{ font-weight: bold; color: #667eea; }}
                table {{ width: 100%; border-collapse: collapse; background: white; margin: 20px 0; }}
                th {{ background: #667eea; color: white; padding: 12px; text-align: left; }}
                td {{ padding: 12px; border-bottom: 1px solid #eee; }}
                .text-right {{ text-align: right; }}
                .summary {{ background: white; padding: 20px; border-radius: 8px; margin-top: 20px; }}
                .summary-row {{ display: flex; justify-content: space-between; padding: 8px 0; }}
                .total-row {{ font-size: 1.5rem; font-weight: bold; border-top: 2px solid #667eea; 
                            padding-top: 15px; margin-top: 15px; color: #667eea; }}
                .discount {{ color: #22c55e; }}
                .footer {{ text-align: center; padding: 20px; color: #666; }}
                .paid-badge {{ display: inline-block; background: #22c55e; color: white; 
                             padding: 5px 15px; border-radius: 20px; font-weight: bold; }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>Urban Feast</h1>
                    <p>Digital Canteen</p>
                </div>
                
                <div class="content">
                    <h2 style="color: #667eea;">Order Confirmation</h2>
                    
                    <div class="details">
                        <div class="detail-row">
                            <span class="detail-label">Customer Name:</span>
                            <span>{customer_name}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Order Number:</span>
                            <span>{order_number}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Date & Time:</span>
                            <span>{order_date}</span>
                        </div>
                        <div class="detail-row">
                            <span class="detail-label">Payment Method:</span>
                            <span>{"Online (QR Code)" if payment_method == "online" else "Counter Payment"}
                            {' <span class="paid-badge">✓ PAID</span>' if payment_method == "online" else ''}</span>
                        </div>
                    </div>
                    
                    <h3 style="color: #667eea;">Order Items</h3>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th class="text-right">Qty</th>
                                <th class="text-right">Price</th>
                                <th class="text-right">Total</th>
                            </tr>
                        </thead>
                        <tbody>
        """
        
        # Add cart items
        for item in cart:
            item_total = item['price'] * item['qty']
            html_content += f"""
                            <tr>
                                <td>{item['name']}</td>
                                <td class="text-right">{item['qty']}</td>
                                <td class="text-right">₹{item['price']}</td>
                                <td class="text-right">₹{item_total}</td>
                            </tr>
            """
        
        html_content += f"""
                        </tbody>
                    </table>
                    
                    <div class="summary">
                        <div class="summary-row">
                            <span>Subtotal:</span>
                            <span>₹{subtotal}</span>
                        </div>
        """
        
        if discount > 0:
            html_content += f"""
                        <div class="summary-row discount">
                            <span>Discount ({discount_percent}%):</span>
                            <span>- ₹{discount:.2f}</span>
                        </div>
            """
        
        html_content += f"""
                        <div class="summary-row total-row">
                            <span>Grand Total:</span>
                            <span>₹{total:.2f}</span>
                        </div>
                    </div>
                </div>
                
                <div class="footer">
                    <p><strong>Thank you for your order!</strong></p>
                    <p>Urban Feast - Digital Canteen</p>
                    <p style="font-size: 0.9rem; color: #999;">
                        This is an automated email. Please do not reply.
                    </p>
                </div>
            </div>
        </body>
        </html>
        """
        
        # Create plain text version
        text_content = f"""
Urban Feast - Digital Canteen
Order Confirmation

Customer: {customer_name}
Order Number: {order_number}
Date: {order_date}
Payment: {"Online (PAID)" if payment_method == "online" else "Counter Payment"}

Items:
"""
        for item in cart:
            text_content += f"{item['name']} x{item['qty']} - ₹{item['price'] * item['qty']}\n"
        
        text_content += f"""
Subtotal: ₹{subtotal}
"""
        if discount > 0:
            text_content += f"Discount ({discount_percent}%): -₹{discount:.2f}\n"
        
        text_content += f"""
Grand Total: ₹{total:.2f}

Thank you for your order!
Urban Feast - Digital Canteen
        """
        
        # Send email
        email = EmailMessage(
            subject=subject,
            body=text_content,
            from_email=f'Urban Feast <{settings.EMAIL_HOST_USER}>',
            to=[customer_email],
        )
        email.content_subtype = 'html'
        email.body = html_content
        email.send()
        
        return True, "Email sent successfully"
        
    except Exception as e:
        return False, str(e)