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
          <h1 class="text-white">Liste des inscriptions</h1>
          <button class="btn btn-success" @click="openNewEnrollmentModal">
            <i class="fas fa-plus"></i> Nouvelle inscription
          </button>
        </div>
        <div class="table-responsive">
          <table id="enrollmentsTable" class="display table table-striped" style="width: 100%">
            <thead>
              <tr>
                <th>#</th>
                <th>Étudiant</th>
                <th>Niveau</th>
                <th>Spécialité</th>
                <th>Date début</th>
                <th>Date fin</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody></tbody>
          </table>
        </div>
      </main>
    </div>
    <FooterComponent />

    <!-- Modal -->
    <div
      class="modal fade"
      id="enrollmentModal"
      tabindex="-1"
      aria-labelledby="enrollmentModalLabel"
      aria-hidden="true"
    >
      <div class="modal-dialog">
        <form @submit.prevent="submitEnrollment">
          <div class="modal-content">
            <div class="modal-header">
              <h5 class="modal-title">
                {{ isEditMode ? 'Modifier inscription' : 'Nouvelle inscription' }}
              </h5>
              <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
            </div>
            <div class="modal-body">
              <div class="mb-3">
                <label class="form-label">Étudiant</label>
                <multiselect
                  v-model="enrollmentForm.student"
                  :options="students"
                  :custom-label="studentLabel"
                  track-by="id"
                  placeholder="Choisir un étudiant"
                  :searchable="true"
                  :allow-empty="false"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Niveau</label>
                <multiselect
                  v-model="enrollmentForm.level"
                  :options="levels"
                  label="description"
                  track-by="id"
                  placeholder="Choisir un niveau"
                  :searchable="true"
                  :allow-empty="false"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Spécialité</label>
                <multiselect
                  v-model="enrollmentForm.specialty"
                  :options="specialties"
                  label="name"
                  track-by="id"
                  placeholder="Choisir une spécialité"
                  :searchable="true"
                  :allow-empty="false"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Date début</label>
                <input
                  v-model="enrollmentForm.startDate"
                  type="date"
                  class="form-control"
                  required
                />
              </div>
              <div class="mb-3">
                <label class="form-label">Date fin</label>
                <input v-model="enrollmentForm.endDate" type="date" class="form-control" />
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
import 'datatables.net';
import 'datatables.net-responsive';
import 'datatables.net-responsive-dt/css/responsive.dataTables.css';
import $ from 'jquery';
import toastr from 'toastr';
import 'toastr/build/toastr.min.css';
import Multiselect from 'vue-multiselect';
import 'vue-multiselect/dist/vue-multiselect.min.css';

import FooterComponent from '../components/FooterComponent.vue';
import NavbarComponent from '../components/NavbarComponent.vue';
import SidebarComponent from '../components/SidebarComponent.vue';

