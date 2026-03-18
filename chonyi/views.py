from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import login, logout, authenticate
from django.contrib import messages
from django.contrib.auth.decorators import login_required
from django.views.decorators.http import require_POST
from django.http import JsonResponse
from django.db import transaction
from .models import Product, Category, Order
from .forms import UserRegisterForm, UserLoginForm, CheckoutForm
import json

def index(request):
    featured_products = Product.objects.filter(is_available=True, stock__gt=0)[:6]
    return render(request, 'index.html', {'featured_products': featured_products})

def products(request):
    products = Product.objects.filter(is_available=True, stock__gt=0)
    categories = Category.objects.all()
    return render(request, 'products.html', {'products': products, 'categories': categories})

def about(request):
    return render(request, 'about.html')

def cart(request):
    cart = request.session.get('cart', {})
    product_ids = list(cart.keys())
    
    if product_ids:
        products = Product.objects.filter(id__in=product_ids, is_available=True)
        cart_items = []
        total = 0
        
        for product in products:
            quantity = cart[str(product.id)]
            if quantity > product.stock:
                quantity = product.stock
                cart[str(product.id)] = quantity
                request.session.modified = True
            
            item_total = product.price * quantity
            total += item_total
            cart_items.append({
                'product': product,
                'quantity': quantity,
                'item_total': item_total
            })
        
        request.session['cart'] = cart
    else:
        cart_items = []
        total = 0
    
    form = CheckoutForm()
    return render(request, 'cart.html', {
        'cart_items': cart_items,
        'total': total,
        'form': form,
    })

@require_POST
def add_to_cart(request, product_id):
    product = get_object_or_404(Product, id=product_id, is_available=True)
    
    if product.stock <= 0:
        return JsonResponse({'success': False, 'message': 'Product out of stock'})
    
    cart = request.session.get('cart', {})
    product_id_str = str(product_id)
    
    if product_id_str in cart:
        if cart[product_id_str] < product.stock:
            cart[product_id_str] += 1
        else:
            return JsonResponse({'success': False, 'message': f'Only {product.stock} items available'})
    else:
        cart[product_id_str] = 1
    
    request.session['cart'] = cart
    request.session.modified = True
    cart_count = sum(cart.values())
    
    return JsonResponse({
        'success': True,
        'cart_count': cart_count,
        'message': f'{product.name} added to cart!'
    })

@require_POST
def update_cart(request):
    try:
        data = json.loads(request.body)
        product_id = str(data.get('product_id'))
        action = data.get('action')
        
        cart = request.session.get('cart', {})
        
        if product_id in cart:
            if action == 'increase':
                product = get_object_or_404(Product, id=int(product_id))
                if cart[product_id] < product.stock:
                    cart[product_id] += 1
                else:
                    return JsonResponse({'success': False, 'message': f'Max stock reached ({product.stock})'})
            elif action == 'decrease':
                if cart[product_id] > 1:
                    cart[product_id] -= 1
                else:
                    del cart[product_id]
            elif action == 'remove':
                del cart[product_id]
        
        request.session['cart'] = cart
        request.session.modified = True
        return JsonResponse({'success': True})
    
    except Exception as e:
        return JsonResponse({'success': False, 'message': str(e)})

@require_POST
def checkout(request):
    form = CheckoutForm(request.POST)
    if not form.is_valid():
        messages.error(request, 'Invalid phone number format')
        return redirect('cart')
    
    phone_number = form.cleaned_data['phone_number']
    cart = request.session.get('cart', {})
    
    if not cart:
        messages.error(request, 'Your cart is empty')
        return redirect('products')
    
    product_ids = list(cart.keys())
    products = Product.objects.filter(id__in=product_ids, is_available=True)
    
    if not products.exists():
        messages.error(request, 'All items in cart are unavailable')
        return redirect('products')
    
    total = 0
    for product in products:
        quantity = cart[str(product.id)]
        if quantity > product.stock:
            messages.error(request, f'{product.name} has insufficient stock')
            return redirect('cart')
        total += product.price * quantity
    
    try:
        with transaction.atomic():
            order = Order.objects.create(
                user=request.user if request.user.is_authenticated else None,
                phone_number=phone_number,
                total_amount=total,
                status='pending'
            )
            
            for product in products:
                quantity = cart[str(product.id)]
                product.stock -= quantity
                product.save()
            
            request.session['cart'] = {}
            request.session['pending_order_id'] = order.id
            request.session.modified = True
            messages.success(request, 'Order placed! Check phone for M-Pesa prompt.')
    
    except Exception as e:
        messages.error(request, f'Error processing order: {str(e)}')
        return redirect('cart')
    
    return redirect('payment_prompt')

def payment_prompt(request):
    order_id = request.session.get('pending_order_id')
    if not order_id:
        return redirect('products')
    
    order = get_object_or_404(Order, id=order_id)
    return render(request, 'payment_prompt.html', {'order': order})

def payment_success(request):
    order_id = request.session.get('pending_order_id')
    if order_id:
        order = Order.objects.filter(id=order_id).first()
        if order:
            order.status = 'paid'
            order.save()
            del request.session['pending_order_id']
    
    return render(request, 'payment_success.html')

def register(request):
    if request.user.is_authenticated:
        return redirect('index')
    
    if request.method == 'POST':
        form = UserRegisterForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            messages.success(request, f'Welcome {user.username}! Account created successfully.')
            return redirect('index')
    else:
        form = UserRegisterForm()
    
    return render(request, 'register.html', {'form': form})

def user_login(request):
    if request.user.is_authenticated:
        return redirect('index')
    
    if request.method == 'POST':
        form = UserLoginForm(request, data=request.POST)
        if form.is_valid():
            username = form.cleaned_data.get('username')
            password = form.cleaned_data.get('password')
            user = authenticate(username=username, password=password)
            
            if user is not None:
                login(request, user)
                messages.success(request, f'Welcome back, {username}!')
                return redirect('index')
            else:
                messages.error(request, 'Invalid username or password')
        else:
            messages.error(request, 'Invalid username or password')
    else:
        form = UserLoginForm()
    
    return render(request, 'login.html', {'form': form})

@login_required
def user_logout(request):
    logout(request)
    messages.success(request, 'You have been logged out.')
    return redirect('index')
