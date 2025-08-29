from rest_framework import generics
from rest_framework.response import Response
from rest_framework.decorators import api_view


from .models import Todo
from .serializer import TodoSerializer

class TodoListCreateView(generics.ListCreateAPIView):
    queryset = Todo.objects.all()
    serializer_class = TodoSerializer

class TodoDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Todo.objects.all()
    serializer_class = TodoSerializer

@api_view(['GET'])
def api_overview(request):
    api_urls={
        'List':'/todo-list/',
        'Detailed View':'/todo-detail/<int:id>/',
        'Create':'/todo-list/',
        'Update':'/todo-update/<int:id>/',
        'Delete':'/todo-delete/<int:id>/'
    }
    return Response(api_urls)
