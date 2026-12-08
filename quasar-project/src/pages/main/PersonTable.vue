<template>
  <q-page class="bg-grey-3">
    <div class="column justify-center items-center q-my-md">
      <div class="text-h6"></div>
      <div class="text-body2 text-grey-7 q-mb-sm"></div>
    </div>
    <div class="row justify-between">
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
      <div class="row q-ml-auto q-mr-sm">
        <BtnModel
          outline
          shape="normal"
          flat
          class="bg-green-1 text-green-9"
          padding="10px 24px"
        >
          <q-icon
            name="add"
            color="white"
            class="bg-green-9 rounded-borders q-pa-xs"
          />
          <span class="q-ml-md">{{ t("actions.create") }}</span>
          <q-menu>
            <q-list>
              <q-item clickable to="/PersonForm" v-close-popup>
                <q-item-section>{{ t("actions.New employee") }}</q-item-section>
              </q-item>
              <q-item>
                <q-item-section>{{ t("actions.New visitor") }}</q-item-section>
              </q-item>
            </q-list>
          </q-menu>
        </BtnModel>
      </div>
      <q-card class="q-mr-md" flat bordered style="width: 250px">
        <div class="row justify-between q-pa-sm">
          <q-badge
            :label="personTable?.filteredSortedRows.length ?? rows.length"
            color="black"
            rounded
          />
          <BtnModel
            icon="tune"
            color="grey-7"
            round
            outline
            @click="openFilterDrawer"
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
        class="personTable"
        v-model:pagination="pagination"
        ref="personTable"
        table-header-class="bg-grey-1"
        row-key="id"
        :visible-columns="visibleColumns"
        :filter="filter"
        :rows="rows"
        :columns="columns"
        :loading="loading"
        hide-bottom
        @row-click="selectPerson"
      >
        <template #body-cell-avatar="avtcolumn">
          <q-td :props="avtcolumn">
            <q-avatar size="35px" style="border: 2px solid black"
              >{{ avtcolumn.row.firstName?.[0]
              }}{{ avtcolumn.row.lastName?.[0] }}</q-avatar
            >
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
        <div class="q-gutter-md q-mr-lg">
          <div class="text-body2">
            {{
              t("personTable.currentRows", {
                start: (pagination.page - 1) * pagination.rowsPerPage + 1,
                end: Math.min(
                  pagination.page * pagination.rowsPerPage,
                  personTable?.filteredSortedRows.length ?? rows.length,
                ),
              })
            }}
          </div>
        </div>
      </div>
    </div>
    <DrawerModel v-model="filterDrawer">
      <div class="column no-wrap full-height">
        <div class="col-auto">
          <div class="justify-center q-pa-md">
            <div class="text-center text-h6">{{ t("actions.View") }}</div>
            <div class="row justify-center q-my-sm q-gutter-md">
              <BtnModel
                :label="t('actions.Column')"
                flat
                outline
                @click="activeDrawerTab = 'column'"
              />

              <BtnModel
                label="filter"
                flat
                @click="activeDrawerTab = 'filter'"
              />
            </div>
          </div>
        </div>
        <div class="col scroll q-px-md">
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

          <div v-else>
            <InputModel
              v-model="myFilter"
              filled
              bg-color="white"
              :label="t('actions.My View')"
              icon="tune"
              color="green"
            />
            <q-input
              v-model="filter"
              icon="search"
              :label="t('actions.Company search')"
              class="q-my-md"
              rounded
              filled
              bg-color="white"
              color="green"
            />
            <SelectModel
              v-model="companyPerson"
              icon="group"
              class="q-my-md"
              bg-color="white"
              filled
              :label="t('person.company')"
              :options="companyPersonOptions"
              option-label="label"
              option-value="value"
              emit-value
              map-options
              clearable
              color="green"
              @filter="filterCompanyPerson"
              @update:model-value="showCompanyEmployees"
            >
              <template #option-side="{ option }">
                <q-item-section side class="text-grey-5">
                  {{ option.employeeCount }}
                </q-item-section>
              </template>
            </SelectModel>

            <div class="column">
              <div class="text-h5 q-my-md">Typ</div>
              <q-checkbox
                v-model="employee"
                color="green"
                :label="t('actions.Employee')"
              />
              <q-checkbox
                v-model="visitor"
                color="green"
                :label="t('actions.Visitor')"
              />
            </div>
          </div>
        </div>
        <div class="col-auto">
          <q-separator />
          <div class="row justify-center q-my-md q-gutter-lg">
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
    <DrawerModel v-model="showSelectPerson" expandable>
      <div v-if="!showEditDrawer" class="column no-wrap full-height q-pa-sm">
        <div class="row justify-between">
          <q-toggle
            v-model="showAll"
            :label="t('actions.show all fields')"
            class="text-weight-medium q-mb-md"
            color="green"
          />
        </div>
        <div class="row q-my-sm q-gutter-md">
          <BtnModel
            label="Basic"
            flat
            outline
            @click="activeDrawerEdit = 'basic'"
          />
          <BtnModel
            label="History"
            flat
            @click="activeDrawerEdit = 'history'"
          />
        </div>
        <div class="row justify-between q-my-md">
          <q-avatar size="60px" color="white" style="border: 2px solid black">
            <q-icon name="person" size="45px" color="black" />
          </q-avatar>
          <div class="column">
            <div class="text-h7">{{ t("actions.Employee") }}</div>
            <div class="text-h5">
              {{ selectedPerson?.firstName }} {{ selectedPerson?.lastName }}
            </div>
          </div>
          <div class="row">
            <BtnModel icon="edit" flat color="green" @click="openEdit">
              <q-tooltip
                anchor="bottom middle"
                self="top middle"
                :offset="[0, 8]"
              >
                Edit person
              </q-tooltip>
            </BtnModel>
            <BtnModel icon="more_vert" flat round color="green">
              <q-menu>
                <BtnModel
                  icon="delete"
                  :label="t('actions.Delete')"
                  flat
                  color="red"
                  @click="deletePersonDialog = true"
                />
              </q-menu>
            </BtnModel>
          </div>
        </div>
        <div class="col-scroll">
          <!-- <q-card v-if="activeDrawerEdit === 'basic'"> -->
          <q-expansion-item
            label="Basic"
            header-class="text-weight-medium text-h6"
          >
            <q-card flat bordered class="q-pa-md">
              <div v-for="key in filledFields" :key="key">
                <div class="text-weight-medium text-body1 q-my-sm">
                  {{ t("person." + key) }}:
                </div>

                {{ selectedPerson?.[key] }}
              </div>
            </q-card>

            <q-card
              v-if="showAll && emptyFields.length > 0"
              flat
              bordered
              class="q-pa-md q-mt-md"
            >
              <div v-for="key in emptyFields" :key="key">
                <div class="text-weight-medium text-body1 q-my-sm">
                  {{ t("person." + key) }}:
                </div>
                —
              </div>
            </q-card>
          </q-expansion-item>
          <!-- </q-card> -->
        </div>
      </div>
      <div
        v-if="editSelectedPerson && showEditDrawer"
        class="column no-wrap full-height q-pa-sm"
      >
        <div class="row justify-between q-my-md">
          <q-avatar size="60px" color="white" style="border: 2px solid black">
            <q-icon name="person" size="45px" color="black" />
          </q-avatar>
          <div class="column">
            <div class="row justify-between q-gutter-sm q-mt-sm">
              <InputModel
                v-model="editSelectedPerson.firstName"
                variant="standard"
                :rule-names="['required']"
                :label="t('person.firstName')"
              />
              <InputModel
                v-model="editSelectedPerson.lastName"
                :rule-names="['required']"
                variant="standard"
                :label="t('person.lastName')"
              />
            </div>
          </div>
        </div>
        <div class="col scroll" style="min-height: 0">
          <q-card v-if="activeDrawerEdit === 'basic'">
            <q-card-section class="q-pa-md">
              <div class="row justify-between">
                <div class="text-h6">Basic:</div>
                <BtnModel
                  icon="arrow_drop_down"
                  flat
                  @click="showBasic = !showBasic"
                />
              </div>
              <q-separator />
            </q-card-section>
            <div v-if="showBasic">
              <div class="q-pa-sm q-gutter-md">
                <InputModel
                  v-model="editSelectedPerson.position"
                  class="q-my-sm"
                  variant="standard"
                  :label="t('person.position')"
                />
                <InputModel
                  v-model="editSelectedPerson.email"
                  class="q-my-sm"
                  variant="standard"
                  :label="t('person.email')"
                  :rule-names="['email', 'required']"
                />
                <InputModel
                  v-model="editSelectedPerson.phone"
                  class="q-my-sm"
                  variant="standard"
                  :label="t('person.phone')"
                  :rule-names="['phone']"
                />
                <SelectModel
                  v-model="editSelectedPerson.companyId"
                  icon="factory"
                  bg-color="white"
                  :label="t('person.company')"
                  :options="filteredCompany"
                  option-label="companyName"
                  option-value="id"
                  emit-value
                  map-options
                  use-input
                  varient="standard"
                  @filter="filterCompany"
                />

                <SelectModel
                  v-model="editSelectedPerson.department"
                  varient="standard"
                  :label="t('person.department')"
                  :options="departmentOptions"
                  use-input
                  @filter="filterDepartment"
                />
                <SelectModel
                  icon="school"
                  v-model="editSelectedPerson.degree"
                  varient="standard"
                  :label="t('person.degree')"
                  :options="degreeOptions"
                  use-input
                  @filter="filterDegree"
                />
                <div class="row justify-between q-gutter-md">
                  <select-model
                    v-model="country"
                    varient="standard"
                    :label="t('person.country')"
                    :options="personCountryOptions"
                    option-label="country"
                    option-value="country"
                    emit-value
                    map-options
                    use-input
                    :input-debounce="0"
                    @filter="filterPersonCountry"
                  />
                  <select-model
                    v-model="city"
                    varient="standard"
                    :label="t('person.city')"
                    :options="personCityOptions"
                    :disable="!country"
                    use-input
                    :input-debounce="0"
                    @filter="filterPersonCity"
                  />
                </div>
                <InputModel
                  v-model="editSelectedPerson.street"
                  variant="standard"
                  :label="t('person.street')"
                />
              </div>
            </div>
          </q-card>
        </div>
        <div class="col-auto q-pt-md bg-grey-3">
          <div class="row justify-between">
            <BtnModel
              :label="t('actions.Cancel')"
              icon="cancel"
              color="blue"
              @click="cancelEdit"
              shape="normal"
            />
            <BtnModel
              :label="t('actions.Save')"
              icon="save"
              color="green"
              shape="normal"
              @click="saveEdit"
            />
          </div>
        </div>
      </div>
    </DrawerModel>
    <Dialog
      v-model="deletePersonDialog"
      :dialogtitle="t('actions.Confirm')"
      :dialogmessage="t('actions.Are you sure you want to delete this person?')"
      show-yes-no
      :show-o-k="false"
      @yes="removePerson"
      @no="deletePersonDialog = false"
    />
  </q-page>
