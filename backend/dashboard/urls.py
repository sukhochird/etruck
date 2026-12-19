from django.urls import path
from rest_framework.routers import DefaultRouter

from . import views

router = DefaultRouter(trailing_slash=True)
router.include_root_view = False
router.register("categories", views.CategoryAdminViewSet, basename="admin-category")
router.register("brands", views.BrandAdminViewSet, basename="admin-brand")
router.register("products", views.ProductAdminViewSet, basename="admin-product")
router.register("orders", views.OrderAdminViewSet, basename="admin-order")

urlpatterns = [
    path("auth/login/", views.login),
    path("auth/logout/", views.LogoutView.as_view()),
    path("auth/me/", views.MeView.as_view()),
    path("stats/", views.StatsView.as_view()),
] + router.urls
