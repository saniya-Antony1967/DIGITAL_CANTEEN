from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods
from decimal import Decimal
import json
import razorpay
from django.conf import settings
from rest_framework import viewsets
from django.db import models
from .models import FoodItem, Order, OrderItem, Category, Subcategory, User
from .serializers import FoodItemSerializer, CategorySerializer, OrderSerializer
from django.core.mail import EmailMessage

# Initialize Razorpay client
razorpay_client = razorpay.Client(auth=(settings.RAZORPAY_KEY_ID, settings.RAZORPAY_KEY_SECRET))


# ===================================================
# FOOD ITEM VIEWSET
# ===================================================
class FoodItemViewSet(viewsets.ModelViewSet):
    queryset = FoodItem.objects.all()
    serializer_class = FoodItemSerializer


# ===================================================
# USER APIs
# ===================================================
@csrf_exempt
@require_http_methods(["POST"])
def check_or_create_user(request):
    data = json.loads(request.body)
    email = data.get('email')
    name = data.get('name', '')

    if not email:
        return JsonResponse({'error': 'Email is required'}, status=400)

    user, created = User.objects.get_or_create(email=email, defaults={'name': name})
    return JsonResponse({
        'created': created,
        'user': {'id': user.id, 'name': user.name, 'email': user.email}
    })


@require_http_methods(["GET"])
def get_user_stats(request, email):
    total_orders = Order.objects.filter(customer_email=email).count()
    total_spent = Order.objects.filter(customer_email=email).aggregate(total=models.Sum('total_amount'))['total'] or 0
    return JsonResponse({'total_orders': total_orders, 'total_spent': float(total_spent)})


# ===================================================
# PUBLIC APIs
# ===================================================
@require_http_methods(["GET"])
def get_categories(request):
    categories = Category.objects.prefetch_related('subcategories').all()
    serializer = CategorySerializer(categories, many=True, context={'request': request})
    return JsonResponse(serializer.data, safe=False)





# ===================================================
# ORDER CREATION WITH RAZORPAY
# ===================================================
@csrf_exempt
@require_http_methods(["POST"])
def create_order(request):
    try:
        data = json.loads(request.body)

        order_number = data.get('order_number')
        customer_name = data.get('customer_name')
        customer_email = data.get('customer_email')
        payment_method = data.get('payment_method')

        frontend_subtotal = Decimal(str(data.get('subtotal', 0)))
       
        frontend_total = Decimal(str(data.get('total_amount', 0)))
        items = data.get('items', [])

        if not all([order_number, customer_name, customer_email, items]):
            return JsonResponse({'error': 'Missing required fields'}, status=400)

        backend_subtotal = Decimal('0')
        backend_items = []

        ##newwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww

        # ✅ ADD THIS: Auto-create/update user when order is placed
        if customer_email:
            user, created = User.objects.get_or_create(
                email=customer_email,
                defaults={'name': customer_name}
            )
            # Update name if changed
            if not created and user.name != customer_name:
                user.name = customer_name
                user.save()

                ###newwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwwww

        for item in items:
            food_id = item.get('id')
            qty = int(item.get('qty', 0))
            frontend_price = Decimal(str(item.get('price', 0)))

            try:
                food = FoodItem.objects.get(id=food_id)
                current_price = food.price
            except FoodItem.DoesNotExist:
                return JsonResponse({'error': f'Food item {food_id} not found'}, status=404)

            if abs(frontend_price - current_price) > Decimal('0.01'):
                return JsonResponse({
                    'error': f'Price mismatch for {food.name}. Please refresh your cart.',
                    'price_changed': True,
                    'product_id': food_id,
                    'old_price': float(frontend_price),
                    'new_price': float(current_price)
                }, status=400)

            item_subtotal = current_price * qty
            backend_subtotal += item_subtotal

            backend_items.append({
                'food': food,
                'qty': qty,
                'price': current_price,
                'subtotal': item_subtotal
            })

        if abs(backend_subtotal - frontend_subtotal) > Decimal('0.01'):
            return JsonResponse({
                'error': 'Subtotal mismatch',
                'expected_subtotal': float(backend_subtotal),
                'received_subtotal': float(frontend_subtotal)
            }, status=400)


      

        backend_total = backend_subtotal 

        if abs(backend_total - frontend_total) > Decimal('0.01'):
            return JsonResponse({
                'error': 'Total mismatch',
                'expected_total': float(backend_total),
                'received_total': float(frontend_total)
            }, status=400)

        razorpay_order_id = None
        if payment_method == 'online':
            razorpay_order = razorpay_client.order.create({
                'amount': int(backend_total * 100),  # paise
                'currency': 'INR',
                'receipt': order_number,
                'notes': {
                    'customer_name': customer_name,
                    'customer_email': customer_email
                }
            })
            razorpay_order_id = razorpay_order['id']

        order = Order.objects.create(
            order_number=order_number,
            customer_name=customer_name,
            customer_email=customer_email,
            payment_method=payment_method,
            subtotal=backend_subtotal,
            total_amount=backend_total,
            razorpay_order_id=razorpay_order_id,
            status='Pending'
        )

        for item in backend_items:
            OrderItem.objects.create(
                order=order,
                food=item['food'],
                quantity=item['qty'],
                price=item['price'],
                subtotal=item['subtotal']
            )

            # Update stock
            item['food'].quantity_left -= item['qty']
            item['food'].is_available = item['food'].quantity_left > 0
            item['food'].save()

        return JsonResponse({
            'success': True,
            'order_id': order.id,
            'order_number': order_number,
            'razorpay_order_id': razorpay_order_id,
            'total_amount': float(backend_total),
            'subtotal': float(backend_subtotal),
            'message': 'Order created successfully'
        })

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON'}, status=400)
    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ===================================================
