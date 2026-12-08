<template>
  <q-page class="q-pa-md">
    <div class="text-h5 text-center q-my-md">short links and reports</div>
    <div class="column">
      <div class="row justify-center q-col-gutter-md">
        <div class="col-8 col-sm-2">
          <q-card class="q-pa-md">
            <q-btn
              :label="t('actions.Show employees')"
              icon="person"
              flat
              color="green-8"
              to="/PersonTable"
            />
          </q-card>
        </div>

        <div class="col-8 col-sm-2 ">
          <q-card class="q-pa-md">
            <q-btn
              :label="t('actions.Show companies')"
              icon="business"
              flat
              color="green-8"
              to="/CompanyTable"
          /></q-card>
        </div>

        <div class="col-8 col-sm-2">
          <q-card class="q-pa-md shadow-3">
            <q-btn
              :label="t('task.Assign tasks to employees')"
              icon="task"
              flat
              color="green-8"
              to="/AssignTask"
            />
          </q-card>
        </div>
      </div>
      <div class="row justify-center q-col-gutter-md">
        <div class="col-8 col-sm-2">
          <q-card class="q-pa-md shadow-3">
            <q-expansion-item>
              <template #header>
                <q-item-section avatar>
                  <q-avatar
                    icon="group"
                    color="green"
                    text-color="white"
                  ></q-avatar>
                </q-item-section>

                <q-item-section class="text-h6"> {{t('actions.Employee report')}} </q-item-section>
              </template>
              <q-card>
                <q-card-section
                  v-for="company in companiesWithEmployees"
                  :key="company.id"
                  class="q-gutter-md"
                >
                  <div class="text-weight-medium">
                    {{ company.companyName }} : {{ company.employees?.length ?? 0 }}
                  </div>
                </q-card-section>
              </q-card>
            </q-expansion-item>
          </q-card>
        </div>

        <div class="col-8 col-sm-2">
          <q-card class="q-pa-md shadow-3">
            <q-expansion-item>
              <template #header>
                <q-item-section avatar>
                  <q-avatar
                    icon="business"
                    color="green"
                    text-color="white"
                  ></q-avatar>
                </q-item-section>

                <q-item-section class="text-h6"> {{t('actions.Company report')}} </q-item-section>
              </template>
              <q-card>
                <q-card-section
                  v-for="[industry, count] in companyByIndustry"
                  :key="industry"
                  class="q-gutter-md"
                >
                  <div class="text-weight-medium">{{ industry }} : {{ count }} </div>
                </q-card-section>
              </q-card>
            </q-expansion-item>
          </q-card>
        </div>

        <div class="col-8 col-sm-2">
          <q-card class="q-pa-md shadow-3">
            <q-expansion-item>
              <template #header>
                <q-item-section avatar>
                  <q-avatar
                    icon="picture_as_pdf"
                    color="green"
                    text-color="white"
                  ></q-avatar>
                </q-item-section>

                <q-item-section class="text-h6"> {{t('actions.Task report')}} </q-item-section>
              </template>
              <q-list separator>
                <q-item>
                  <q-item-section>{{
                    t("actions.Total nummber of tasks: ")
                  }}</q-item-section>
                  <q-item-section side>{{ tasks.length }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>{{
                    t("actions.Nummber of assigned tasks: ")
                  }}</q-item-section>
                  <q-item-section side>{{ assignedTaskCount }}</q-item-section>
                </q-item>
                <q-item>
                  <q-item-section>{{
                    t("actions.Nummber of not assigned tasks: ")
                  }}</q-item-section>
                  <q-item-section side>{{
                    tasks.length - assignedTaskCount
                  }}</q-item-section>
                </q-item>
              </q-list>
            </q-expansion-item>
          </q-card>
        </div>
      </div>
    </div>
  </q-page>
</template>
<script setup lang="ts">
import { useI18n } from "vue-i18n";
import { computed, onMounted } from "vue";
import { getallTask } from "@/services/taskService";
import { getallcompanies, getcompanyPerPerson } from "@/services/companyServie";
import { Company } from "@/application/models/Company";
import { useList } from "@/components/composable/useList";
const { t } = useI18n({ useScope: "global" });
const employeeReport = useList(getcompanyPerPerson);
const companyReport = useList<Company>(getallcompanies);
const taskReport = useList(getallTask);
const companyByIndustry = computed(() => {
  const counts = new Map<string, number>();
  for (const company of companyReport.data.value) {
    const industry = company.industry?.trim() || "—";
    counts.set(industry, (counts.get(industry) ?? 0) + 1);
  }

  return [...counts];
});
const companiesWithEmployees = employeeReport.data;
const tasks = taskReport.data;
const assignedTaskCount = computed(
  () => tasks.value.filter((task) => task.assigned).length,
);

onMounted(() => {
  void employeeReport.reload();
  void companyReport.reload();
  void taskReport.reload();
});
</script>
