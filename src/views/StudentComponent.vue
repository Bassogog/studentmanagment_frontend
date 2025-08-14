<template>
  <div>
    <!-- Bouton mobile -->
    <button class="toggle-btn" @click="toggleSidebarMobile">
      <i class="fas fa-bars"></i>
    </button>

    <NavbarComponent />

    <div class="d-flex">
      <SidebarComponent :isCollapsed="isSidebarOpen" :mobileVisible="isSidebarMobileVisible" />

      <main class="flex-grow-1 p-4 mt-5" :style="mainStyle">
        <div class="d-flex justify-content-between align-items-center mb-3">
          <h1 class="text-white">Liste des étudiants</h1>
          <button class="btn btn-success" @click="openNewStudentModal">
            <i class="fas fa-user-plus"></i>
          </button>
        </div>

        <div class="table-responsive">
          <table id="studentsTable" class="display table table-striped" style="width: 100%">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nom</th>
                <th>Prénom</th>
                <th>Date de naissance</th>
                <th>Photo</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              <!-- Rempli automatiquement par DataTables -->
            </tbody>
          </table>
        </div>
      </main>
    </div>

    <FooterComponent />

    <!-- Modal Bootstrap -->
    <div
      class="modal fade"
      id="studentModal"
      tabindex="-1"
      aria-labelledby="studentModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <form @submit.prevent="submitStudent">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? 'Modifier étudiant' : 'Nouvel étudiant' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Prénom</label>
                <input v-model="studentForm.firstName" type="text" class="form-control" required />
              </div>

              <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="studentForm.lastName" type="text" class="form-control" required />
              </div>

              <div class="mb-3">
                <label class="form-label">Date de naissance</label>
                <input v-model="studentForm.birth" type="date" class="form-control" required />
              </div>

              <div class="mb-3">
                <label class="form-label">Photo de profil</label>
                <input
                  type="file"
                  class="form-control"
                  accept="image/*"
                  @change="handlePhotoUpload"
                />
                <div v-if="photoPreview" class="mt-2">
                  <img
                    :src="photoPreview"
                    alt="Preview"
                    style="width: 80px; height: 80px; object-fit: cover; border-radius: 50%"
                  />
                </div>
              </div>
            </div>

            <div class="modal-footer">
              <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">
                Annuler
              </button>
              <button type="submit" class="btn btn-primary">
                {{ isEditMode ? 'Modifier' : 'Ajouter' }}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script>
import axios from 'axios';
import { Modal } from 'bootstrap';
import 'bootstrap/dist/js/bootstrap.bundle.min.js';

import 'datatables.net';
// import 'datatables.net-dt/css/jquery.dataTables.css';
import 'datatables.net-responsive';
import 'datatables.net-responsive-dt/css/responsive.dataTables.css';

import $ from 'jquery';
import toastr from 'toastr';
import 'toastr/build/toastr.min.css';

import FooterComponent from '../components/FooterComponent.vue';
import NavbarComponent from '../components/NavbarComponent.vue';
import SidebarComponent from '../components/SidebarComponent.vue';

