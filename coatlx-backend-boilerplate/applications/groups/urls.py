from django.urls import path
from . import views

app_name = 'groups_app'

urlpatterns = [
    path('groups/', views.GroupListView.as_view(), name='group-list'),
    path('groups/new/', views.GroupCreateView.as_view(), name='group-create'),
    path('groups/<int:pk>/edit/', views.GroupUpdateView.as_view(), name='group-update'),
    path('groups/<int:pk>/delete/', views.GroupDeleteView.as_view(), name='group-delete'),
]