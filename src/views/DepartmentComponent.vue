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
          <h1 class="text-white">Liste des départements</h1>
          <button class="btn btn-success" @click="openNewDepartmentModal">
            <i class="fas fa-book"></i>
          </button>
        </div>

        <div class="table-responsive">
          <table id="departmentsTable" class="display table table-striped" style="width: 100%">
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Description</th>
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
      id="departmentModal"
      tabindex="-1"
      aria-labelledby="departmentModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <form @submit.prevent="submitDepartment">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? 'Modifier département' : 'Nouveau département' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="departmentForm.name" type="text" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea
                  v-model="departmentForm.description"
                  class="form-control"
                  required
                ></textarea>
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
import 'datatables.net-responsive';
import 'datatables.net-responsive-dt/css/responsive.dataTables.css';

import $ from 'jquery';
import toastr from 'toastr';
import 'toastr/build/toastr.min.css';

import FooterComponent from '../components/FooterComponent.vue';
import NavbarComponent from '../components/NavbarComponent.vue';
import SidebarComponent from '../components/SidebarComponent.vue';

export default {
  name: 'Department',
  components: { NavbarComponent, SidebarComponent, FooterComponent },
  data() {
    return {
      isSidebarOpen: false,
      isSidebarMobileVisible: false,
      windowWidth: window.innerWidth,
      isEditMode: false,
      modalInstance: null,
      departmentForm: {
        id: null,
        name: '',
        description: '',
      },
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
    window.addEventListener('resize', this.handleResize);
    this.initDataTable();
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
    handleResize() {
      this.windowWidth = window.innerWidth;
      if (this.windowWidth >= 768) {
        this.isSidebarMobileVisible = false;
      }
    },
    toggleSidebarMobile() {
      this.isSidebarMobileVisible = !this.isSidebarMobileVisible;
    },

    initDataTable() {
      const vm = this;
      this.dt = $('#departmentsTable').DataTable({
        ajax: {
          url: 'http://localhost:8080/api/departments',
          dataSrc: '',
        },
        responsive: true,
        destroy: true,
        columnDefs: [{ targets: [3], orderable: false, searchable: false }],
        columns: [
          { data: 'id' },
          { data: 'name' },
          { data: 'description' },
          {
            data: null,
            render(row) {
              return `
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
        language: {
          url: 'https://cdn.datatables.net/plug-ins/1.13.6/i18n/fr-FR.json',
        },
      });

      this.$nextTick(() => {
        vm.dt.columns.adjust().responsive.recalc();
      });
    },

    reloadTable() {
      if (this.dt) {
        this.dt.ajax.reload(null, false);
      }
    },

    bindTableActions() {
      const tableEl = $('#departmentsTable');
      tableEl.on('click', '.btn-edit', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await this.fetchDepartmentAndEdit(id);
      });
      tableEl.on('click', '.btn-delete', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.deleteDepartment(id);
      });
    },

    unbindTableActions() {
      $('#departmentsTable').off('click', '.btn-edit');
      $('#departmentsTable').off('click', '.btn-delete');
    },

    openNewDepartmentModal() {
      this.isEditMode = false;
      this.departmentForm = { id: null, name: '', description: '' };
      this.modalInstance = new Modal(document.getElementById('departmentModal'));
      this.modalInstance.show();
    },

    async fetchDepartmentAndEdit(id) {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/departments/${id}`);
        this.isEditMode = true;
        this.departmentForm = { ...data };
        this.modalInstance = new Modal(document.getElementById('departmentModal'));
        this.modalInstance.show();
      } catch {
        toastr.error('Impossible de récupérer ce département');
      }
    },

    async submitDepartment() {
      try {
        if (this.isEditMode) {
          await axios.put(
            `http://localhost:8080/api/departments/${this.departmentForm.id}`,
            this.departmentForm,
          );
          toastr.success('Département modifié avec succès');
        } else {
          await axios.post('http://localhost:8080/api/departments', this.departmentForm);
          toastr.success('Département ajouté avec succès');
        }
        this.modalInstance?.hide();
        this.reloadTable();
      } catch (e) {
        toastr.error(this.isEditMode ? 'Erreur lors de la modification' : "Erreur lors de l'ajout");
      }
    },

    async deleteDepartment(id) {
      if (!confirm('Supprimer ce département ?')) return;
      try {
        await axios.delete(`http://localhost:8080/api/departments/${id}`);
        toastr.success('Département supprimé');
        this.reloadTable();
      } catch {
        toastr.error('Erreur lors de la suppression');
      }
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
.table-responsive {
  overflow-x: auto;
}
</style>
