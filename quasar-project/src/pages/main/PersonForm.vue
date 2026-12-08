<template>
  <q-page>
    <div style="width: 100%; max-width: 1200px; margin: 0 auto">
      <q-stepper
        class="registration-stepper"
        v-model="step"
        flat
        animated
        color="teal"
        active-color="teal-4"
        inactive-color="grey-5"
        done-color="green"
      >
        <q-step
          :name="1"
          :title="t('person.personalInformation')"
          icon="person_add"
          :done="step > 1"
        >
          <div class="row justify-center">
            <q-card
              class="justify-center q-pa-md bg-grey-3"
              style="width: 100%; max-width: 500px"
            >
              <q-form @submit="testVerify" v-if="!isEditing">
                <div class="column justify-center items-center">
                  <div class="text-h6">
                    <q-icon name="person" color="teal" size="25px" />
                    {{ t("person.personalInformation") }}
                  </div>
                  <div class="text-body2 text-grey-7 q-mb-sm">
                    {{ t("person.enterInformation") }}
                  </div>
                </div>
                <div class="row justify-between q-gutter-md">
                  <input-model
                    v-model="firstName"
                    :label="t('person.firstName')"
                    :rule-names="['required']"
                  />
                  <input-model
                    v-model="lastName"
                    :label="t('person.lastName')"
                    bg-color="white"
                    :rule-names="['required']"
                  />
                </div>
                <div class="">
                  <input-model
                    v-model="phone"
                    :label="t('person.phone')"
                    outlined
                    :rule-names="['phone']"
                  />
                  <input-model
                    v-model="email"
                    :label="t('person.email')"
                    outlined
                    :rule-names="['email', 'required']"
                  />
                </div>

                <div class="row justify-between q-gutter-md">
                  <select-model
                    v-model="country"
                    :label="t('person.country')"
                    :options="personCountryOptions"
                    option-label="country"
                    option-value="country"
                    use-input
                    :input-debounce="0"
                    @filter="filterPersonCountry"
                  />
                  <select-model
                    v-model="city"
                    :label="t('person.city')"
                    :options="personCityOptions"
                    :disable="!country"
                    use-input
                    :input-debounce="0"
                    @filter="filterPersonCity"
                  />
                </div>
                <div class="row justify-between q-gutter-md q-mt-sm">
                  <input-model
                    v-model="street"
                    :label="t('person.street')"
                    outlined
                  />
                </div>

                <div class="row justify-between q-my-md">
                  <btn-model
                    :label="t('actions.clear')"
                    icon="delete"
                    color="blue"
                    @click="resetForm"
                  />
                  <btn-model
                    :label="t('actions.next')"
                    icon="chevron_right"
                    color="green"
                    type="submit"
                  />
                </div>
              </q-form>
              <q-form v-else @submit="testVerify">
                <div class="column justify-center items-center">
                  <div class="text-h6">
                    <q-icon name="person" color="teal" size="25px" />
                    {{ t("person.personalInformation") }}
                  </div>
                  <div class="text-body2 text-grey-7 q-mb-sm">
                    {{ t("person.editInformation") }}
                  </div>
                </div>
                <div class="row justify-between q-gutter-md">
                  <input-model
                    v-model="firstName"
                    :label="t('person.firstName')"
                    variant="standard"
                    :rule-names="['required']"
                  />
                  <input-model
                    v-model="lastName"
                    :label="t('person.lastName')"
                    variant="standard"
                    :rule-names="['required']"
                  />
                </div>

                <div class="">
                  <input-model
                    v-model="phone"
                    :label="t('person.phone')"
                    variant="standard"
                    :rule-names="['phone']"
                  />
                  <input-model
                    v-model="email"
                    :label="t('person.email')"
                    variant="standard"
                    :rule-names="['email', 'required']"
                  />
                </div>

                <div class="row justify-between q-gutter-md">
                  <select-model
                    v-model="country"
                    varient="standard"
                    :label="t('person.country')"
                    :options="personCountryOptions"
                    option-label="country"
                    option-value="country"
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
                <div class="row justify-between q-gutter-md q-mt-sm">
                  <input-model
                    v-model="street"
                    variant="standard"
                    :label="t('person.street')"
                  />
                </div>
                <div class="row justify-end q-mt-md">
                  <btn-model
                    :label="t('actions.next')"
                    color="green"
                    icon="chevron_right"
                    type="submit"
                  />
                </div>
              </q-form>
            </q-card>
          </div>
        </q-step>
        <q-step
          :name="2"
          :title="t('person.jobInformation')"
          icon="work_history"
          :done="step > 2"
        >
          <q-form @submit="testVerify" v-if="!isEditing">
            <div class="row justify-center">
              <q-card class="q-pa-md bg-grey-3" style="width: 580px">
                <div class="row justify-center q-gutter-md">
                  <InputModel
                    v-model="field"
                    outliend
                    :label="t('person.field')"
                    icon="menu_book"
                  />
                  <SelectModel
                    icon="school"
                    v-model="degree"
                    outliend
                    :label="t('person.degree')"
                    :options="degreeOptions"
                    use-input
                    @filter="filterDegree"
                  />
                </div>

                <div class="row justify-center q-gutter-md q-mt-sm">
                  <InputModel
                    v-model="position"
                    icon="work"
                    outliend
                    :label="t('person.position')"
                  />
                  <SelectModel
                    v-model="department"
                    outliend
                    :label="t('person.department')"
                    :options="departmentOptions"
                    use-input
                    @filter="filterDepartment"
                  />
                </div>
                <div class="row justify-center q-mt-md">
                  <SelectModel
                    v-model="company"
                    icon="business"
                    :label="t('person.company')"
                    :options="filteredCompany"
                    :rules="[
                      (id: string) => !!id || 'Please select a Company.',
                    ]"
                    option-label="companyName"
                    option-value="id"
                    show-button
                    emit-value
                    map-options
                    use-input
                    @create="addNewCompany"
                    @filter="filterCompany"
                  />
                </div>
                <div class="row justify-between q-mt-md">
                  <btn-model
                    icon="edit"
                    :label="t('actions.back')"
                    color="blue"
                    @click="editing"
                  />
                  <btn-model
                    :label="t('actions.next')"
                    icon="chevron_right"
                    color="green"
                    type="submit"
                  />
                </div>
              </q-card>
            </div>
          </q-form>
          <q-form @submit="testVerify" v-else>
            <div class="row justify-center">
              <q-card class="q-pa-md bg-grey-3">
                <div class="row justify-center q-gutter-md">
                  <InputModel
                    v-model="field"
                    variant="standard"
                    :label="t('person.field')"
                    icon="menu_book"
                  />
                  <SelectModel
                    icon="school"
                    v-model="degree"
                    varient="standard"
                    :label="t('person.degree')"
                    :options="degreeOptions"
                    use-input
                    @filter="filterDegree"
                  />
                </div>

                <div class="row justify-center q-gutter-md q-mt-sm">
                  <InputModel
                    v-model="position"
                    variant="standard"
                    icon="work"
                    :label="t('person.position')"
                  />
                  <SelectModel
                    v-model="department"
                    varient="standard"
                    :label="t('person.department')"
                    :options="departmentOptions"
                    use-input
                    @filter="filterDepartment"
                  />
                </div>
                <div class="row justify-between q-mt-md">
                  <btn-model
                    icon="edit"
                    :label="t('actions.back')"
                    color="blue"
                    @click="editing"
                  />
                  <btn-model
                    :label="t('actions.next')"
                    icon="chevron_right"
                    color="green"
                    type="submit"
                  />
                </div>
              </q-card>
            </div>
          </q-form>
        </q-step>
        <q-step
          :name="3"
          :title="t('person.companyInformation')"
          icon="factory"
          :done="step > 3"
        >
          <q-form @submit="testVerify" v-if="!isEditing">
            <div class="row justify-center">
              <q-card class="q-pa-md bg-grey-3">
                <div class="row justify-center q-gutter-md">
                  <InputModel
                    v-model="companyName"
                    outliend
                    :label="t('person.companyName')"
                    icon="business"
                  />
                  <SelectModel
                    icon="category"
                    v-model="companyIndustry"
                    outliend
                    :label="t('person.industry')"
                    :options="industryOption"
                    use-input
                    @filter="filterIndustry"
                  />
                </div>
                <div class="q-my-md">
                  <input-model
                    v-model="companyPhone"
                    :label="t('person.phone')"
                    :rule-names="['phone']"
                  />
                  <input-model
                    v-model="companyEmail"
                    :label="t('person.email')"
                    :rule-names="['email', 'required']"
                  />
                </div>

                <div class="row justify-between q-gutter-md q-mb-md">
                  <select-model
                    v-model="companyCountry"
                    :label="t('person.country')"
                    :options="companyCountryOptions"
                    option-label="country"
                    option-value="country"
                    use-input
                    :input-debounce="0"
                    @filter="filterCompanyCountry"
                  />
                  <select-model
                    v-model="companyCity"
                    :label="t('person.city')"
                    :options="companyCityOptions"
                    :disable="!companyCountry"
                    use-input
                    :input-debounce="0"
                    @filter="filterCompanyCity"
                  />
                </div>
                <InputModel
                  v-model="companyWebsite"
                  :label="t('person.website')"
                />
                <div class="row justify-between q-mt-md">
                  <btn-model
                    icon="edit"
                    :label="t('actions.back')"
                    color="blue"
                    @click="editing"
                  />
                  <btn-model
                    :label="t('actions.next')"
                    icon="chevron_right"
                    color="green"
                    type="submit"
                  />
                </div>
              </q-card>
            </div>
          </q-form>
          <q-form @submit="testVerify" v-else>
            <div class="row justify-center">
              <q-card class="q-pa-md">
                <div class="row justify-center q-gutter-md">
                  <InputModel
                    v-model="companyName"
                    :label="t('person.companyName')"
                    icon="business"
                    variant="standard"
                  />
                  <SelectModel
                    icon="category"
                    v-model="companyIndustry"
                    variant="standard"
                    :label="t('person.industry')"
                    :options="industryOption"
                    use-input
                    @filter="filterIndustry"
                  />
                </div>
                <div class="">
                  <input-model
                    v-model="companyPhone"
                    :label="t('person.phone')"
                    variant="standard"
                    :rule-names="['phone']"
                  />
                  <input-model
                    v-model="companyEmail"
                    :label="t('person.email')"
                    variant="standard"
                    :rule-names="['email', 'required']"
                  />
                </div>

                <div class="row justify-between q-gutter-md">
                  <select-model
                    v-model="companyCountry"
                    varient="standard"
                    :label="t('person.country')"
                    :options="companyCountryOptions"
                    option-label="country"
                    option-value="country"
                    use-input
                    emit-value
                    map-options
                    :input-debounce="0"
                    @filter="filterCompanyCountry"
                  />
                  <select-model
                    v-model="companyCity"
                    varient="standard"
                    :label="t('person.city')"
                    :options="companyCityOptions"
                    :disable="!companyCountry"
                    use-input
                    :input-debounce="0"
                    @filter="filterCompanyCity"
                  />
                </div>
                <InputModel
                  v-model="companyWebsite"
                  :label="t('person.website')"
                  variant="standard"
                />
                <div class="row justify-between q-mt-md">
                  <btn-model
                    icon="edit"
                    :label="t('actions.back')"
                    color="blue"
                    @click="editing"
                  />
                  <btn-model
                    :label="t('actions.next')"
                    icon="chevron_right"
                    color="green"
                    type="submit"
                  />
                </div>
              </q-card>
            </div>
          </q-form>
        </q-step>
        <q-step
          :name="4"
          :title="t('person.summary')"
          icon="summarize"
          :done="step > 3"
        >
          <q-form>
            <div class="row justify-center">
              <q-card
                class="q-pa-lg"
                style="width: 100%; max-width: 550px; border-radius: 16px"
              >
                <div class="text-h6 q-mb-md">
                  {{ t("person.personalInformation") }}
                </div>
                <q-separator class="q-mb-md" />
                <div class="q-gutter-y-md q-mt-md">
                  <div class="row justify-between">
                    <div class="text-grey-7">{{ t("person.firstName") }}:</div>
                    <div class="text-weight-medium">{{ firstName }}</div>
                  </div>

                  <div class="row justify-between">
                    <div class="text-grey-7">{{ t("person.lastName") }}:</div>
                    <div class="text-weight-medium">{{ lastName }}</div>
                  </div>

                  <div class="row justify-between">
                    <div class="text-grey-7">{{ t("person.phone") }}:</div>
                    <div class="text-weight-medium">{{ phone }}</div>
                  </div>
                  <div class="row justify-between">
                    <div class="text-grey-7">{{ t("person.email") }}:</div>
                    <div class="text-weight-medium">{{ email }}</div>
                  </div>
                </div>
                <q-separator class="q-my-lg" />
                <div class="row justify-between">
                  <div class="text-grey-7">{{ t("person.field") }}:</div>
                  <div class="text-weight-medium">{{ field }}</div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.degree") }}:</div>
                  <div class="text-weight-medium">{{ degree }}</div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.company") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.companyName }}
                  </div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.position") }}:</div>
                  <div class="text-weight-medium">{{ position }}</div>
                </div>
                <q-separator class="q-my-lg" />
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.companyName") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.companyName }}
                  </div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.industry") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.industry }}
                  </div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.website") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.website }}
                  </div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.email") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.email }}
                  </div>
                </div>
                <div class="row justify-between q-mt-md">
                  <div class="text-grey-7">{{ t("person.phone") }}:</div>
                  <div class="text-weight-medium">
                    {{ selectedCompany?.phone }}
                  </div>
                </div>

                <div class="row justify-between q-gutter-sm q-mt-md">
                  <btn-model
                    icon="edit"
                    :label="t('actions.back')"
                    color="blue"
                    @click="editing"
                  />

                  <btn-model
                    icon="check"
                    :label="t('actions.verify')"
                    color="green"
                    @click="savePerson"
                  />
                </div>
                <div
                  v-if="saveError"
                  class="text-negative q-mt-sm"
                  role="alert"
                >
                  {{ saveError }}
                </div>
              </q-card>
            </div>
          </q-form>
        </q-step>
      </q-stepper>
    </div>
    <Dialog
      v-model="adddialog"
      :dialogtitle="t('person.savedTitle')"
      :dialogmessage="t('person.savedMessage')"
    />
  </q-page>