# PAYMENT VERIFICATION
# ===================================================


@csrf_exempt
@require_http_methods(["POST"])
def verify_payment(request):
    try:
        data = json.loads(request.body)

        razorpay_payment_id = data.get("razorpay_payment_id")
        razorpay_order_id = data.get("razorpay_order_id")
        razorpay_signature = data.get("razorpay_signature")
        order_number = data.get("order_number")

        if not razorpay_payment_id or not razorpay_order_id or not razorpay_signature:
            return JsonResponse({"error": "Missing Razorpay verification fields"}, status=400)

        params_dict = {
            "razorpay_order_id": razorpay_order_id,
            "razorpay_payment_id": razorpay_payment_id,
            "razorpay_signature": razorpay_signature,
        }

        # 🔐 Critical verification step
        razorpay_client.utility.verify_payment_signature(params_dict)

        order = Order.objects.get(order_number=order_number)
        order.razorpay_payment_id = razorpay_payment_id
        order.razorpay_signature = razorpay_signature
        order.status = "pending"
        order.save()

        return JsonResponse({"success": True, "message": "Payment verified successfully"}, status=200)

    except razorpay.errors.SignatureVerificationError as e:
        print("❌ SignatureVerificationError:", str(e))
        return JsonResponse({"error": "Signature verification failed"}, status=400)

    except Exception as e:
        print("❌ Verification Exception:", str(e))
        return JsonResponse({"error": str(e)}, status=500)

# ===================================================
# CART VALIDATION
# ===================================================
@csrf_exempt
@require_http_methods(["POST"])
def validate_cart(request):
    try:
        data = json.loads(request.body)
        items = data.get('items', [])

        price_changes = []
        new_subtotal = Decimal('0')

        for item in items:
            food_id = item.get('id')
            qty = int(item.get('qty', 0))
            frontend_price = Decimal(str(item.get('frontend_price', 0)))

            try:
                food = FoodItem.objects.get(id=food_id)
                current_price = food.price

                if abs(frontend_price - current_price) > Decimal('0.01'):
                    price_changes.append({
                        'product_id': food_id,
                        'product_name': food.name,
                        'old_price': float(frontend_price),
                        'new_price': float(current_price)
                    })

                new_subtotal += current_price * qty

            except FoodItem.DoesNotExist:
                return JsonResponse({'error': f'Food item {food_id} not found'}, status=404)

        if price_changes:
            return JsonResponse({
                'price_changed': True,
                'price_changes': price_changes,
                'new_subtotal': float(new_subtotal),
                'message': 'Some prices have changed. Please review your cart.'
            }, status=400)

        return JsonResponse({
            'price_changed': False,
            'subtotal': float(new_subtotal),
            'message': 'All prices are current'
        })

    except Exception as e:
        return JsonResponse({'error': str(e)}, status=500)


# ===================================================
# ADMIN APIs
# ===================================================
@require_http_methods(["GET"])
def get_admin_orders(request):
    orders = Order.objects.prefetch_related('order_items').all()
    serializer = OrderSerializer(orders, many=True)
    return JsonResponse(serializer.data, safe=False)


