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
          <h1 class="text-white">Liste des niveaux</h1>
          <button class="btn btn-success" @click="openNewLevelModal">
            <i class="fas fa-plus"></i> Nouveau niveau
          </button>
        </div>

        <div class="table-responsive">
          <table id="levelsTable" class="display table table-striped" style="width: 100%">
            <thead>
              <tr>
                <th>#</th>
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
      id="levelModal"
      tabindex="-1"
      aria-labelledby="levelModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <form @submit.prevent="submitLevel">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? 'Modifier niveau' : 'Nouveau niveau' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>

            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Description</label>
                <input v-model="levelForm.description" type="text" class="form-control" required />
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

import FooterComponent from '../components/FooterComponent.vue';
import NavbarComponent from '../components/NavbarComponent.vue';
import SidebarComponent from '../components/SidebarComponent.vue';

export default {
  name: 'Level',
  components: { NavbarComponent, SidebarComponent, FooterComponent },
  data() {
    return {
      isSidebarOpen: false,
      isSidebarMobileVisible: false,
      windowWidth: window.innerWidth,
      isEditMode: false,
      modalInstance: null,
      levelForm: {
        id: null,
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
      this.dt = $('#levelsTable').DataTable({
        ajax: {
          url: 'http://localhost:8080/api/levels',
          dataSrc: '',
        },
        responsive: true,
        destroy: true,
        columnDefs: [{ targets: [2], orderable: false, searchable: false }],
        columns: [
          { data: 'id' },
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
      const tableEl = $('#levelsTable');
      tableEl.on('click', '.btn-edit', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await this.fetchLevelAndEdit(id);
      });
      tableEl.on('click', '.btn-delete', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.deleteLevel(id);
      });
    },

    unbindTableActions() {
      $('#levelsTable').off('click', '.btn-edit');
      $('#levelsTable').off('click', '.btn-delete');
    },

    openNewLevelModal() {
      this.isEditMode = false;
      this.levelForm = { id: null, description: '' };
      this.modalInstance = new Modal(document.getElementById('levelModal'));
      this.modalInstance.show();
    },

    async fetchLevelAndEdit(id) {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/levels/${id}`);
        this.isEditMode = true;
        this.levelForm = { id: data.id, description: data.description };
        this.modalInstance = new Modal(document.getElementById('levelModal'));
        this.modalInstance.show();
      } catch {
        toastr.error('Impossible de récupérer ce niveau');
      }
    },

    async submitLevel() {
      try {
        if (this.isEditMode) {
          await axios.put(`http://localhost:8080/api/levels/${this.levelForm.id}`, this.levelForm);
          toastr.success('Niveau modifié avec succès');
        } else {
          await axios.post('http://localhost:8080/api/levels', this.levelForm);
          toastr.success('Niveau ajouté avec succès');
        }
        this.modalInstance?.hide();
        this.reloadTable();
      } catch (e) {
        toastr.error(this.isEditMode ? 'Erreur lors de la modification' : "Erreur lors de l'ajout");
      }
    },

    async deleteLevel(id) {
      if (!confirm('Supprimer ce niveau ?')) return;
      try {
        await axios.delete(`http://localhost:8080/api/levels/${id}`);
        toastr.success('Niveau supprimé');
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
