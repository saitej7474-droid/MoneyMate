from django.urls import path
from . import views

urlpatterns = [
    path('', views.create_category, name='create_category'),
    path('list/', views.get_categories, name='get_categories'),
    path('<int:id>/update/', views.update_category, name='update_category'),
    path('<int:id>/delete/', views.delete_category, name='delete_category'),
]