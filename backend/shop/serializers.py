from decimal import Decimal
from django.db import transaction
from rest_framework import serializers
from .models import Product, Order, OrderItem

class ProductSerializer(serializers.ModelSerializer):
    class Meta:
        model = Product
        fields = ["id", "name", "description", "price", "stock", "image_url", "is_available", "created_at"]
        read_only_fields = ["id", "created_at"]

class OrderItemInputSerializer(serializers.Serializer):
    product = serializers.PrimaryKeyRelatedField(queryset=Product.objects.filter(is_available=True))
    quantity = serializers.IntegerField(min_value=1)

class OrderItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    class Meta:
        model = OrderItem
        fields = ["id", "product", "product_name", "quantity", "unit_price", "line_total"]

class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemInputSerializer(many=True, write_only=True)
    order_items = OrderItemSerializer(source="items", many=True, read_only=True)

    class Meta:
        model = Order
        fields = ["id", "customer_name", "phone", "address", "status", "total", "created_at", "items", "order_items"]
        read_only_fields = ["id", "status", "total", "created_at", "order_items"]

    def validate_items(self, value):
        if not value:
            raise serializers.ValidationError("An order must contain at least one item.")
        return value

    @transaction.atomic
    def create(self, validated_data):
        requested_items = validated_data.pop("items")
        order = Order.objects.create(**validated_data)
        total = Decimal("0.00")
        for entry in requested_items:
            product = Product.objects.select_for_update().get(pk=entry["product"].pk)
            quantity = entry["quantity"]
            if product.stock < quantity:
                raise serializers.ValidationError({"items": f"Not enough stock for {product.name}."})
            unit_price = product.price
            line_total = unit_price * quantity
            OrderItem.objects.create(
                order=order, product=product, quantity=quantity,
                unit_price=unit_price, line_total=line_total
            )
            product.stock -= quantity
            product.save(update_fields=["stock"])
            total += line_total
        order.total = total
        order.save(update_fields=["total"])
        return order