</template>
<style lang="css">
.personTable .q-table tbody tr {
  height: 70px;
}
/* .person-Table:deep(tbody th){
  font-size: 20px;
  font-weight: 400;
}  */
</style>
<script setup lang="ts">
import { useI18n } from "vue-i18n";
import {
  getallPerson,
  getPersonById,
  updatePerson,
  deletePerson,
} from "@/services/personServies";
import {
  getallcompanies,
  getcompanyPerPerson,
  getCompanyById,
} from "@/services/companyServie";
import { computed, nextTick, onMounted, ref } from "vue";
import { useList } from "@/components/composable/useList";
import { useOption } from "@/components/composable/useOption";
import type { Company } from "@/application/models/Company";
import type { Person } from "@/application/models/Person";
import InputModel from "@/components/InputModel.vue";
import BtnModel from "@/components/BtnModel.vue";
import DrawerModel from "@/components/DrawerModel.vue";
import SelectModel from "@/components/SelectModel.vue";
import {
  countryOptions,
  getCityOptions,
  filterOptions,
  industryOptions,
} from "@/components/composable/Options";
const { t } = useI18n({ useScope: "global" });
const selectedPerson = ref<Person | null>(null);
const myFilter = ref("");
const companyFilter = ref("");
const employee = ref(false);
const visitor = ref(false);
const filterDrawer = ref(false);
// const companyList = useList<Company>(getCompaniesoptions);
const degree = ref("");
const department = ref("");
const companyPerson = ref<string | null>(null);
const companyPersonList = useList<Company>(getcompanyPerPerson);
const activeDrawerTab = ref<"filter" | "column">("filter");
const activeDrawerEdit = ref<"basic" | "history">("basic");
const showSelectPerson = ref(false);
const drawerwidth = ref(420);
const showBasic = ref(false);
const showEditDrawer = ref(false);
const showAll = ref(false);
const deletePersonDialog = ref(false);
const originalSelect = ref<Person | null>(null);
const editSelectedPerson = ref<
  (Person & { phone: string; street: string }) | null