@csrf_exempt
@require_http_methods(["POST"])
def add_food_item(request):
    """
    Handle file upload with FormData (multipart/form-data)
    """
    try:
        # Extract data from request.POST and request.FILES
        name = request.POST.get('name')
        price = request.POST.get('price')
        quantity_left = request.POST.get('quantity_left')
        subcategory_name = request.POST.get('subcategory')
        is_available = request.POST.get('is_available', '1')
        image = request.FILES.get('image')

        # Validate required fields
        if not all([name, price, quantity_left, subcategory_name, image]):
            return JsonResponse({
                'error': 'All fields are required',
                'received': {
                    'name': name,
                    'price': price,
                    'quantity_left': quantity_left,
                    'subcategory': subcategory_name,
                    'image': 'present' if image else 'missing'
                }
            }, status=400)

        # Get or create the subcategory
        try:
            subcategory = Subcategory.objects.get(name=subcategory_name)
        except Subcategory.DoesNotExist:
            return JsonResponse({
                'error': f'Subcategory "{subcategory_name}" not found'
            }, status=404)

        # Create the food item
        food_item = FoodItem.objects.create(
            name=name.strip(),
            price=Decimal(price),
            quantity_left=int(quantity_left),
            subcategory=subcategory,
            is_available=bool(int(is_available)),
            image=image
        )

        # Serialize and return
        serializer = FoodItemSerializer(food_item, context={'request': request})
        return JsonResponse({
            'success': True,
            'item': serializer.data,
            'message': f'{name} added successfully'
        }, status=201)

    except Exception as e:
        print(f"❌ Add item error: {str(e)}")
        import traceback
        traceback.print_exc()
        return JsonResponse({'error': str(e)}, status=500)



       

@csrf_exempt
@require_http_methods(["DELETE"])
def delete_food_item(request, pk):
    try:
        food = FoodItem.objects.get(pk=pk)
        food.delete()
        return JsonResponse({'success': True, 'message': 'Food item deleted'})
    except FoodItem.DoesNotExist:
        return JsonResponse({'error': 'Food item not found'}, status=404)
    


 #update new
@csrf_exempt
@require_http_methods(["POST", "PATCH"])
def update_food_item(request, pk):
    try:
        food = FoodItem.objects.get(pk=pk)
        data = json.loads(request.body)
        
        # Update fields
        if 'name' in data:
            food.name = data['name'].strip()
        if 'price' in data:
            food.price = Decimal(str(data['price']))
        if 'quantity_left' in data:
            food.quantity_left = int(data['quantity_left'])
            food.is_available = food.quantity_left > 0
        if 'subcategory' in data:
            try:
                subcategory = Subcategory.objects.get(name=data['subcategory'])
                food.subcategory = subcategory
            except Subcategory.DoesNotExist:
                return JsonResponse({'error': f'Subcategory "{data["subcategory"]}" not found'}, status=404)
        
        food.save()
        
        serializer = FoodItemSerializer(food, context={'request': request})
        return JsonResponse({
            'success': True,
            'item': serializer.data,
            'message': 'Food item updated successfully'
        })
        
    except FoodItem.DoesNotExist:
        return JsonResponse({'error': 'Food item not found'}, status=404)
    except Exception as e:
        print(f"❌ Update error: {str(e)}")
        return JsonResponse({'error': str(e)}, status=500)




@csrf_exempt
@require_http_methods(["POST","PATCH"])
def update_order_status(request, pk):
    try:
        order = Order.objects.get(pk=pk)
    except Order.DoesNotExist:
        return JsonResponse({'error': 'Order not found'}, status=404)

    data = json.loads(request.body)
    status = data.get('status')

    if status not in ['Pending', 'Preparing', 'Completed', 'Cancelled']:
        return JsonResponse({'error': 'Invalid status'}, status=400)

    order.status = status
    order.save()
    return JsonResponse({'success': True, 'message': 'Order status updated'})


