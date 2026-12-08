<template>
  <div class="row justify-center q-mt-xl q-pa-sm">
    <q-card
      class="q-pa-md bg-grey-3 shadow-3"
      style="width: 100%; max-width: 650px"
    >
      <div class="row items-center justify-center q-gutter-sm">
        <q-icon name="add_business" size="30px" color="teal" />
        <h1 class="text-h6 q-my-none">{{ t("nav.New Company") }}</h1>
      </div>

      <q-form
        ref="companyForm"
        class="q-mt-md q-gutter-md"
        @submit="submitCompanyForm"
      >
        <div class="row q-col-gutter-md q-pa-sm">
          <div class="col-12 col-sm-6">
            <InputModel
              v-model="form.name"
              :label="t('person.companyName')"
              :rule-names="['required', 'startwithtext']"
            />
          </div>
          <div class="col-12 col-sm-6">
            <SelectModel
              v-model="form.industry"
              :label="t('person.industry')"
              :options="filteredIndustry"
              @filter="filterIndustry"
            />
          </div>
        </div>
        <InputModel
          v-model="form.email"
          :label="t('person.email')"
          icon="email"
          :rule-names="['email', 'required']"
        />
        <InputModel
          v-model="form.phone"
          :label="t('person.phone')"
          icon="phone"
          :rule-names="['phone']"
        />
        <InputModel
          v-model="form.website"
          :label="t('person.website')"
          icon="language"
          :rule-names="['website']"
        />
        <div class="row q-col-gutter-md q-ml-sm">
          <div class="col-12 col-sm-6">
            <SelectModel
              v-model="form.country"
              :label="t('person.country')"
              :options="filteredCountries"
              :input-debounce="0"
              @filter="filterCountry"
            />
          </div>
          <div class="col-12 col-sm-6">
            <SelectModel
              v-model="form.city"
              :label="t('person.city')"
              :options="filteredCities"
              :input-debounce="0"
              :disable="!form.country"
              @filter="filterCity"
            />
          </div>
        </div>
        <q-banner
          v-if="errorMessage"
          role="alert"
          class="bg-red-1 text-negative rounded-borders"
        >
          {{ errorMessage }}
        </q-banner>
        <div class="row justify-between">
          <BtnModel
            :label="t('actions.clear')"
            :disable="isSaving"
            @click="clearForm"
          />
          <q-btn
            type="submit"
            rounded
            color="green-6"
            :label="t('actions.create')"
            :loading="isSaving"
          />
        </div>
      </q-form>
    </q-card>
  </div>

  <Dialog
    v-model="showSavedDialog"
    :dialogtitle="t('companyForm.savedTitle')"
    :dialogmessage="t('companyForm.savedMessage', { name: savedName })"
    icon="check_circle"
  />
  <Dialog
    v-model="showRestoreDialog"
    :dialogtitle="t('companyForm.restoreTitle')"
    :dialogmessage="t('companyForm.restoreMessage')"
    :show-o-k="false"
    show-yes-no
    @yes="restoreDraft"
    @no="clearDraft"
  />
</template>

<script setup lang="ts">
import { nextTick, onMounted, reactive, ref, watch } from "vue";
import { useI18n } from "vue-i18n";
import type { QForm } from "quasar";
import type { Company } from "@/application/models/Company";
import BtnModel from "@/components/BtnModel.vue";
import Dialog from "@/components/Dialog.vue";
import InputModel from "@/components/InputModel.vue";
import SelectModel from "@/components/SelectModel.vue";
import { useFormDraft } from "@/components/composable/useFromDraft";
import { useOption } from "@/components/composable/useOption";
import { addCompanyDB, getallcompanies } from "@/services/companyServie";

const { t } = useI18n();
const emit = defineEmits<{ saved: [] }>();

function emptyForm() {
  return {
    name: "",
    industry: "",
    email: "",
    phone: "",
    website: "",
    country: "",
    city: "",
  };
}

const {
  country,
  city,
  filteredCountries,
  filteredCities,
  filteredIndustry,
  filterCountry,
  filterCity,
  filterIndustry,
} = useOption();
const form = reactive({ ...emptyForm(), country, city });
const companyForm = ref<QForm | null>(null);
const isSaving = ref(false);
const errorMessage = ref("");
const savedName = ref("");
const showSavedDialog = ref(false);
const showRestoreDialog = ref(false);
const { checkDraft, clearDraft, loadDraft, saveDraft } = useFormDraft<
  ReturnType<typeof emptyForm>
>("company-format-draft");

watch(form, () => {
  if (Object.values(form).some((value) => value?.trim())) {
    saveDraft({ ...form });
  } else {
    clearDraft();
  }
});

onMounted(() => {
  showRestoreDialog.value = checkDraft();
});

async function restoreDraft() {
  const draft = loadDraft();
  if (!draft) return;

  const { city: savedCity, ...fields } = draft;
  Object.assign(form, emptyForm(), fields);
  await nextTick();
  form.city = savedCity ?? "";
}

function clearForm() {
  Object.assign(form, emptyForm());
  companyForm.value?.resetValidation();
  errorMessage.value = "";
  clearDraft();
}

async function submitCompanyForm() {
  if (isSaving.value) return;
  errorMessage.value = "";
  isSaving.value = true;

  const { name, ...fields } = form;
  const company = { ...fields, companyName: name.trim() };
  try {
    const companies: Company[] = await getallcompanies();
    if (
      companies.some(
        (existing) =>
          existing.companyName?.trim().toLowerCase() ===
          company.companyName.toLowerCase(),
      )
    ) {
      errorMessage.value = t("companyForm.duplicate", {
        name: company.companyName,
      });
      return;
    }

    await addCompanyDB(company);
    savedName.value = company.companyName;
    clearForm();
    showSavedDialog.value = true;
    emit("saved");
  } catch (error) {
    console.error("Could not create company", error);
    errorMessage.value = t("companyForm.saveError");
  } finally {
    isSaving.value = false;
  }
}
</script>
