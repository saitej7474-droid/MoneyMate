"""
URL configuration for Finance project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/6.1/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
from django.contrib import admin
from django.urls import include, path
from django.http import HttpResponse
from accounts import views as account_views
from django.views.generic import TemplateView


def favicon(request):
    svg = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="#2f80ed"/><path d="M14 46V18h8l10 15 10-15h8v28h-8V31L32 45 22 31v15z" fill="#fff"/></svg>'
    return HttpResponse(svg, content_type='image/svg+xml')


urlpatterns = [
    path('admin/', admin.site.urls),
    path('register/', account_views.register_page, name='register_page'),
    path('login/', account_views.login_page, name='login_page'),
    path('dashboard/', account_views.dashboard_page, name='dashboard_page'),
    path('favicon.ico', favicon),
    path('api/', include('accounts.urls')),
    path('api/categories/', include('categories.urls')),
    path('api/transactions/', include('transactions.urls')),
    path('transactions/', TemplateView.as_view(
    template_name='transactions.html'
), name='transactions_page'),
    path('categories/', TemplateView.as_view(
        template_name='categories.html'
    ), name='categories_page'),
]