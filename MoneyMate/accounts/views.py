from django.shortcuts import render
import json
from django.http import JsonResponse
from django.contrib.auth.models import User
from django.views.decorators.csrf import csrf_exempt
from django.contrib.auth import authenticate, login
from django.contrib.auth import logout
from django.contrib.auth.decorators import login_required


def register_page(request):
    return render(request, 'register.html')


def login_page(request):
    return render(request, 'login.html')


@login_required(login_url='/login/')
def dashboard_page(request):
    return render(request, 'dashboard.html')

@csrf_exempt
def register(request):
    if request.method == 'POST':
        try:
            body = json.loads(request.body)
            username = body['username']
            password = body['password']
            if not username or not password:
                return JsonResponse({'message': 'please enter the username and password'},status = 400)
            if User.objects.filter(username = username).exists():
                return JsonResponse({'message':'username already exists'},status = 400)
            User.objects.create_user(username =username,password = password)
            return JsonResponse({'message': 'user registered successfully'},status = 201)
        except (json.JSONDecodeError,ValueError,TypeError):
            return JsonResponse({'error': 'Invalid data'},status = 400)
    else:
        return JsonResponse ({'message':'method is not allowed'},status = 405)
@csrf_exempt
def user_login(request):
    if request.method == 'POST':

        try:
            body = json.loads(request.body)
            username = body['username']
            password = body['password']
            if not username or not password:
                return JsonResponse({'message': 'please enter the username and password'},status = 400)
            user = authenticate(request, username=username, password=password)
            if user is not None:
                login(request,user)
                return JsonResponse({'message':'login successfull'},status = 200)
            return JsonResponse({'message': 'Invalid username or password'},status =401)
        
        except (json.JSONDecodeError,ValueError,TypeError):
            return JsonResponse({'error': 'Invalid Data'})
    else:
        return JsonResponse({'message':'method is not allowed'},status = 405)

@csrf_exempt
def user_logout(request):
    if request.method == 'POST':
        logout(request)
        return JsonResponse({'message':'logout successfull'},status = 200)
    else:
        return JsonResponse({'message':'method is not allowed'},status = 405)
    


            