>(null);

const {
  country,
  filteredCountries: personCountryOptions,
  filterCountry: filterPersonCountry,
  city,
  filteredCities: personCityOptions,
  filterCity: filterPersonCity,
} = useOption();

const { filterDegree, filtereddegree: degreeOptions } = useOption();
const {
  company,
  filteredCompany,
  filterCompany,
  companyOptions,
  loadCompanies,
} = useOption();
const { filtereddepartment: departmentOptions, filterDepartment } = useOption();
const columns = computed(() => [
  {
    name: "avatar",
    label: t("person.image"),
    field: "avatar",
  },
  {
    name: "firstName",
    label: t("person.firstName"),
    field: "firstName",
    sortable: true,
  },
  {
    name: "lastName",
    label: t("person.lastName"),
    field: "lastName",
    sortable: true,
  },
  {
    name: "position",
    label: t("personTable.position"),
    field: "position",
    sortable: true,
  },
  {
    name: "company",
    label: t("person.company"),
    field: (row: PersonRow) => row.company?.companyName ?? "—",
    sortable: true,
  },
  {
    name: "department",
    label: t("person.department"),
    field: "department",
    sortable: true,
  },
  {
    name: "field",
    label: t("person.field"),
    field: "field",
    sortable: true,
  },
  {
    name: "degree",
    label: t("person.degree"),
    field: "degree",
    sortable: true,
  },
  {
    name: "phone",
    label: t("personTable.phone"),
    field: "phone",
  },
  {
    name: "email",
    label: t("person.email"),
    field: "email",
  },

  {
    name: "country",
    label: t("person.country"),
    field: "country",
    sortable: true,
  },
  {
    name: "city",
    label: t("person.city"),
    field: "city",
    sortable: true,
  },
  {
    name: "street",
    label: t("personTable.street"),
    field: "street",
  },
]);
const pagination = ref({
  sortBy: "position",
  descending: false,
  page: 1,
  rowsPerPage: 10,
});
const visibleColumns = ref(columns.value.map((column) => column.name));
const filter = ref("");
const personList = useList<Person>(getallPerson);