</template>

<style>
.registration-stepper .q-stepper__tab--done .q-stepper__label::after,
.registration-stepper .q-stepper__tab--done .q-stepper__dot::after,
.registration-stepper .q-stepper__tab--done .q-stepper__dot::before,
.registration-stepper .q-stepper__tab--active .q-stepper__dot::before {
  background: #008000 !important;
}
</style>

<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { Person } from "@/application/models/Person";
import { Company } from "@/application/models/Company";
import { useOption } from "@/components/composable/useOption";
import BtnModel from "@/components/BtnModel.vue";
import Dialog from "@/components/Dialog.vue";
import InputModel from "@/components/InputModel.vue";
import SelectModel from "@/components/SelectModel.vue";
import { computed, ref, watch, onMounted, nextTick } from "vue";
import {
  countryOptions,
  getCityOptions,
  filterOptions,
  industryOptions,
} from "@/components/composable/Options";
import { getallcompanies, addCompanyDB } from "@/services/companyServie";
import { addPersonDB } from "@/services/personServies";
const { t } = useI18n({ useScope: "global" });
const step = ref(1);
const isEditing = ref(false);
const firstName = ref("");
const lastName = ref("");
const phone = ref("");
const email = ref("");
const {
  country,
  filteredCountries: personCountryOptions,
  filterCountry: filterPersonCountry,
  city,
  filteredCities: personCityOptions,
  filterCity: filterPersonCity,
} = useOption();

