
import json
from datetime import date
from decimal import Decimal, InvalidOperation

from django.http import JsonResponse
from django.db.models import ProtectedError
from django.contrib.auth.decorators import login_required
from functools import wraps
from django.views.decorators.csrf import csrf_exempt
from .models import Transaction, TransactionType
from categories.models import Category
from django.db.models import Sum, Count

@csrf_exempt
def api_login_required(view_func):
    @wraps(view_func)
    def wrapper(request, *args, **kwargs):
        if not request.user.is_authenticated:
            return JsonResponse(
                {'message': 'Authentication required'},
                status=401
            )
        return view_func(request, *args, **kwargs)
    return wrapper


@csrf_exempt
@api_login_required
def create_transaction(request):
    if request.method != 'POST':
        return JsonResponse({'message': 'Method not allowed'}, status=405)

    try:
        body = json.loads(request.body)

        category_id = body['category']
        amount = Decimal(str(body['amount']))
        transaction_type = body['transaction_type']
        description = body.get('description', '')
        transaction_date = date.fromisoformat(body['date'])

        if not amount.is_finite() or amount <= 0:
            return JsonResponse({'message': 'Amount must be greater than zero'}, status=400)

        if transaction_type not in TransactionType.values:
            return JsonResponse({'message': 'Invalid transaction type'}, status=400)

        category = Category.objects.get(
            id=category_id,
            user=request.user
        )

        if category.category_type != transaction_type:
            return JsonResponse(
                {'message': 'Transaction type must match category type'},
                status=400
            )

        transaction = Transaction.objects.create(
            user=request.user,
            category=category,
            amount=amount,
            transaction_type=transaction_type,
            description=description,
            date=transaction_date
        )

        return JsonResponse({
            'message': 'Transaction created successfully',
            'transaction_id': transaction.id
        }, status=201)

    except Category.DoesNotExist:
        return JsonResponse({'message': 'Category not found'}, status=404)

    except (json.JSONDecodeError, KeyError, TypeError, ValueError, InvalidOperation):
        return JsonResponse({'message': 'Invalid data'}, status=400)


# GET ALL TRANSACTIONS
@api_login_required
def get_transactions(request):
    if request.method != 'GET':
        return JsonResponse({'message': 'Method not allowed'}, status=405)

    transactions = Transaction.objects.filter(
        user=request.user
    ).select_related('category').order_by('-date', '-id')

    data = []

    for transaction in transactions:
        data.append({
            'id': transaction.id,
            'category': transaction.category.name,
            'category_id': transaction.category.id,
            'amount': str(transaction.amount),
            'transaction_type': transaction.transaction_type,
            'description': transaction.description,
            'date': transaction.date.isoformat()
        })

    return JsonResponse({'transactions': data}, status=200)


@csrf_exempt
@api_login_required
def update_transaction(request, id):
    if request.method != 'PUT':
        return JsonResponse({'message': 'Method not allowed'}, status=405)

    try:
        body = json.loads(request.body)

        category_id = body['category']
        amount = Decimal(str(body['amount']))
        transaction_type = body['transaction_type']
        description = body.get('description', '')
        transaction_date = date.fromisoformat(body['date'])

        if not amount.is_finite() or amount <= 0:
            return JsonResponse({'message': 'Amount must be greater than zero'}, status=400)

        if transaction_type not in TransactionType.values:
            return JsonResponse({'message': 'Invalid transaction type'}, status=400)

        transaction = Transaction.objects.get(
            id=id,
            user=request.user
        )

        category = Category.objects.get(
            id=category_id,
            user=request.user
        )

        if category.category_type != transaction_type:
            return JsonResponse(
                {'message': 'Transaction type must match category type'},
                status=400
            )

        transaction.category = category
        transaction.amount = amount
        transaction.transaction_type = transaction_type
        transaction.description = description
        transaction.date = transaction_date
        transaction.save()

        return JsonResponse(
            {'message': 'Transaction updated successfully'},
            status=200
        )

    except Transaction.DoesNotExist:
        return JsonResponse({'message': 'Transaction not found'}, status=404)

    except Category.DoesNotExist:
        return JsonResponse({'message': 'Category not found'}, status=404)

    except (json.JSONDecodeError, KeyError, TypeError, ValueError, InvalidOperation):
        return JsonResponse({'message': 'Invalid data'}, status=400)


@csrf_exempt
@api_login_required
def delete_transaction(request, id):
    if request.method != 'DELETE':
        return JsonResponse({'message': 'Method not allowed'}, status=405)

    try:
        transaction = Transaction.objects.get(
            id=id,
            user=request.user
        )

        transaction.delete()

        return JsonResponse(
            {'message': 'Transaction deleted successfully'},
            status=200
        )

    except Transaction.DoesNotExist:
        return JsonResponse({'message': 'Transaction not found'}, status=404)


@api_login_required
def dashboard(request):
    if request.method != 'GET':
        return JsonResponse(
            {'message': 'Method not allowed'},
            status=405
        )

    transactions = Transaction.objects.filter(user=request.user)

    income = transactions.filter(
        transaction_type=TransactionType.Income
    ).aggregate(total=Sum('amount'))['total'] or 0

    expenses = transactions.filter(
        transaction_type=TransactionType.Expense
    ).aggregate(total=Sum('amount'))['total'] or 0

    balance = income - expenses

    total_transactions = transactions.count()

    recent_transactions = transactions.select_related(
        'category'
    ).order_by('-date', '-id')[:5]

    recent_data = []

    for transaction in recent_transactions:
        recent_data.append({
            'id': transaction.id,
            'category': transaction.category.name,
            'amount': str(transaction.amount),
            'transaction_type': transaction.transaction_type,
            'description': transaction.description,
            'date': transaction.date.isoformat()
        })

    return JsonResponse({
        'total_income': str(income),
        'total_expenses': str(expenses),
        'balance': str(balance),
        'total_transactions': total_transactions,
        'recent_transactions': recent_data
    }, status=200)
