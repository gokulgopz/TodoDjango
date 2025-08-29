# todo/urls.py
from django.urls import path
from . import views
from .views import TodoListCreateView, TodoDetailView  # Corrected imports

urlpatterns=[
    path('', views.api_overview, name='api-overview'),
    
    path('todo-list/', TodoListCreateView.as_view(), name='todo-list'),
    path('todo-detail/<int:pk>/', TodoDetailView.as_view(), name='todo-detail')
]