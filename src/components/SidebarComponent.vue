<template>
  <nav
    class="sidebar-container bg-light border-end d-flex flex-column"
    :class="{ collapsed: isCollapsed, 'show-mobile': mobileVisible }"
    :style="{ width: sidebarWidth }"
  >
    <div class="sidebar-inner flex-grow-1">
      <ul class="nav flex-column mt-4">
        <li v-for="menu in menuRoutes" :key="menu.id" class="nav-item mb-2">
          <router-link
            :to="menu.path"
            class="nav-link d-flex align-items-center"
            :class="{ 'justify-content-center': isCollapsed, active: $route.path === menu.path }"
          >
            <i :class="menu.icon"></i>
            <span v-if="!isCollapsed" class="ms-2">{{ menu.label }}</span>
          </router-link>
        </li>
      </ul>
    </div>
  </nav>
</template>

<script setup>
import { computed, defineProps } from 'vue';

const props = defineProps({
  isCollapsed: { type: Boolean, default: false },
  mobileVisible: { type: Boolean, default: false },
});

const sidebarWidth = computed(() => (props.isCollapsed ? '70px' : '200px'));

const menuRoutes = [
  { id: 'level', path: '/level', label: 'level', icon: 'fas fa-home' },
  { id: 'students', path: '/students', label: 'students', icon: 'fas fa-user-graduate' },
  { id: 'specialty', path: '/specialty', label: 'Specialty', icon: 'fas fa-book' },
  { id: 'department', path: '/department', label: 'Department', icon: 'fas fa-cog' },
  { id: 'enrollment', path: '/enrollment', label: 'Enrollment', icon: 'fas fa-user-plus' }, // Changement d'ID
];
</script>

<style scoped>
.sidebar-container {
  position: fixed;
  left: 0;
  top: 50px;
  bottom: 0;
  transition: width 0.3s;
  height: calc(100% - 70px);
  z-index: 1000;
  overflow-y: auto;
  overflow-x: hidden;
}
.collapsed {
  width: 70px !important;
}
@media (max-width: 767.98px) {
  .sidebar-container {
    transform: translateX(-100%);
    width: 200px;
    left: -200px;
    top: 56px;
    height: 100vh;
    z-index: 1050;
    transition: left 0.3s;
  }
  .sidebar-container.show-mobile {
    transform: translateX(0);
    left: 0;
  }
}
</style>
