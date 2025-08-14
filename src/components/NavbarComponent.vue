<template>
  <header class="navbar">
    <div class="navbar-actions">
      <a href="#" title="Profil"><i class="fas fa-user"></i></a>
      <a href="#" title="Déconnexion"><i class="fas fa-sign-out-alt"></i></a>
    </div>
  </header>
</template>

<style scoped>
.navbar {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  width: 100%;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #111111;
  color: #fff;
  margin: 0;
  padding: 0.5rem 1rem;
  z-index: 1000;
}
.navbar-title {
  font-weight: bold;
  font-size: 1.2rem;
}
.navbar-actions {
  display: flex;
  align-items: center;
  margin-left: auto;
}
.navbar-actions a {
  color: #fff;
  margin-left: 1.5rem;
  text-decoration: none;
  font-size: 1.3rem;
  transition: color 0.2s;
}
.navbar-actions a:hover {
  color: #e0c800;
}
</style>
