import { createRouter, createWebHistory } from 'vue-router'
import { getToken } from '../utils/auth'
import OpsLayout from '../layouts/OpsLayout.vue'
import LoginView from '../views/LoginView.vue'
import AlertView from '../views/AlertView.vue'
import ConversionView from '../views/ConversionView.vue'
import PromotionView from '../views/PromotionView.vue'
import ApiClientView from '../views/ApiClientView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    { path: '/login', component: LoginView },
    {
      path: '/',
      component: OpsLayout,
      redirect: '/alerts',
      children: [
        { path: 'alerts', component: AlertView },
        { path: 'conversions', component: ConversionView },
        { path: 'promotions', component: PromotionView },
        { path: 'api-clients', component: ApiClientView }
      ]
    }
  ]
})

router.beforeEach((to) => {
  if (to.path !== '/login' && !getToken()) {
    return '/login'
  }
  if (to.path === '/login' && getToken()) {
    return '/alerts'
  }
  return true
})

export default router
