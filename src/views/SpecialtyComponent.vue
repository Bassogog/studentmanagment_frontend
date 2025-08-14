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
          <h1 class="text-white">Liste des spécialités</h1>
          <button class="btn btn-success" @click="openNewSpecialtyModal">
            <i class="fas fa-book"></i>new
          </button>
        </div>

        <div class="table-responsive">
          <table id="specialtiesTable" class="display table table-striped" style="width: 100%">
            <thead>
              <tr>
                <th>#</th>
                <th>Nom</th>
                <th>Description</th>
                <th>Département</th>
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
      id="specialtyModal"
      tabindex="-1"
      aria-labelledby="specialtyModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <form @submit.prevent="submitSpecialty">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? 'Modifier spécialité' : 'Nouvelle spécialité' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Nom</label>
                <input v-model="specialtyForm.name" type="text" class="form-control" required />
              </div>
              <div class="mb-3">
                <label class="form-label">Description</label>
                <textarea
                  v-model="specialtyForm.description"
                  class="form-control"
                  required
                ></textarea>
              </div>
              <div class="mb-3">
                <label class="form-label">Département</label>
                <multiselect
                  v-model="specialtyForm.department"
                  :options="departments"
                  :searchable="true"
                  :close-on-select="true"
                  :clear-on-select="false"
                  :preserve-search="true"
                  placeholder="Choisir un département"
                  label="name"
                  track-by="id"
                  :allow-empty="false"
                  required
                />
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

import toastr from 'toastr';
import 'toastr/build/toastr.min.css';

import $ from 'jquery';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.min.css';

import FooterComponent from '../components/FooterComponent.vue';
import NavbarComponent from '../components/NavbarComponent.vue';
import SidebarComponent from '../components/SidebarComponent.vue';

export default {
  name: 'Specialty',
  components: { NavbarComponent, SidebarComponent, FooterComponent, Multiselect },
  data() {
    return {
      isSidebarOpen: false,
      isSidebarMobileVisible: false,
      windowWidth: window.innerWidth,
      isEditMode: false,
      modalInstance: null,
      specialtyForm: {
        id: null,
        name: '',
        description: '',
        department: null, // On stocke l'objet département ici
      },
      departments: [],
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
    this.fetchDepartments();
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

    fetchDepartments() {
      axios.get('http://localhost:8080/api/departments').then((res) => {
        this.departments = Array.isArray(res.data) ? res.data : [];
      });
    },
    initDataTable() {
      const vm = this;
      this.dt = $('#specialtiesTable').DataTable({
        ajax: {
          url: 'http://localhost:8080/api/specialties',
          dataSrc: '',
        },
        responsive: true,
        destroy: true,
        columnDefs: [{ targets: [4], orderable: false, searchable: false }],
        columns: [
          { data: 'id' },
          { data: 'name' },
          { data: 'description' },
          {
            data: 'department',
            render(dep) {
              return dep ? dep.name : '-';
            },
          },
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

      setTimeout(() => {
        if (vm.dt) {
          vm.dt.columns.adjust().responsive.recalc();
        }
      }, 300);
    },

    reloadTable() {
      if (this.dt) {
        this.dt.ajax.reload(null, false);
      }
    },

    bindTableActions() {
      const tableEl = $('#specialtiesTable');
      tableEl.on('click', '.btn-edit', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await this.fetchSpecialtyAndEdit(id);
      });
      tableEl.on('click', '.btn-delete', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.deleteSpecialty(id);
      });
    },

    unbindTableActions() {
      $('#specialtiesTable').off('click', '.btn-edit');
      $('#specialtiesTable').off('click', '.btn-delete');
    },

    openNewSpecialtyModal() {
      this.isEditMode = false;
      this.specialtyForm = { id: null, name: '', description: '', department: null };
      this.modalInstance = new Modal(document.getElementById('specialtyModal'));
      this.modalInstance.show();
    },

    async fetchSpecialtyAndEdit(id) {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/specialties/${id}`);
        this.isEditMode = true;
        // Trouver le département correspondant dans la liste
        const dep = this.departments.find((d) => d.id === (data.department?.id ?? null)) || null;
        this.specialtyForm = {
          id: data.id,
          name: data.name,
          description: data.description,
          department: dep,
        };
        this.modalInstance = new Modal(document.getElementById('specialtyModal'));
        this.modalInstance.show();
      } catch {
        toastr.error('Impossible de récupérer cette spécialité');
      }
    },

    async submitSpecialty() {
      try {
        const payload = {
          name: this.specialtyForm.name,
          description: this.specialtyForm.description,
          department: this.specialtyForm.department
            ? { id: this.specialtyForm.department.id }
            : null,
        };
        if (this.isEditMode) {
          await axios.put(
            `http://localhost:8080/api/specialties/${this.specialtyForm.id}`,
            payload,
          );
          toastr.success('Spécialité modifiée avec succès');
        } else {
          await axios.post('http://localhost:8080/api/specialties', payload);
          toastr.success('Spécialité ajoutée avec succès');
        }
        this.modalInstance?.hide();
        this.reloadTable();
      } catch (e) {
        toastr.error(this.isEditMode ? 'Erreur lors de la modification' : "Erreur lors de l'ajout");
      }
    },
    async deleteSpecialty(id) {
      if (!confirm('Supprimer cette spécialité ?')) return;
      try {
        await axios.delete(`http://localhost:8080/api/specialties/${id}`);
        toastr.success('Spécialité supprimée');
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