const {
  country: companyCountry,
  filteredCountries: companyCountryOptions,
  filterCountry: filterCompanyCountry,
  city: companyCity,
  filteredCities: companyCityOptions,
  filterCity: filterCompanyCity,
} = useOption();
const { filterIndustry, filteredIndustry: industryOption } = useOption();
const { filterDegree, filtereddegree: degreeOptions } = useOption();
const {
  company,
  companyOptions,
  filteredCompany,
  filterCompany,
  loadCompanies,
  selectedCompany,
} = useOption();
const { filtereddepartment: departmentOptions, filterDepartment } = useOption();
const street = ref("");
const field = ref("");
const position = ref("");
const department = ref("");
const companyName = ref("");
const companyIndustry = ref("");
const degree = ref("");
const companyPhone = ref("");
const companyEmail = ref("");
const companyWebsite = ref("");
const adddialog = ref(false);

function resetForm() {
  newPerson.value = null;
  firstName.value = "";
  lastName.value = "";
  phone.value = "";
  email.value = "";
  country.value = "";
  city.value = "";
  street.value = "";
  field.value = "";
  degree.value = "";
  department.value = "";
  position.value = "";
  company.value = null;
}
// const selectedCompanyName = computed(() => {
//   return (
//     companyOptions.value.find((item) => item.id === company.value)
//       ?.companyName ?? ""
//   );
// });
function backStep() {
  step.value--;
}
function editing() {
  if (step.value === 4) {
    isEditing.value = false;
    step.value = 2;
    return;
  }

  isEditing.value = true;
  backStep();
}