type PersonRow = Person & { company?: Pick<Company, "id" | "companyName"> };
const rows = ref<PersonRow[]>([]);
async function loadPersons() {
  await personList.reload();
  console.log(
    "Person company IDs:",
    personList.data.value.map((person) => person.companyId),
  );
  console.log(
    "Company IDs:",
    companyOptions.value.map((company) => company.id),
  );
  rows.value = personList.data.value.map((person) => ({
    ...person,
    company: companyOptions.value.find(
      (company) => company.id === person.companyId,
    ),
  }));
}
const companies = ref<Company[]>([]);

const loading = personList.loading;
async function selectPerson(evt: Event, row: Person) {
  try {
    selectedPerson.value = await getPersonById(row.id);
    originalSelect.value = selectedPerson.value
      ? { ...selectedPerson.value }
      : null;
    showEditDrawer.value = false;
    showSelectPerson.value = true;
    console.log(selectedPerson);
  } catch (error) {
    console.error(error);
    //errorDialog
  }
}
import type { QTable } from "quasar";
import Dialog from "@/components/Dialog.vue";
const personTable = ref<QTable | null>(null);
const pagesNumber = computed(() => {
  const count = personTable.value?.filteredSortedRows.length ?? 0;
  const { rowsPerPage } = pagination.value;

  return rowsPerPage === 0 ? 1 : Math.max(1, Math.ceil(count / rowsPerPage));
});
function openFilterDrawer() {
  activeDrawerTab.value = "filter";
  filterDrawer.value = true;
}