export default {
  name: 'Enrollment',
  components: { NavbarComponent, SidebarComponent, FooterComponent, Multiselect },
  data() {
    return {
      isSidebarOpen: false,
      isSidebarMobileVisible: false,
      windowWidth: window.innerWidth,
      isEditMode: false,
      modalInstance: null,
      enrollmentForm: {
        id: null,
        student: null,
        level: null,
        specialty: null,
        startDate: '',
        endDate: '',
      },
      students: [],
      levels: [],
      specialties: [],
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
    this.fetchStudents();
    this.fetchLevels();
    this.fetchSpecialties();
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
    fetchStudents() {
      axios.get('http://localhost:8080/api/students').then((res) => {
        this.students = Array.isArray(res.data) ? res.data : [];
      });
    },
    studentLabel(option) {
      // Gère le cas où l'étudiant n'a pas de prénom/nom
      if (!option) return '';
      return (option.firstName || '') + ' ' + (option.lastName || '');
    },
    fetchLevels() {
      axios.get('http://localhost:8080/api/levels').then((res) => {
        this.levels = Array.isArray(res.data) ? res.data : [];
      });
    },
    fetchSpecialties() {
      axios.get('http://localhost:8080/api/specialties').then((res) => {
        this.specialties = Array.isArray(res.data) ? res.data : [];
      });
    },
    initDataTable() {
      const vm = this;
      this.dt = $('#enrollmentsTable').DataTable({
        ajax: {
          url: 'http://localhost:8080/api/enrollments',
          dataSrc: function (json) {
            // Ajoute les clés manquantes si besoin
            return json.map((e) => ({
              ...e,
              level: e.level || null,
              specialty: e.specialty || null,
            }));
          },
        },
        responsive: true,
        destroy: true,
        columnDefs: [{ targets: [6], orderable: false, searchable: false }],
        columns: [
          { data: 'id' },
          {
            data: 'student',
            render: function (s) {
              if (!s) return '-';
              if (s.name) return s.name;
              if (s.firstName || s.lastName) return (s.firstName || '') + ' ' + (s.lastName || '');
              return '-';
            },
          },
          {
            data: 'level',
            render: function (l) {
              if (!l) return '-';
              if (l.description) return l.description;
              if (l.name) return l.name;
              return '-';
            },
          },
          {
            data: 'specialty',
            render: function (sp) {
              if (!sp) return '-';
              if (sp.name) return sp.name;
              if (sp.description) return sp.description;
              return '-';
            },
          },
          { data: 'startDate' },
          { data: 'endDate' },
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
      const tableEl = $('#enrollmentsTable');
      tableEl.on('click', '.btn-edit', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        await this.fetchEnrollmentAndEdit(id);
      });
      tableEl.on('click', '.btn-delete', async (e) => {
        const id = e.currentTarget.getAttribute('data-id');
        this.deleteEnrollment(id);
      });
    },
    unbindTableActions() {
      $('#enrollmentsTable').off('click', '.btn-edit');
      $('#enrollmentsTable').off('click', '.btn-delete');
    },
    openNewEnrollmentModal() {
      this.isEditMode = false;
      this.enrollmentForm = {
        id: null,
        student: null,
        level: null,
        specialty: null,
        startDate: '',
        endDate: '',
      };
      this.modalInstance = new Modal(document.getElementById('enrollmentModal'));
      this.modalInstance.show();
    },
    async fetchEnrollmentAndEdit(id) {
      try {
        const { data } = await axios.get(`http://localhost:8080/api/enrollments/${id}`);
        this.isEditMode = true;
        // Associer les objets complets pour vue-multiselect
        const student = this.students.find((s) => s.id === (data.student?.id ?? null)) || null;
        const level = this.levels.find((l) => l.id === (data.level?.id ?? null)) || null;
        const specialty =
          this.specialties.find((sp) => sp.id === (data.specialty?.id ?? null)) || null;
        this.enrollmentForm = {
          id: data.id,
          student,
          level,
          specialty,
          startDate: data.startDate,
          endDate: data.endDate,
        };
        this.modalInstance = new Modal(document.getElementById('enrollmentModal'));
        this.modalInstance.show();
      } catch {
        toastr.error('Impossible de récupérer cette inscription');
      }
    },
    async submitEnrollment() {
      try {
        const payload = {
          student: this.enrollmentForm.student ? { id: this.enrollmentForm.student.id } : null,
          level: this.enrollmentForm.level ? { id: this.enrollmentForm.level.id } : null,
          specialty: this.enrollmentForm.specialty
            ? { id: this.enrollmentForm.specialty.id }
            : null,
          startDate: this.enrollmentForm.startDate,
          endDate: this.enrollmentForm.endDate,
        };
        if (this.isEditMode) {
          await axios.put(
            `http://localhost:8080/api/enrollments/${this.enrollmentForm.id}`,
            payload,
          );
          toastr.success('Inscription modifiée avec succès');
        } else {
          await axios.post('http://localhost:8080/api/enrollments', payload);
          toastr.success('Inscription ajoutée avec succès');
        }
        this.modalInstance?.hide();
        this.reloadTable();
      } catch (e) {
        toastr.error(this.isEditMode ? 'Erreur lors de la modification' : "Erreur lors de l'ajout");
      }
    },
    async deleteEnrollment(id) {
      if (!confirm('Supprimer cette inscription ?')) return;
      try {
        await axios.delete(`http://localhost:8080/api/enrollments/${id}`);
        toastr.success('Inscription supprimée');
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
