from django.urls import path
from . import views
from django.contrib.auth.decorators import login_required


app_name = 'home_app'

urlpatterns = [
    path('',views.HomePageView.as_view(), name='index'),
    path('index_admin/',views.HomePageAdminView.as_view(), name='index_admin'),
    path('mixin/',views.TemplatePruebaMixin.as_view(), name='mixin'),     
      
]
