<template>
  <q-page>
    <div class="row justify-center q-pa-md">
      <q-card
        class="justify-center q-pa-sm bg-grey-3"
        style="width: 100%; max-width: 450px"
      >
        <div class="column justify-center items-center">
          <div class="text-h6">
            <q-icon name="task_alt" color="teal" size="25px" />Task Form
          </div>
          <div class="text-body2 text-grey-7 q-mb-sm">Enter Task deteils</div>
        </div>
        <q-form ref="taskForm" @submit="save">
          <div class="row justify-center">
            <div class="col-8">
              <input-model
                v-model="taskName"
                label="Task name"
                :rule-names="['required']"
              />
            </div>
            <div class="row q-gutter-md">
              <input-model v-model="startTime" label="Start time" />
              <input-model
                v-model="executeDuration"
                label="Excecute duration per days"
              />
            </div>
            <div class="col-8 q-my-md">
              <q-select
                outlined
                rounded
                bg-color="white"
                label="select the periority"
                v-model="periority"
                :options="['High', 'Middle', 'Low']"
              />
            </div>
            <div class="col-12 q-mb-md">
              <input-model v-model="detail" label="Enter details and goals" />
            </div>

            <div class="row q-gutter-lg">
              <btn-model
                icon="delete"
                label="Clear"
                color="red"
                :disable="isSaving"
                @click="remove"
              />
              <q-btn type="submit" rounded icon="save" label="Save" color="green" :loading="isSaving" />
            </div>
            <div v-if="saveError" class="col-12 q-mt-md text-negative" role="alert">
              {{ saveError }}
            </div>
          </div>
        </q-form>
      </q-card>
    </div>
    <Dialog
      v-model="adddialog"
      dialogtitle="Task saved"
      dialogmessage="The task was added successfully."
    />
  </q-page>
</template>
<script setup lang="ts">
import BtnModel from "@/components/BtnModel.vue";
import Dialog from "@/components/Dialog.vue";
import InputModel from "@/components/InputModel.vue";
import { addTaskDB } from "@/services/taskService";
import type { QForm } from "quasar";
import { ref } from "vue";
const taskForm = ref<QForm | null>(null);
const taskName = ref("");
const startTime = ref("");
const executeDuration = ref("");
const periority = ref("");
const detail = ref("");
const adddialog = ref(false);
const isSaving = ref(false);
const saveError = ref("");
function remove() {
  taskName.value = "";
  startTime.value = "";
  executeDuration.value = "";
  periority.value = "";
  detail.value = "";
  saveError.value = "";
  taskForm.value?.resetValidation();
}
async function save() {
  if (isSaving.value) return;
  isSaving.value = true;
  saveError.value = "";
  try {
    await addTaskDB({
      taskName: taskName.value.trim(),
      startTime: startTime.value,
      executeDuration: executeDuration.value,
      periority: periority.value,
      detail: detail.value,
      selected: false,
      assigned: false,
      responsibleId: null,
      status: "Not Started",
    });
    remove();
    adddialog.value = true;
  } catch (error) {
    saveError.value = error instanceof Error ? error.message : "Could not save task.";
  } finally {
    isSaving.value = false;
  }
}
</script>
