<template>
  <q-page class="bg-grey-3">
    <div class="row justify-between q-mt-md">
      <q-input
        v-model="filter"
        icon="search"
        :label="t('actions.search')"
        class="col-3 q-ml-md"
        rounded
        filled
        bg-color="white"
        color="green"
      />
      <div class="row q-ml-auto q-mr-sm q-gutter-md">
        <BtnModel
          outline
          shape="normal"
          flat
          class="bg-green-1 text-green-9"
          padding="10px 24px"
          color="green-7"
          @click="createCompanyDrawer = true"
        >
          <q-icon
            name="add"
            color="white"
            class="bg-green-9 rounded-borders q-pa-xs"
          />
          <div class="text q-ml-sm">
            {{ t("actions.New company") }}
          </div></BtnModel
        >
        <BtnModel
          icon="download"
          round
          class="self-center"
          color="green-5"
          @click="downloadcompanylist"
          outline
        >
          <q-tooltip anchor="bottom middle" self="top middle">{{
            t("actions.Download company list")
          }}</q-tooltip>
        </BtnModel>
      </div>
      <q-card class="q-mr-md" flat bordered style="width: 250px">
        <div class="row justify-between q-pa-sm">
          <q-badge
            :label="companyTable?.filteredSortedRows.length ?? rows.length"
            color="black"
            rounded
          />
          <BtnModel
            icon="tune"
            color="grey-7"
            round
            outline
            @click="openFilterDrawer = true"
          >
          </BtnModel>
          <BtnModel
            round
            icon="sync"
            color="grey-8"
            outline
            @click="resetView"
          />
        </div>
      </q-card>
    </div>
    <div class="q-pa-md">
      <q-table
        class="companyTable"
        ref="companyTable"
        v-model:pagination="pagination"
        table-header-class="bg-grey-4"
        :rows="rows"
        :columns="columns"
        row-key="id"
        :filter="filter"
        :visible-columns="visibleColumns"
        :loading="loading"
        hide-bottom
        @row-click="selectCompany"
      >
        <template #body-cell-avatar="props">
          <q-td :props="props">
            <q-avatar
              icon="business"
              outline
              size="30px"
              style="border: 2px solid black"
            />
          </q-td>
        </template>
        <template #body-cell="cell">
          <q-td :props="cell">
            <span class="text-body1">{{ cell.value }}</span>
          </q-td>
        </template>
        <template #header-cell="header">
          <q-th :props="header">
            <span class="text-body1 text-weight-medium">{{
              header.col.label
            }}</span>
          </q-th>
        </template>
      </q-table>

      <div class="row justify-between q-my-md">
        <div class="q-gutter-sm">
          <BtnModel
            shape="normal"
            label="<<"
            :disable="pagination.page <= 1"
            @click="pagination.page = 1"
          />
          <BtnModel
            shape="normal"
            label="<"
            :disable="pagination.page <= 1"
            @click="pagination.page--"
          />
          <BtnModel
            shape="normal"
            color="black"
            v-for="i in pagesNumber"
            :key="i"
            :label="String(i)"
            @click="pagination.page = i"
          />

          <BtnModel
            shape="normal"
            label=">"
            :disable="pagination.page >= pagesNumber"
            @click="pagination.page++"
          />
          <BtnModel
            shape="normal"
            label=">>"
            :disable="pagination.page >= pagesNumber"
            @click="pagination.page = pagesNumber"
          />
        </div>
        <div class="row items-center q-gutter-md q-mr-lg no-wrap">
          <div class="text-body2">
            {{
              t("personTable.currentRows", {
                start: (pagination.page - 1) * pagination.rowsPerPage + 1,
                end: Math.min(
                  pagination.page * pagination.rowsPerPage,
                  companyTable?.filteredSortedRows.length ?? rows.length,
                ),
              })
            }}{{ " of" }}
          </div>
          <q-badge :label="rows.length" color="black" rounded />
        </div>
      </div>
      <!-- class="companyTable"CSS-Klasse
      v-model:pagination="pagination"Synchronisiert Seitenzahl
       ref="companyTable"Ermöglicht Zugriff auf Tabele
        row-key="id"Identifiziert jede Zeile 
        visible-columns: welche Spalten sichtbar ist
      filter="filter" Filtert Zeilen
      "rows" Zeigt die Rows 
      "columns" zeigtSpalten. 
      loading="loading"Zeigt Ladezustand. 
      hide-bottom Blendet dieFußliste Tabelle aus. -->
    </div>
    <DrawerModel v-model="createCompanyDrawer" expandable>
      <div class="column q-pa-md full-height">
        <div class="row justify-between"></div>
        <div class="text-h5 text-center">
          {{ t("actions.Create new company") }}
        </div>
        <div class="row justify-between q-mt-md">
          <q-avatar icon="business" style="border: 2 6px" />
          <InputModel
            v-model="companyName"
            :rule-names="['required', 'startwithtext']"
            class="q-col-4"
            :label="t('actions.Company name')"
            color="green"
            variant="borderless"
            rounded
            filled
            bg-color="white"
          />
        </div>
        <div class="row justify-between">
          <BtnModel
            label="information"
            flat
            outline
            @click="scrollToCompanySection(informationSection)"
          />
          <BtnModel
            :label="t('company.Contact')"
            flat
            outline
            @click="scrollToCompanySection(contactSection)"
          />
          <BtnModel
            :label="t('company.Employee')"
            flat
            outline
            @click="scrollToCompanySection(employeeSection)"
          />
        </div>
        <div class="col scroll q-mt-md">
          <q-expansion-item
            label="Information"
            header-class="text-weight-medium text-h6"
            class="q-mt-sm"
          >
            <section ref="informationSection">
              <q-card class="q-pa-md bg-grey-3 items-center q-mt-md">
                <q-card-section>
                  <div class="justify-center q-gutter-md">
                    <SelectModel
                      icon="category"
                      v-model="companyIndustry"
                      outliend
                      :label="t('person.industry')"
                      :options="industryOption"
                      use-input
                      bg-color="white"
                      @filter="filterIndustry"
                    />
                    <select-model
                      v-model="companyCountry"
                      :label="t('person.country')"
                      :options="companyCountryOptions"
                      option-label="country"
                      option-value="country"
                      use-input
                      :input-debounce="0"
                      bg-color="white"
                      @filter="filterCompanyCountry"
                    />
                    <select-model
                      v-model="companyCity"
                      :label="t('person.city')"
                      :options="companyCityOptions"
                      :disable="!companyCountry"
                      bg-color="white"
                      use-input
                      :input-debounce="0"
                      @filter="filterCompanyCity"
                    />
                  </div>
                </q-card-section>
              </q-card>
            </section>
          </q-expansion-item>
          <q-expansion-item
            label="contact"
            header-class="text-weight-medium text-h6"
            class="q-mt-sm"
          >
            <section ref="contactSection">
              <q-card class="bg-grey-3 q-mt-md">
                <q-card-section>
                  <div class="justify-center q-gutter-md">
                    <input-model
                      v-model="companyPhone"
                      :label="t('person.phone')"
                      :rule-names="['phone']"
                      bg-color="white"
                    />
                    <input-model
                      v-model="companyEmail"
                      :label="t('person.email')"
                      :rule-names="['email']"
                      bg-color="white"
                    />
                    <input-model
                      v-model="companyWebsite"
                      label="Website"
                      :rule-names="['website']"
                      bg-color="white"
                    />
                  </div>
                </q-card-section>
              </q-card>
            </section>
          </q-expansion-item>
          <q-expansion-item
            label="Employee"
            header-class="text-weight-medium text-h6"
          >
            <section ref="employeeSection">
              <q-card class="q-mt-md">
                <q-card-section>
                  <div class="row justify-center">
                    <BtnModel to="/PersonForm">
                      <q-icon name="add" color="green" class="q-mr-sm" />
                      <span>Add Person</span>
                    </BtnModel>
                  </div>
                </q-card-section>
              </q-card>
            </section>
          </q-expansion-item>
        </div>
        <div class="col-auto">
          <div class="row justify-between q-pa-md">
            <q-checkbox
              v-model="createMore"
              :label="t('actions.Create more')"
            />
            <BtnModel
              icon="save"
              :label="t('actions.Save')"
              color="green"
              @click="savecompany"
            />
          </div>
        </div>
      </div>
    </DrawerModel>
    <DrawerModel v-model="openFilterDrawer">
      <div class="column q-pa-md full-height">
        <div class="text-h5 text-center">{{ t("actions.View") }}</div>
        <div class="col-auto justify-center q-gutter-lg">
          <BtnModel
            label="filter"
            flat
            outline
            @click="activeDrawerTab = 'filter'"
          />
          <BtnModel
            :label="t('actions.Column')"
            flat
            outline
            @click="activeDrawerTab = 'column'"
          />
        </div>
        <div class="col scroll">
          <div v-if="activeDrawerTab === 'column'">
            <InputModel
              v-model="myFilter"
              :label="t('actions.My View')"
              icon="tune"
            />
            <q-list style="min-width: min(200px, 30vw)">
              <q-item v-for="column in columns" :key="column.name" dense>
                <q-item-section>
                  <q-checkbox
                    color="green"
                    v-model="visibleColumns"
                    :val="column.name"
                    :label="column.label"
                  >
                  </q-checkbox>
                </q-item-section>
              </q-item>
            </q-list>
          </div>
          <div v-if="activeDrawerTab === 'filter'"></div>
        </div>
        <div class="col-auto">
          <div class="row justify-center q-gutter-lg">
            <BtnModel
              :label="t('actions.Reset view')"
              icon="refresh"
              @click="resetView"
            />
            <BtnModel
              :label="t('actions.Save my view')"
              color="green"
              icon="save"
            />
          </div>
        </div>
      </div>
    </DrawerModel>
    <DrawerModel v-model="showCompanyDrawer" expandable>
      <div class="row justify-between q-pa-md">
        <div class="q-pa-sm">
          <q-toggle
            v-model="showAll"
            :label="t('actions.show all fields')"
            class="text-weight-medium q-mb-md"
            color="green"
          />
        </div>

        <div v-if="selectedCompany" class="full-width">
          <div class="row q-gutter-md">
            <q-avatar size="60px" color="white" style="border: 2px solid black">
              <q-icon name="business" size="45px" color="black" />
            </q-avatar>
            <div class="column">
              <div class="text-h7">{{ t("actions.Company") }}</div>
              <div class="text-h5">
                {{ selectedCompany.companyName }}
              </div>
            </div>
            <div class="row justify-end q-ml-auto">
              <div class="row">
                <BtnModel icon="o_edit" flat color="green" @click="openEdit">
                  <q-tooltip
                    anchor="bottom middle"
                    self="top middle"
                    :offset="[0, 8]"
                  >
                    Edit Company
                  </q-tooltip>
                </BtnModel>
                <BtnModel icon="more_vert" flat round color="green">
                  <q-menu>
                    <BtnModel
                      icon="o_delete"
                      :label="t('actions.Delete')"
                      flat
                      color="red"
                      @click="deleteCompanyDialog = true"
                    />
                  </q-menu>
                </BtnModel>
              </div>
            </div>
          </div>
          <q-card
            v-if="filledFields.length"
            flat
            bordered
            class="q-pa-md q-mt-md"
          >
            <div v-for="key in filledFields" :key="key" class="q-mt-md">
              <div class="row">
                <q-icon :name="fieldIcons[key]" size="35px" class="q-mr-md" />
                <div class="column">
                  <div class="text-weight-medium">{{ t(`person.${key}`) }}</div>
                  <div>{{ selectedCompany[key] }}</div>
                </div>
              </div>
            </div>
          </q-card>

          <q-card
            v-if="showAll && emptyFields.length"
            flat
            bordered
            class="q-pa-md q-mt-md"
          >
            <div v-for="key in emptyFields" :key="key" class="q-mt-md">
              <div class="row">
                <q-icon :name="fieldIcons[key]" size="35px" class="q-mr-md" />
                <div class="column">
                  <div class="text-weight-medium">{{ t(`person.${key}`) }}</div>
                  <div>No entries available</div>
                </div>
              </div>
            </div>
          </q-card>
          <q-card class="q-mt-md">
            <q-expansion-item
              :label="t('actions.Employees in company')"
              header-class="text-weight-medium"
              @show="employeeList"
            >
              <q-list v-if="selectedCompany?.employees?.length" separator>
                <q-item
                  v-for="person in selectedCompany.employees"
                  :key="person.id"
                >
                  <div class="row full-width">
                    <q-item-section side class="q-pr-sm">
                      <q-avatar size="40px" style="border: 2px solid black">
                        <div class="q-pa-sm" style="font-size: 14px">
                          {{ person.firstName[0] }}{{ person.lastName[0] }}
                        </div></q-avatar
                      >
                    </q-item-section>
                    <div class="column">
                      <q-item-section>
                        <div class="text-body1">
                          {{ person.firstName }} {{ person.lastName }}
                        </div>
                      </q-item-section>
                      <q-item-section>
                        <div class="text-body2" style="color: green">
                          {{ person.email }}
                        </div>
                      </q-item-section>
                    </div>
                    <q-item-section side class="q-ml-auto"> </q-item-section>
                  </div>
                </q-item>
                <q-item>
                  <div class="row full-width justify-end">
                    <q-badge
                      :label="selectedCompany.employees.length + ' record'"
                      text-color="black"
                      style="font-size: 16px"
                      color="white"
                    />
                  </div>
                </q-item>
              </q-list>
            </q-expansion-item>
          </q-card>
        </div>
      </div>
    </DrawerModel>
    <DrawerModel v-model="editCompanyDrawer" expandable>
      <div class="col-auto q-pa-md full-height no-wrap">
        <div v-if="editSelectedCompany" class="row justify-between">
          <div class="text-weight-medium" style="font-size: 20px">
            {{ t("actions.Company edit") }}
          </div>
          <div class="row full-width q-mt-md q-gutter-md">
            <q-avatar
              icon="business"
              size="60px"
              style="border: 2px solid black"
              color="white"
            />
            <InputModel v-model="editSelectedCompany.companyName" />
          </div>
        </div>
        <div class="col scroll" style="min-height: 0">
          <q-card
            v-if="editSelectedCompany"
            class="q-gutter-md q-mt-md q-pa-sm"
          >
            <SelectModel
              v-model="editSelectedCompany.industry"
              icon="o_factory"
              label="Industry"
              variant="standard"
              :options="industryOption"
              option-label="country"
              option-value="country"
              emit-value
              map-options
              use-input
              :input-debounce="0"
              @filter="filterIndustry"
            />
            <InputModel
              :model-value="editSelectedCompany.email ?? ''"
              @update:model-value="
                (value) => {
                  if (editSelectedCompany) editSelectedCompany.email = value;
                }
              "
              icon="o_email"
              :label="t('person.email')"
              variant="standard"
            />
            <div class="row q-gutter-md">
              <select-model
                v-model="editSelectedCompany.country"
                varient="standard"
                :label="t('person.country')"
                :options="countryOptions"
                option-label="country"
                option-value="country"
                emit-value
                map-options
                use-input
                :input-debounce="0"
                @update:model-value="updateEditCountry"
                @filter="filterCountry"
              />
              <select-model
                v-model="editSelectedCompany.city"
                varient="standard"
                :label="t('person.city')"
                :options="cityOptions"
                :disable="!editSelectedCompany.country"
                use-input
                :input-debounce="0"
                @filter="filterCity"
              />
            </div>
          </q-card>
          <q-card class="q-mt-md">
            <q-expansion-item
              :label="t('actions.Employees in company')"
              header-class="text-weight-medium"
              @show="employeeList"
            >
              <q-list v-if="selectedCompany?.employees?.length" separator>
                <q-item>
                  <InputModel
                    v-model="employeeSearch"
                    class="full-width"
                    :label="t('actions.search')"
                    icon="search"
                  />
                </q-item>
                <q-item v-for="person in filteredEmployees" :key="person.id">
                  <div class="row full-width">
                    <q-item-section side class="q-pr-sm">
                      <q-avatar size="40px" style="border: 2px solid black">
                        <div class="q-pa-sm" style="font-size: 14px">
                          {{ person.firstName[0] }}{{ person.lastName[0] }}
                        </div></q-avatar
                      >
                    </q-item-section>
                    <div class="column">
                      <q-item-section>
                        <div class="text-body1">
                          {{ person.firstName }} {{ person.lastName }}
                        </div>
                      </q-item-section>
                      <q-item-section>
                        <div class="text-body2" style="color: green">
                          {{ person.email }}
                        </div>
                      </q-item-section>
                    </div>
                    <q-item-section side class="q-ml-auto">
                      <BtnModel icon="close" round flat>
                        <q-tooltip anchor="bottom middle" self="top middle"
                          >delete person from list</q-tooltip
                        >
                      </BtnModel>
                    </q-item-section>
                  </div>
                </q-item>
                <q-item>
                  <div class="row full-width justify-end">
                    <q-badge
                      :label="selectedCompany.employees.length + ' record'"
                      text-color="black"
                      style="font-size: 16px"
                      color="white"
                    />
                  </div>
                </q-item>
              </q-list>
            </q-expansion-item>
          </q-card>
        </div>
      </div>
      <div class="col-auto q-pa-md bg-grey-3">
        <div class="row justify-between">
          <BtnModel
            :label="t('actions.Cancel')"
            class="bg-color-blue"
            shape="normal"
            color="blue-6"
            @click="changeTest"
          />
          <BtnModel
            :label="t('actions.Save')"
            @click="saveEdit"
            shape="normal"
            color="green-8"
          />
        </div>
      </div>
    </DrawerModel>
    <Dialog
      v-model="deleteCompanyDialog"
      :dialogtitle="t('actions.Confirm')"
      :dialogmessage="t('actions.Are you sure you want to delete the Company?')"
      :show-yes-no="true"
      :show-o-k="false"
      @no="deleteCompanyDialog = false"
      @yes="removecompany"
    />
    <Dialog
      v-model="cancelCompanyDialog"
      :dialogtitle="t('actions.Discard changes')"
      :dialogmessage="
        t('Your changes will be lost if you close the drawer without saving')
      "
      :show-o-k="false"
      :show-yes-no="true"
      @yes="cancelEdit"
      @no="cancelCompanyDialog = false"
    />
  </q-page>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { QTable, exportFile } from "quasar";
