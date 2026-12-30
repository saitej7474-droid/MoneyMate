
from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_transaction, name='create_transaction'),
    path('list/', views.get_transactions, name='get_transactions'),
    path('<int:id>/update/', views.update_transaction, name='update_transaction'),
    path('<int:id>/delete/', views.delete_transaction, name='delete_transaction'),
    path('dashboard/', views.dashboard, name='dashboard'),
]
