<template>
  <div class="app-layout d-flex">
    <!-- Sidebar -->
    <nav :class="['sidebar bg-white p-3', { 'd-none': !sidebarVisible && isMobile }]">
      <h5 class="fw-bold mb-4">Menu</h5>
      <ul class="nav flex-column">
        <li class="nav-item">
          <a href="#" class="nav-link text-dark">🏠 Dashboard</a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-dark">📚 Students</a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-dark">📜 Courses</a>
        </li>
        <li class="nav-item">
          <a href="#" class="nav-link text-dark">👨‍🏫 Teachers</a>
        </li>
      </ul>
    </nav>

    <!-- Main content -->
    <div class="main-content flex-grow-1">
      <!-- Navbar -->
      <nav class="navbar navbar-expand-lg" :style="{ backgroundColor: '#FFD700' }">
        <div class="container-fluid">
          <button class="btn btn-outline-dark d-lg-none" @click="toggleSidebar">☰</button>
          <!-- <span class="navbar-brand fw-bold">Student Management</span> -->
        </div>
      </nav>

      <!-- Page Content -->
      <div class="p-4 text-white">
        <slot />
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'AppLayout',
  data() {
    return {
      sidebarVisible: false,
      isMobile: false,
    };
  },
  mounted() {
    this.checkMobile();
    window.addEventListener('resize', this.checkMobile);
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.checkMobile);
  },
  methods: {
    toggleSidebar() {
      this.sidebarVisible = !this.sidebarVisible;
    },
    checkMobile() {
      this.isMobile = window.innerWidth < 992;
      if (!this.isMobile) {
        this.sidebarVisible = true;
      }
    },
  },
};
</script>

<style scoped>
.app-layout {
  min-height: 100vh;
  background-color: #000000; /* Fond noir */
}

.sidebar {
  width: 250px;
  min-height: 100vh;
  transition: transform 0.3s ease;
}

@media (max-width: 991px) {
  .sidebar {
    position: fixed;
    top: 0;
    left: 0;
    z-index: 1050;
    transform: translateX(-100%);
  }
  .sidebar.d-none {
    transform: translateX(-100%);
  }
  .sidebar:not(.d-none) {
    transform: translateX(0);
  }
}
</style>