import { useI18n } from "vue-i18n";
import { useList } from "@/components/composable/useList";
import { Company } from "@/application/models/Company";
import DrawerModel from "@/components/DrawerModel.vue";
import BtnModel from "@/components/BtnModel.vue";
import {
  getallcompanies,
  getCompanyById,
  getcompanyPerPerson,
  updateCompanyDB,
} from "@/services/companyServie";
import InputModel from "@/components/InputModel.vue";
import SelectModel from "@/components/SelectModel.vue";
import { useOption } from "@/components/composable/useOption";
import { addCompanyDB, deletecompanyDB } from "@/services/companyServie";
import Dialog from "@/components/Dialog.vue";
const filter = ref("");
const myFilter = ref("");
const { t } = useI18n({ useScope: "global" });
const createCompanyDrawer = ref(false);
const openFilterDrawer = ref(false);
const editCompanyDrawer = ref(false);
const showCompanyDrawer = ref(false);
const showAll = ref(false);
const drawerwidth = ref(420);
const companyName = ref("");
// const companyInformation = ref(true);
// const companyContact = ref(false);
// const companyEmployee = ref(false);
const companyIndustry = ref("");
const companyPhone = ref("");
const companyEmail = ref("");
const companyWebsite = ref("");
const employees = ref("");
const createMore = ref(false);
const informationSection = ref<HTMLElement | null>(null);
const contactSection = ref<HTMLElement | null>(null);
const employeeSection = ref<HTMLElement | null>(null);
const deleteCompanyDialog = ref(false);
const cancelCompanyDialog = ref(false);
const saveCompanyDialog = ref(false);
//const rows = ref<Company[]>([]);
const columns = computed(() => [
  {
    name: "avatar",
    label: t("person.image"),
    field: "avatar",
  },
  {
    name: "companyName",
    label: "Company name",
    field: "companyName",
  },
  {
    name: "industry",
    label: "Industry",
    field: "industry",
  },
  {
    name: "email",
    label: "Email",
    field: "email",
  },
  {
    name: "phone",
    label: "Telephone",
    field: "phone",
  },
  {
    name: "website",
    label: "Website",
    field: "website",
  },
  {
    name: "country",
    label: t("person.country"),
    field: "country",
  },
  {
    name: "city",
    label: t("person.city"),
    field: "city",
  },
]);
const visibleColumns = ref(columns.value.map((column) => column.name));
const companyTable = ref<QTable | null>(null);
const pagination = ref({
  sortBy: "companyName",
  descending: false,
  page: 1,
  rowsPerPage: 10,
});
const companyList = useList<Company>(getallcompanies);
const rows = companyList.data;
const loading = companyList.loading;
const selectedCompany = ref<Company | null>(null);
const editSelectedCompany = ref<Company | null>(null);
const activeDrawerTab = ref<"filter" | "column">("column");
const pagesNumber = computed(() => {
  const count = companyTable.value?.filteredSortedRows.length ?? 0;
  const { rowsPerPage } = pagination.value;

  return rowsPerPage === 0 ? 1 : Math.max(1, Math.ceil(count / rowsPerPage));
});
async function selectCompany(evt: Event, row: Company) {
  try {
    selectedCompany.value = {
      ...row,
      industry: row.industry ?? "",
      email: row.email ?? "",
      phone: row.phone ?? "",
      website: row.website ?? "",
      city: row.city ?? "",
      country: row.country ?? "",
    };
    drawerwidth.value = 420;
    showCompanyDrawer.value = true;
    editSelectedCompany.value = { ...selectedCompany.value };
    //  const id= await getCompanyById(row.id);
    editSelectedCompany.value = selectedCompany.value
      ? { ...selectedCompany.value }
      : null;
  } catch (error) {
    console.error(error);
  }
}
const basicKeys = [
  "industry",
  "email",
  "phone",
  "website",
  "country",
  "city",
] as const;
const fieldIcons = {
  industry: "o_factory",
  email: "o_email",
  phone: "phone",
  website: "language",
  country: "public",
  city: "location_city",
} satisfies Record<(typeof basicKeys)[number], string>;
const filledFields = computed(() => {
  const company = selectedCompany.value;
  if (!company) return [];
  return basicKeys.filter((key) => Boolean(company[key]?.trim()));
});
const emptyFields = computed(() => {
  const company = selectedCompany.value;
  if (!company) return [];
  return basicKeys.filter((key) => !company[key]?.trim());
});
async function removecompany() {
  if (selectedCompany.value) {
    await deletecompanyDB(selectedCompany.value);
  }
  await loadCompanies();
}
async function openEdit() {
  const company = selectedCompany.value;
  if (!company) return;
  showCompanyDrawer.value = false;
  editCompanyDrawer.value = true;
}