const newPerson = ref<Partial<Person> | null>(null);
async function testVerify() {
  if (step.value === 1) {
    newPerson.value = {
      firstName: firstName.value,
      lastName: lastName.value,
      email: email.value,
      phone: phone.value,
      country: country.value,
      city: city.value,
      street: street.value,
    };
    step.value = 2;
    return;
  }
  if (step.value === 2) {
    newPerson.value = {
      ...newPerson.value,
      position: position.value,
      department: department.value,
      field: field.value,
      degree: degree.value,
    };
    if (company.value) {
      step.value = 4;
      newPerson.value = {
        ...newPerson.value,
        companyId: company.value,
      };
    }
    return;
  }
  if (step.value === 3) {
    try {
      const newCompany: Company = {
        id: "",
        companyName: companyName.value,
        industry: companyIndustry.value,
        email: companyEmail.value,
        phone: companyPhone.value,
        website: companyWebsite.value,
        city: companyCity.value,
        country: companyCountry.value,
      };

      const savedCompany = await addCompanyDB(newCompany);
      company.value = savedCompany.id;
      companyOptions.value.push(savedCompany);
      filteredCompany.value = [...companyOptions.value];
      if (company.value) {
        newPerson.value = {
          ...newPerson.value,
          companyId: company.value,
        };
      }
      step.value = 4;
    } catch (error) {
      console.error("Company couldnt save:", error);
    }
  }
}
const saveError = ref("");
async function savePerson() {
  if (!newPerson.value) return;

  saveError.value = "";
  try {
    await addPersonDB(newPerson.value);
    adddialog.value = true;
    resetForm();
    step.value = 1;
  } catch (error) {
    saveError.value = "Die Person konnte nicht gespeichert werden.";
    console.error("Could not save person", error);
  }
}

function addNewCompany() {
  step.value = 3;
  company.value = null;
}
onMounted(async () => {
  loadCompanies();
});
</script>
