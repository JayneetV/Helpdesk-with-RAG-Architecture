from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from .views import TicketViewSet, ArticleViewSet, AuthLoginView, AuthRegisterView, ChatView

router = DefaultRouter()
router.register(r'tickets', TicketViewSet)
router.register(r'articles', ArticleViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('auth/login/', AuthLoginView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    path('auth/register/', AuthRegisterView.as_view(), name='register'),
    path('chat/', ChatView.as_view(), name='chat'),
]
