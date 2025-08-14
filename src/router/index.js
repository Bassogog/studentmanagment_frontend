import { createRouter, createWebHistory } from 'vue-router';
import DepartmentComponent from '../views/DepartmentComponent.vue';
import EnrollmentComponent from '../views/EnrollmentComponent.vue';
import LevelComponent from '../views/LevelComponent.vue';
import SpecialtyComponent from '../views/SpecialtyComponent.vue';
import StudentComponent from '../views/StudentComponent.vue';

const routes = [
  {
    path: '/student',
    name: 'Student',
    component: StudentComponent,
  },
  {
    path: '/specialty',
    name: 'Specialty',
    component: SpecialtyComponent,
  },
  {
    path: '/department',
    name: 'Department',
    component: DepartmentComponent,
  },
  {
    path: '/level',
    name: 'Level',
    component: LevelComponent,
  },
  {
    path: '/enrollment',
    name: 'Enrollment',
    component: EnrollmentComponent,
  },
  // ... autres routes
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
