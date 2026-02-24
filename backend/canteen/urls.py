from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'foods', views.FoodItemViewSet, basename='food')

urlpatterns = [
    path('', include(router.urls)),

    # USER APIs
    path('user/check-or-create/', views.check_or_create_user, name='check_or_create_user'),
    path('user/stats/<str:email>/', views.get_user_stats, name='get_user_stats'),

    # PUBLIC APIs
    path('categories/', views.get_categories, name='get_categories'),
    
    # ORDER APIs
    path('orders/create/', views.create_order, name='create_order'),
    path('cart/validate/', views.validate_cart, name='validate_cart'),  # ⚠️ ADDED THIS
    path('send-bill-email/', views.send_bill_email_view, name='send_bill_email'),

    # PAYMENT APIs
    path('payment/verify/', views.verify_payment, name='verify_payment'),
    path('payment/webhook/', views.razorpay_webhook, name='razorpay_webhook'),
    path('orders/<str:order_number>/status/', views.get_order_status, name='get_order_status'),

    # ADMIN APIs
    path('admin/orders/', views.get_admin_orders, name='get_admin_orders'),
    path('admin/add-item/', views.add_food_item, name='add_food_item'),
    path('admin/update-item/<int:pk>/', views.update_food_item, name='update_food_item'),
    path('admin/delete-item/<int:pk>/', views.delete_food_item, name='delete_food_item'),
    path('admin/update-status/<int:pk>/', views.update_order_status, name='update_order_status'),
]