
from django.shortcuts import render
import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth.decorators import login_required
from .models import Category, CategoryType
from django.contrib.auth import authenticate, login
from django.db.models import ProtectedError

from functools import wraps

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
def create_category(request):
    if request.method == 'POST':
        try:
            body = json.loads(request.body)
            name = body['name']
            category_type = body['category_type']
            if isinstance(name, str):
              name = name.strip()
            if not name or not category_type:
                return JsonResponse({'message':'Please enter name and type'},status = 400)
            if category_type not in CategoryType.values:
                return JsonResponse({'message': 'Invalid category type. Use income or expense.'},status=400)
            category = Category.objects.create(user = request.user,name = name,category_type = category_type)
            return JsonResponse({'message':'Category created successfully'},status = 201)
        except (json.JSONDecodeError,ValueError,TypeError,KeyError):
            return JsonResponse({'error':'Invalid data'},status = 400)
    return JsonResponse(
            {'message': 'Method not allowed'},
            status=405
        )

    
@csrf_exempt
@api_login_required
def get_categories(request):
    if request.method == 'GET':

        categories = Category.objects.filter(user=request.user)

        data = []

        for category in categories:
            data.append({
                'id': category.id,
                'name': category.name,
                'category_type': category.category_type
            })

        return JsonResponse({'categories': data}, status=200)

    return JsonResponse(
        {'message': 'Method not allowed'},
        status=405
    )
@csrf_exempt
@api_login_required
def update_category(request, id):

    if request.method == 'PUT':
        try:
            body = json.loads(request.body)

            name = body['name']
            category_type = body['category_type']

            # Validate name
            if not isinstance(name, str) or not name.strip():
                return JsonResponse(
                    {'message': 'Please enter a valid category name'},
                    status=400
                )

            name = name.strip()

            # Validate category type
            if category_type not in CategoryType.values:
                return JsonResponse(
                    {'message': 'Invalid category type. Use income or expense.'},
                    status=400
                )

            # Retrieve category belonging to logged-in user
            category = Category.objects.get(
                id=id,
                user=request.user
            )

            # Update category
            category.name = name
            category.category_type = category_type
            category.save()

            return JsonResponse(
                {'message': 'Category updated successfully'},
                status=200
            )

        except Category.DoesNotExist:
            return JsonResponse(
                {'message': 'Category not found'},
                status=404
            )

        except (json.JSONDecodeError, KeyError, TypeError, ValueError):
            return JsonResponse(
                {'error': 'Invalid data'},
                status=400
            )

    return JsonResponse(
        {'message': 'Method not allowed'},
        status=405
    )
@csrf_exempt
@api_login_required
def delete_category(request, id):
    if request.method == 'DELETE':
        try:
            category = Category.objects.get(
                id=id,
                user=request.user
            )

            category.delete()

            return JsonResponse(
                {'message': 'Category deleted successfully'},
                status=200
            )

        except Category.DoesNotExist:
            return JsonResponse(
                {'message': 'Category not found'},
                status=404
            )

        except ProtectedError:
            return JsonResponse(
                {'message': 'Cannot delete category because transactions are associated with it'},
                status=400
            )

    return JsonResponse(
        {'message': 'Method not allowed'},
        status=405
    )

        