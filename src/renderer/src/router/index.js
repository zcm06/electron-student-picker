import { createRouter, createMemoryHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'picker',
    component: () => import('../views/PickerPage.vue')
  },
  {
    path: '/admin',
    name: 'admin',
    component: () => import('../views/AdminPage.vue')
  }
]

const router = createRouter({
  history: createMemoryHistory(),
  routes
})

export default router