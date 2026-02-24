from rest_framework import serializers
from .models import FoodItem, Order, OrderItem, Category, Subcategory

# -----------------------------
# FoodItem Serializer
# -----------------------------
class FoodItemSerializer(serializers.ModelSerializer):
    image = serializers.SerializerMethodField()

    class Meta:
        model = FoodItem
        fields = "__all__"

    def get_image(self, obj):
        if obj.image:
            request = self.context.get('request')
            if request:
                return request.build_absolute_uri(obj.image.url)
            return obj.image.url
        return None


# -----------------------------
# Subcategory Serializer
# -----------------------------
class SubcategorySerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()

    class Meta:
        model = Subcategory
        fields = ['id', 'name', 'items']
    
    def get_items(self, obj):
        # ✅ FIXED: Use the reverse relationship through the ForeignKey
        # This works because FoodItem.subcategory has related_name='items'
        items = obj.items.all()
        return FoodItemSerializer(items, many=True, context=self.context).data


# -----------------------------
# Category Serializer
# -----------------------------
class CategorySerializer(serializers.ModelSerializer):
    subcategories = SubcategorySerializer(many=True, read_only=True)

    class Meta:
        model = Category
        fields = ['id', 'name', 'key', 'subcategories']


# -----------------------------
# OrderItem Serializer
# -----------------------------
class OrderItemSerializer(serializers.ModelSerializer):
    food_details = FoodItemSerializer(source='food', read_only=True)
    food_name = serializers.CharField(source='food.name', read_only=True)
    food_price = serializers.DecimalField(source='food.price', max_digits=10, decimal_places=2, read_only=True)

    class Meta:
        model = OrderItem
        fields = ['id', 'food', 'food_name', 'food_price', 'food_details', 'quantity', 'price', 'subtotal']


# -----------------------------
# Order Serializer
# -----------------------------
class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(source='order_items', many=True, read_only=True)

    class Meta:
        model = Order
        fields = ['id', 'order_number', 'payment_method', 'total_amount', 'status', 'created_at', 'items']


# -----------------------------
# Create Order Serializers
# -----------------------------
class CreateOrderItemSerializer(serializers.Serializer):
    id = serializers.IntegerField()
    qty = serializers.IntegerField()


class CreateOrderSerializer(serializers.Serializer):
    order_number = serializers.CharField()
    customer_name = serializers.CharField(required=True)
    customer_email = serializers.EmailField(required=True)
    payment_method = serializers.CharField()
    total_amount = serializers.DecimalField(max_digits=10, decimal_places=2)
    items = CreateOrderItemSerializer(many=True)

    def create(self, validated_data):
        items = validated_data.pop('items')

        order = Order.objects.create(
            order_number=validated_data['order_number'],
            payment_method=validated_data['payment_method'],
            total_amount=validated_data['total_amount'],
            status='Pending',
            customer_name=validated_data.get('customer_name'),
            customer_email=validated_data.get('customer_email'),
        )

        for item in items:
            food = FoodItem.objects.get(id=item['id'])
            OrderItem.objects.create(
                order=order,
                food=food,
                quantity=item['qty'],
                price=food.price,
                subtotal=food.price * item['qty']
            )

            # Update stock
            food.quantity_left -= item['qty']
            food.is_available = food.quantity_left > 0
            food.save()

        return order