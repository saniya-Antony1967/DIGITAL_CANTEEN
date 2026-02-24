from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.lib import colors
from io import BytesIO
import os
from django.conf import settings

def generate_bill_pdf(order):
    """Generate a professional bill PDF for an order"""
    buffer = BytesIO()
    
    # Create PDF with A4 size
    p = canvas.Canvas(buffer, pagesize=A4)
    width, height = A4
    
    # Header Section
    p.setFont("Helvetica-Bold", 28)
    p.setFillColor(colors.HexColor("#667eea"))
    p.drawString(50, height - 60, "Urban Feast")
    
    p.setFont("Helvetica", 12)
    p.setFillColor(colors.black)
    p.drawString(50, height - 80, "Digital Canteen")
    
    # Horizontal line under header
    p.setStrokeColor(colors.HexColor("#667eea"))
    p.setLineWidth(2)
    p.line(50, height - 95, width - 50, height - 95)
    
    # PAID Stamp for online payments
    if order.payment_method == 'online':
        p.setStrokeColor(colors.HexColor("#22c55e"))
        p.setFillColor(colors.HexColor("#22c55e"))
        p.setLineWidth(3)
        p.circle(width - 100, height - 60, 40, stroke=1, fill=0)
        p.setFont("Helvetica-Bold", 16)
        p.drawCentredString(width - 100, height - 55, "PAID")
        p.setFont("Helvetica-Bold", 12)
        p.drawCentredString(width - 100, height - 72, "✓")
    
    # Order Details Section
    y_position = height - 130
    p.setFont("Helvetica-Bold", 14)
    p.setFillColor(colors.black)
    p.drawString(50, y_position, "Bill Details")
    
    y_position -= 30
    p.setFont("Helvetica-Bold", 11)
    
    # Customer Name
    p.drawString(50, y_position, "Customer Name:")
    p.setFont("Helvetica", 11)
    p.drawString(200, y_position, f"{order.customer_name}")
    
    y_position -= 20
    p.setFont("Helvetica-Bold", 11)
    p.drawString(50, y_position, "Email:")
    p.setFont("Helvetica", 11)
    p.drawString(200, y_position, f"{order.customer_email}")
    
    y_position -= 20
    p.setFont("Helvetica-Bold", 11)
    p.drawString(50, y_position, "Order Number:")
    p.setFont("Helvetica", 11)
    p.drawString(200, y_position, f"{order.order_number}")
    
    y_position -= 20
    p.setFont("Helvetica-Bold", 11)
    p.drawString(50, y_position, "Date & Time:")
    p.setFont("Helvetica", 11)
    p.drawString(200, y_position, f"{order.created_at.strftime('%d %b %Y, %I:%M %p')}")
    
    y_position -= 20
    p.setFont("Helvetica-Bold", 11)
    p.drawString(50, y_position, "Payment Method:")
    p.setFont("Helvetica", 11)
    payment_text = "Online (QR Code)" if order.payment_method == 'online' else "Counter Payment"
    p.drawString(200, y_position, payment_text)
    
    # Items Table Header
    y_position -= 40
    p.setFillColor(colors.HexColor("#f8f9ff"))
    p.rect(50, y_position - 5, width - 100, 25, fill=1, stroke=0)
    
    p.setFillColor(colors.black)
    p.setFont("Helvetica-Bold", 11)
    p.drawString(60, y_position + 5, "Item")
    p.drawString(300, y_position + 5, "Qty")
    p.drawString(380, y_position + 5, "Price")
    p.drawString(480, y_position + 5, "Total")
    
    # Line under header
    y_position -= 10
    p.setStrokeColor(colors.HexColor("#e0e0e0"))
    p.setLineWidth(1)
    p.line(50, y_position, width - 50, y_position)
    
    # Order Items
    y_position -= 25
    p.setFont("Helvetica", 10)
    
    for item in order.order_items.all():  # ✅ Changed from order.items to order.order_items
        # Check if we need a new page
        if y_position < 150:
            p.showPage()
            y_position = height - 50
        
        item_name = item.food.name[:35] if len(item.food.name) > 35 else item.food.name
        p.drawString(60, y_position, item_name)
        p.drawString(310, y_position, f"{item.quantity}")
        p.drawString(380, y_position, f"₹{item.price}")
        p.drawString(480, y_position, f"₹{item.subtotal}")
        y_position -= 22
    
    # Summary Section
    y_position -= 20
    p.setLineWidth(2)
    p.setStrokeColor(colors.HexColor("#e0e0e0"))
    p.line(50, y_position, width - 50, y_position)
    
    # Calculate subtotal and discount
    subtotal = sum(item.subtotal for item in order.order_items.all())  # ✅ Changed from order.items to order.order_items
    discount = subtotal - order.total_amount
    
    y_position -= 25
    p.setFont("Helvetica", 11)
    p.drawString(380, y_position, "Subtotal:")
    p.drawString(480, y_position, f"₹{subtotal}")
    
    if discount > 0:
        y_position -= 20
        p.setFillColor(colors.HexColor("#22c55e"))
        discount_percent = int((discount / subtotal) * 100)
        p.drawString(380, y_position, f"Discount ({discount_percent}%):")
        p.drawString(480, y_position, f"- ₹{discount:.2f}")
        p.setFillColor(colors.black)
    
    y_position -= 25
    p.setLineWidth(2)
    p.line(350, y_position + 5, width - 50, y_position + 5)
    
    y_position -= 20
    p.setFont("Helvetica-Bold", 14)
    p.drawString(380, y_position, "Grand Total:")
    p.setFillColor(colors.HexColor("#667eea"))
    p.drawString(480, y_position, f"₹{order.total_amount}")
    
    # Footer
    p.setFillColor(colors.black)
    y_position -= 60
    p.setLineWidth(2)
    p.setStrokeColor(colors.HexColor("#e0e0e0"))
    p.line(50, y_position, width - 50, y_position)
    
    y_position -= 20
    p.setFont("Helvetica", 11)
    p.drawCentredString(width / 2, y_position, "Thank you for your order!")
    
    y_position -= 20
    p.setFont("Helvetica", 9)
    p.setFillColor(colors.HexColor("#999999"))
    p.drawCentredString(width / 2, y_position, "Urban Feast - Digital Canteen")
    
    # Save PDF
    p.showPage()
    p.save()
    
    buffer.seek(0)
    return buffer