# ===================================================
# PLACEHOLDERS
# ===================================================
@csrf_exempt
@require_http_methods(["POST"])
def send_bill_email_view(request):
    try:
        data = json.loads(request.body)

        customer_email = data.get('customer_email')
        customer_name = data.get('customer_name', 'Customer')
        order_number = data.get('order_number')
        total_amount = data.get('total_amount')
        items = data.get('items', [])
        payment_method = data.get('payment_method', 'Online')

        if not customer_email or not order_number or not total_amount:
            return JsonResponse({
                'error': 'Missing required fields: customer_email, order_number, or total_amount'
            }, status=400)

        subject = f'🍽️ Urban Feast - Order #{order_number} Receipt'

        html_message = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <style>
                body {{
                    font-family: Arial, sans-serif;
                    line-height: 1.6;
                    color: #333;
                }}
                .container {{
                    max-width: 600px;
                    margin: 0 auto;
                    padding: 20px;
                    background-color: #f9f9f9;
                }}
                .header {{
                    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
                    color: white;
                    padding: 30px;
                    text-align: center;
                    border-radius: 10px 10px 0 0;
                }}
                .content {{
                    background: white;
                    padding: 30px;
                    border-radius: 0 0 10px 10px;
                }}
                .order-details {{
                    background: #f8f9ff;
                    padding: 20px;
                    border-radius: 8px;
                    margin: 20px 0;
                }}
                .item {{
                    padding: 10px 0;
                    border-bottom: 1px solid #eee;
                }}
                .total {{
                    font-size: 24px;
                    font-weight: bold;
                    color: #667eea;
                    margin-top: 20px;
                    padding-top: 20px;
                    border-top: 2px solid #667eea;
                }}
                .footer {{
                    text-align: center;
                    margin-top: 30px;
                    color: #666;
                    font-size: 12px;
                }}
            </style>
        </head>
        <body>
            <div class="container">
                <div class="header">
                    <h1>🍽️ Urban Feast</h1>
                    <p>Thank you for your order!</p>
                </div>
                <div class="content">
                    <h2>Hi {customer_name},</h2>
                    <p>Your order has been received successfully!</p>

                    <div class="order-details">
                        <p><strong>Order Number:</strong> #{order_number}</p>
                        <p><strong>Payment Method:</strong> {payment_method}</p>

                        <h3>Order Items:</h3>
        """

        for item in items:
            item_name = item.get('name', 'Item')
            item_qty = item.get('qty', 1)
            item_price = float(item.get('price', 0))
            item_total = item_qty * item_price

            html_message += f"""
                        <div class="item">
                            <strong>{item_name}</strong> × {item_qty}
                            <span style="float: right;">₹{item_total:.2f}</span>
                        </div>
            """

        html_message += f"""
                        <div class="total">
                            Total: ₹{float(total_amount):.2f}
                        </div>
                    </div>

                    <p>We're preparing your order with care.</p>

                    <p>Best regards,<br>
                    <strong>Urban Feast Team</strong></p>
                </div>
                <div class="footer">
                    <p>This is an automated email. Please do not reply.</p>
                </div>
            </div>
        </body>
        </html>
        """

        text_message = f"""
Urban Feast - Order Receipt

Hi {customer_name},

Thank you for your order!

Order Number: #{order_number}
Payment Method: {payment_method}

Order Items:
"""

        for item in items:
            item_name = item.get('name', 'Item')
            item_qty = item.get('qty', 1)
            item_price = float(item.get('price', 0))
            item_total = item_qty * item_price
            text_message += f"\n{item_name} × {item_qty} - ₹{item_total:.2f}"

        text_message += f"""

Total: ₹{float(total_amount):.2f}

Best regards,
Urban Feast Team
        """

        email = EmailMessage(
            subject=subject,
            body=text_message,
            from_email=settings.EMAIL_HOST_USER,
            to=[customer_email],
        )

        email.content_subtype = "html"
        email.body = html_message
        email.send(fail_silently=False)

        return JsonResponse({
            'success': True,
            'message': 'Email sent successfully',
            'email': customer_email,
            'order_number': order_number
        })

    except json.JSONDecodeError:
        return JsonResponse({'error': 'Invalid JSON data'}, status=400)
    except Exception as e:
        print(f"❌ Email Error: {str(e)}")
        return JsonResponse({'error': f'Failed to send email: {str(e)}'}, status=500)

#ok ended


def razorpay_webhook(request):
    return JsonResponse({'message': 'Webhook received (placeholder)'})


def get_order_status(request, order_number):
    try:
        order = Order.objects.get(order_number=order_number)
        return JsonResponse({'status': order.status})
    except Order.DoesNotExist:
        return JsonResponse({'error': 'Order not found'}, status=404)