export default {
  name: 'StudentList',
  components: { NavbarComponent, SidebarComponent, FooterComponent },
  data() {
    return {
      // UI
      isSidebarOpen: false,
      isSidebarMobileVisible: false,
      windowWidth: window.innerWidth,

      // Modal / formulaire
      isEditMode: false,
      modalInstance: null,
      photoPreview: null,

      // Form data
      studentForm: {
        id: null,
        firstName: '',
        lastName: '',
        birth: '',
        photo: null, // File
      },

      // DataTables
      dt: null,
    };
  },
  computed: {
    mainStyle() {
      if (this.windowWidth < 768) return {};
      return { marginLeft: this.isSidebarOpen ? '70px' : '200px' };
    },
  },
  mounted() {
    // responsive handlers
    window.addEventListener('resize', this.handleResize);

    // init DataTable (ajax live server)
    this.initDataTable();

    // délégation des évènements (action buttons dans DataTable)
    this.bindTableActions();
  },
  beforeUnmount() {
    window.removeEventListener('resize', this.handleResize);
    this.unbindTableActions();
    if (this.dt) {
      this.dt.destroy(true);
      this.dt = null;
    }
  },
  methods: {
    // ---------- UI ----------
    handleResize() {
      this.windowWidth = window.innerWidth;
      if (this.windowWidth >= 768) {
        this.isSidebarMobileVisible = false;
      }
    },
    toggleSidebarMobile() {
      this.isSidebarMobileVisible = !this.isSidebarMobileVisible;
    },

    // ---------- DataTables ----------
    initDataTable() {
      const vm = this;

      this.dt = $('#studentsTable').DataTable({
        ajax: {
          url: 'http://localhost:8080/api/students',
          dataSrc: '', // le backend renvoie un tableau JSON
        },
        responsive: true,
        destroy: true,
        columnDefs: [{ targets: [5], orderable: false, searchable: false }],
        columns: [
          { data: 'id' },
          { data: 'firstName' },
          { data: 'lastName' },
          { data: 'birth' },

          {
            data: 'profilePicturePath',
            render(data) {
              if (!data) return '<div class="no-photo">-</div>';
              return `<img src="http://localhost:8080/uploads/${data}" 
                 alt="Photo" class="student-photo" style="width: 20%; 
  height: 20%;"/>`;
            },
          },

          {
            data: null,
            render(row) {
              return `
                <button class="btn btn-sm btn-primary me-1 btn-show" data-id="${row.id}">
                  <i class="fas fa-eye"></i>
                </button>
                <button class="btn btn-sm btn-warning me-1 btn-edit" data-id="${row.id}">
                  <i class="fas fa-edit"></i>
                </button>
                <button class="btn btn-sm btn-danger btn-delete" data-id="${row.id}">
                  <i class="fas fa-trash"></i>
                </button>
              `;
            },
          },
        ],
        // petit plus UX
        language: {
          url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/fr-FR.json',
        },
      });

      // Garde une réf accessible si besoin
      this.$nextTick(() => {
        vm.dt.columns.adjust().responsive.recalc();
      });
    },

    reloadTable() {
      if (this.dt) {
        this.dt.ajax.reload(null, false); // false = rester sur la même page
      }
    },

    bindTableActions() {
      const tableEl = $('#studentsTable');

      tableEl.on('click', '.btn-show', (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.showStudent(id);
      });

      tableEl.on('click', '.btn-edit', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await this.fetchStudentAndEdit(id);
      });

      tableEl.on('click', '.btn-delete', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.deleteStudent(id);
      });
    },

    unbindTableActions() {
      $('#studentsTable').off('click', '.btn-show');
      $('#studentsTable').off('click', '.btn-edit');
      $('#studentsTable').off('click', '.btn-delete');
    },

    // ---------- CRUD ----------
    openNewStudentModal() {
      this.isEditMode = false;
      this.studentForm = { id: null, firstName: '', lastName: '', birth: '', photo: null };
      this.photoPreview = null;
      this.modalInstance = new Modal(document.getElementById('studentModal'));
      this.modalInstance.show();
    },

    async fetchStudentAndEdit(id) {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/students/${id}`);
        this.isEditMode = true;
        this.studentForm = { ...data, photo: null }; // on n'a pas le fichier, juste le path côté backend
        this.photoPreview = data.profilePicturePath
          ? `http://localhost:8080/uploads/${data.profilePicturePath}`
          : null;
        this.modalInstance = new Modal(document.getElementById('studentModal'));
        this.modalInstance.show();
      } catch {
        toastr.error('Impossible de récupérer cet étudiant');
      }
    },

    handlePhotoUpload(event) {
      const file = event.target.files[0];
      this.studentForm.photo = file || null;
      if (file) {
        const reader = new FileReader();
        reader.onload = (e) => (this.photoPreview = e.target.result);
        reader.readAsDataURL(file);
      } else {
        this.photoPreview = null;
      }
    },

    async submitStudent() {
      try {
        const formData = new FormData();
        formData.append('firstName', this.studentForm.firstName);
        formData.append('lastName', this.studentForm.lastName);
        formData.append('birth', this.studentForm.birth);
        if (this.studentForm.photo) formData.append('photo', this.studentForm.photo);

        if (this.isEditMode) {
          await axios.put(`http://localhost:8080/api/students/${this.studentForm.id}`, formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          toastr.success('Étudiant modifié avec succès');
        } else {
          await axios.post('http://localhost:8080/api/students/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });
          toastr.success('Étudiant ajouté avec succès');
        }

        this.modalInstance?.hide();
        this.reloadTable();
      } catch (e) {
        toastr.error(this.isEditMode ? 'Erreur lors de la modification' : "Erreur lors de l'ajout");
      }
    },

    async deleteStudent(id) {
      if (!confirm('Supprimer cet étudiant ?')) return;
      try {
        await axios.delete(`http://localhost:8080/api/students/${id}`);
        toastr.success('Étudiant supprimé');
        this.reloadTable();
      } catch {
        toastr.error('Erreur lors de la suppression');
      }
    },

    showStudent(id) {
      alert(`Afficher l'étudiant ID: ${id}`);
    },
  },
};
</script>

<style scoped>
.toggle-btn {
  position: fixed;
  top: 5px;
  left: 10%;
  z-index: 1200;
  background: #fffbe2;
  color: #080808;
  border: none;
  padding: 8px 12px;
  border-radius: 4px;
  cursor: pointer;
}
/* @media (min-width: 768px) {
  .toggle-btn {
    display: none !important;
  }
} */
.table-responsive {
  overflow-x: auto;
}
</style>
