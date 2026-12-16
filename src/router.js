import { createRouter, createWebHistory } from 'vue-router'
import LayoutA from './views/LayoutA.vue'
import LayoutB from './views/LayoutB.vue'
import PageA1 from './views/PageA1.vue'
import PageB1 from './views/PageB1.vue'

const routes = [
  {
    path: '/a/:pa',
    component: LayoutA,
    children: [
      { path: 'a1', name: 'a1', component: PageA1 },
    ],
  },
  {
    path: '/b/:pb',
    component: LayoutB,
    children: [
      { path: 'b1', name: 'b1', component: PageB1 },
    ],
  },
  { path: '/', redirect: '/a/1/a1' },
]

export default createRouter({
  history: createWebHistory(),
  routes,
})