const companyPersonSearch = ref("");
const companyPersonOptions = computed(() =>
  companyPersonList.data.value
    .filter((company) =>
      company.companyName.toLowerCase().includes(companyPersonSearch.value),
    )
    .map((company) => ({
      label: company.companyName,
      employeeCount: company.employees?.length ?? 0,
      value: company.id,
    })),
);

function filterCompanyPerson(
  value: string,
  update: (callback: () => void) => void,
) {
  update(() => {
    companyPersonSearch.value = value.trim().toLowerCase();
  });
}

function showCompanyEmployees(companyId: string | null) {
  console.log("companyId : ", companyId);
  const company = companyPersonList.data.value.find(
    (item) => item.id === companyId,
  );
  const employees = company?.employees ?? [];
  console.log(employees);
  rows.value = employees.map((person) => ({ ...person, company: company }));
}
async function resetView() {
  filter.value = "";
  myFilter.value = "";
  companyFilter.value = "";
  companyPerson.value = null;
  await loadPersons();
}
async function openEdit() {
  const person = selectedPerson.value;
  if (!person) return;

  editSelectedPerson.value = {
    ...person,
    email: person.email ?? "",
    position: person.position ?? "",
    phone: person.phone ?? "",
    street: person.street ?? "",
    department: person.department ?? "",
    degree: person.degree ?? "",
    field: person.field ?? "",
  };
  country.value = person.country ?? "";
  // Wait for the country watcher to clear the previous city.
  await nextTick();
  city.value = person.city ?? "";
  showEditDrawer.value = true;
}

function cancelEdit() {
  showEditDrawer.value = false;
  editSelectedPerson.value = null;
}
async function saveEdit() {
  const person = editSelectedPerson.value;
  const original = originalSelect.value;
  if (!person || !original) return;

  try {
    const updatedPerson = await updatePerson(
      { ...person, country: country.value, city: city.value },
      original.companyId,
    );

    selectedPerson.value = updatedPerson;
    originalSelect.value = { ...updatedPerson };
    showEditDrawer.value = false;
    await loadPersons();
  } catch (error) {
    console.error("Could not save person", error);
  }
}
const basicKeys = [
  "position",
  "email",
  "phone",
  "country",
  "city",
  "street",
] as const;

const filledFields = computed(() => {
  const person = selectedPerson.value;
  if (!person) return [];
  return basicKeys.filter((key) => Boolean(person[key]?.trim()));
});
const emptyFields = computed(() => {
  const person = selectedPerson.value;
  if (!person) return [];
  return basicKeys.filter((key) => !person[key]?.trim());
});
async function removePerson() {
  const person = selectedPerson.value;
  if (!person) return;
  try {
    await deletePerson(person);
    showSelectPerson.value = false;
    selectedPerson.value = null;
    await loadPersons();
    deletePersonDialog.value = true;
  } catch (error) {
    console.error("Could not delete person", error);
  }
}
onMounted(async () => {
  void companyPersonList.reload();
  await loadCompanies();
  await loadPersons();
});
</script>