function cancelEdit() {
  editCompanyDrawer.value = false;
  editSelectedCompany.value = null;
}
async function saveEdit() {
  if (!editSelectedCompany.value) return;

  try {
    const updatedCompany = await updateCompanyDB(editSelectedCompany.value);

    selectedCompany.value = updatedCompany;

    editCompanyDrawer.value = false;
    await loadCompanies();
  } catch (error) {
    console.error("Could not save person", error);
  }
}

function loadCompanies() {
  companyList.reload();
}
async function resetView() {
  filter.value = "";
  await loadCompanies();
}
function downloadcompanylist() {
  const csvCell = (value?: string) =>
    `"${(value ?? "").replaceAll('"', '""')}"`;
  const headers = [
    "Company name",
    "Industry",
    "Email",
    "Phone",
    "Website",
    "Country",
    "City",
  ];
  const lines = rows.value.map((company) =>
    [
      company.companyName,
      company.industry,
      company.email,
      company.phone,
      company.website,
      company.country,
      company.city,
    ]
      .map(csvCell)
      .join(","),
  );
  const csv = [headers.join(","), ...lines].join("\r\n");
  exportFile("companies.csv", csv);
}
const {
  country: companyCountry,
  filteredCountries: companyCountryOptions,
  filterCountry: filterCompanyCountry,
  city: companyCity,
  filteredCities: companyCityOptions,
  filterCity: filterCompanyCity,
} = useOption();
const { filterIndustry, filteredIndustry: industryOption } = useOption();
async function savecompany() {
  await addCompanyDB({
    companyName: companyName.value,
    industry: companyIndustry.value,
    email: companyEmail.value,
    phone: companyPhone.value,
    website: companyWebsite.value,
    country: companyCountry.value,
    city: companyCity.value,
  });
  await loadCompanies();
  if (createMore.value) {
    companyName.value = "";
    companyIndustry.value = "";
    companyEmail.value = "";
    companyPhone.value = "";
    companyWebsite.value = "";
    companyCountry.value = "";
    companyCity.value = "";
  } else {
    createCompanyDrawer.value = false;
  }
}
function scrollToCompanySection(section: HTMLElement | null) {
  section?.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
const {
  country: editCountry,
  filteredCountries: countryOptions,
  filterCountry: filterCountry,
  filteredCities: cityOptions,
  filterCity: filterCity,
} = useOption();

function updateEditCountry(value: string | null) {
  const company = editSelectedCompany.value;
  if (!company) return;

  editCountry.value = value ?? "";
  company.city = "";
}

async function employeeList() {
  const company = selectedCompany.value;
  if (!company) return;
  const personList = await getcompanyPerPerson();
  company.employees =
    personList.find((item) => item.id === company.id)?.employees ?? [];
}
const employeeSearch = ref("");
const filteredEmployees = computed(() => {
  const employees = selectedCompany.value?.employees ?? [];
  const query = employeeSearch.value.trim().toLowerCase();

  return employees.filter((person) =>
    `${person.firstName} ${person.lastName} ${person.email ?? ""}`
      .toLowerCase()
      .includes(query),
  );
});
const editableCompanyKey = [
  "companyName",
  "industry",
  "email",
  "country",
  "city",
] as const;
function changeTest() {
  const original = selectedCompany.value;
  const draft = editSelectedCompany.value;
  if (!original || !draft) return;
  const hasChange = editableCompanyKey.some(
    (key) => (draft[key] ?? "") !== (original[key] ?? ""),
  );
  if (hasChange) {
    cancelCompanyDialog.value = true;
  } else {
    cancelEdit();
  }
}
onMounted(() => {
  loadCompanies();
});
</script>
<style lang="css">
.companyTable .q-table tbody tr {
  height: 70px;
}
/* .person-Table:deep(tbody th){
  font-size: 20px;
  font-weight: 400;
}  */
</style>
