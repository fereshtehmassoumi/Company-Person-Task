<template>
  <q-page class="bg-grey-4 q-pa-md">
    <div class="justify-center">
      <div class="column justify-center items-center q-my-md">
        <div class="text-h6">
          <q-icon name="admin_panel_settings" color="blue" size="35px" />{{
            t("task.Task management")
          }}
        </div>
        <div class="text-body2 text-grey-7 q-mb-sm">
          {{ t("task.Assign tasks to employees") }}
        </div>
      </div>

      <div class="row justify-center q-gutter-xl">
        <q-card class="items-center" style="width: 100%; max-width: 750px">
          <div class="bg-grey-8 justify-center">
            <div class="row justify-center q-gutter-md">
              <q-icon name="task_alt" size="30px" />
              <div class="text-h5 text-center q-mt-md">
                {{ t("task.Tasks") }}
              </div>
              <q-icon name="filter_list" size="24px" class="cursor-pointer">
                <q-menu class="bg-white">
                  <q-list>
                    <q-item
                      v-for="option in ['Assign', 'Not Assign', 'All']"
                      :key="option"
                      clickable
                      dense
                      v-close-popup
                      @click="taskOption = option"
                    >
                      <q-item-section>{{ option }}</q-item-section>
                    </q-item>
                  </q-list>
                </q-menu>
              </q-icon>
            </div>
            <div class="text-caption text-center q-mt-xs">
              Select one or more tasks
            </div>
          </div>

          <div class="row q-col-gutter-md q-ml-sm q-mt-md">
            <q-card
              v-for="task in filteredTasks"
              :key="task.id"
              class="col-12 col-md-5 bg-green-3 q-ml-md q-mb-md column"
            >
              <q-card-section class="bg-green-9 q-mr-md">
                <div class="row justify-between q-gutter-md no-wrap">
                  <q-checkbox
                    v-if="!task.assigned"
                    :model-value="selectedTaskIds.includes(task.id)"
                    @update:model-value="
                      (checked) => {
                        if (checked) {
                          selectedTaskIds.push(task.id);
                        } else {
                          selectedTaskIds = selectedTaskIds.filter(
                            (id) => id != task.id,
                          );
                        }
                      }
                    "
                    color="primary"
                  />
                  <div class="text-h7">{{ task.taskName }}</div>
                  <q-badge
                    :color="
                      task.priority === 'High'
                        ? 'positive'
                        : task.priority === 'Middle'
                          ? 'warning'
                          : 'negative'
                    "
                    :label="task.priority"
                  />
                </div>
              </q-card-section>
              <q-card-section>
                <div class="row q-gutter-sm no-wrap">
                  <q-icon name="schedule" size="22px" />
                  <div class="text-body1">Start : {{ task.startTime }}</div>
                </div>
                <div class="row q-gutter-sm no-wrap">
                  <q-icon name="event" size="22px" />

                  <div class="text-body1">
                    Expected days : {{ task.executeDuration }}
                  </div>
                </div>
              </q-card-section>
              <q-card-section
                v-if="task.responsibleId && personNames.has(task.responsibleId)"
              >
                <div class="text-body1">
                  Responsible: {{ personNames.get(task.responsibleId) }}
                </div>
              </q-card-section>
              <q-card-actions align="between" class="q-mt-auto">
                <btn-model
                  icon="edit"
                  shape="round"
                  flat
                  color="blue"
                  @click="editTask(task)"
                />
                <btn-model
                  icon="delete"
                  shape="round"
                  flat
                  color="red"
                  @click="removeTask(task)"
                />
              </q-card-actions>
            </q-card>
          </div>
        </q-card>
        <div class="row justify-center items-start">
          <btn-model
            label="RESPONSIBLE"
            icon="east"
            color="teal"
            :disable="isAssigning"
            @click="assign"
          />
        </div>
        <q-card class="" style="width: 100%; max-width: 750px">
          <div class="justify-center bg-grey-8">
            <div class="row justify-center q-gutter-md no-wrap">
              <q-icon name="person" size="30px"></q-icon>
              <div class="text-h5 text-center q-mt-md">Person</div>
            </div>
            <div class="text-caption text-center q-mt-xs">
              Select one person
            </div>
          </div>
          <div class="row q-col-gutter-md q-ml-md q-mt-md">
            <q-card
              style="width: 300px"
              v-for="person in personTaskStore.persons"
              :key="person.id"
              class="bg-blue-2 q-mb-md q-ml-md"
            >
              <q-card-section class="bg-blue-8 q-mr-md">
                <div class="row q-gutter-md no-wrap">
                  <q-checkbox
                    :model-value="selectedPersonId === person.id"
                    @update:model-value="
                      (checked) => {
                        if (checked) {
                          selectedPersonId = person.id;
                        } else {
                          selectedPersonId = null;
                        }
                      }
                    "
                    color="primary"
                  />
                  <div class="text-h6">{{ person.firstName }}</div>
                  <div class="text-h6">{{ person.lastName }}</div>
                </div>
              </q-card-section>
              <q-card-section>
                <div>Field: {{ person.field }}</div>
                <div class="text-weight">
                  Department: {{ person.department }}
                </div>
                <div v-if="person.country || person.city">
                  {{ [person.city, person.country].filter(Boolean).join(", ") }}
                </div>
              </q-card-section>
            </q-card>
          </div>
        </q-card>
      </div>
    </div>

    <DrawerModel v-model="rightDrawerShow">
      <q-card class="edit-task-card">
        <q-card-section class="bg-red-2 text-center q-py-md">
          <div class="text-h6 text-weight-bold text-grey-9">
            <q-icon name="edit" size="sm" class="q-mr-sm" />
            Edit Task
          </div>
          <div class="text-caption text-grey-7">
            Update your task information
          </div>
        </q-card-section>
        <q-card-section class="q-gutter-md">
          <InputModel
            v-model="selectTaskEdit.taskName"
            label="Task name"
            variant="standard"
          />
          <InputModel
            v-model="selectTaskEdit.startTime"
            label="Start time"
            variant="standard"
          />
          <InputModel
            v-model="selectTaskEdit.executeDuration"
            label="Duration (days)"
            variant="standard"
          />
          <div class="row justify-between q-gutter-md">
            <q-select
              v-model="selectTaskEdit.priority"
              :options="['High', 'Middle', 'Low']"
              label="Priority"
              standard
              emit-value
              map-options
            />
            <q-select
              v-model="selectTaskEdit.status"
              label="Status"
              :options="['Not Started', 'In Process', 'Finish']"
              standard
              emit-value
              map-options
            />
          </div>
          <InputModel
            v-model="selectTaskEdit.detail"
            label="Details"
            variant="standard"
          />
          <SelectModel
            v-model="selectTaskEdit.responsibleId"
            varient="standard"
            :options="filteredPerson"
            label="Select a person"
            option-value="value"
            option-label="label"
            use-input
            emit-value
            clearable
            :map-options="true"
            :input-debounce="0"
            @filter="filterPerson"
          />
        </q-card-section>
        <q-card-actions align="between" class="q-pa-md">
          <BtnModel
            label="Cancel"
            color="blue"
            icon="close"
            @click="rightDrawerShow = false"
          />
          <BtnModel
            label="Save"
            color="green"
            icon="save"
            :disable="isSavingTask"
            @click="saveTaskEdit"
          />
        </q-card-actions>
      </q-card>
    </DrawerModel>
    <Dialog
      v-model="showDeleteTaskDialog"
      dialogtitle="Warning"
      dialogmessage="Are you sure to delete a Task?"
      :show-o-k="false"
      show-yes-no
      @yes="removeTaskFromDB"
      @no="showDeleteTaskDialog = false"
    />
    <Dialog
      v-model="showTaskError"
      dialogtitle="Warning"
      :dialogmessage="taskError"
    />
  </q-page>
</template>
<script setup lang="ts">
import { computed, onMounted, ref } from "vue";
import { usePersonTaskStore } from "@/Stores/personTaskStore";
import InputModel from "@/components/InputModel.vue";
import BtnModel from "@/components/BtnModel.vue";
import Dialog from "@/components/Dialog.vue";
import SelectModel from "@/components/SelectModel.vue";
import DrawerModel from "@/components/DrawerModel.vue";
import { assignTasks, deleteTask, updateTask } from "@/services/taskService";
import type { Task } from "@/application/models/Task";
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
const personTaskStore = usePersonTaskStore();
const taskOption = ref("All");
const selectedTaskIds = ref<string[]>([]);
const selectedPersonId = ref<string | null>(null);
const rightDrawerShow = ref(false);
const showDeleteTaskDialog = ref(false);
const showTaskError = ref(false);
const taskError = ref("");
const isSavingTask = ref(false);
const isAssigning = ref(false);
const selectTaskDelete = ref<Task | null>(null);
const selectTaskEdit = ref<Task>({
  id: "",
  taskName: "",
  startTime: "",
  executeDuration: "",
  priority: "",
  detail: "",
  assigned: false,
  responsibleId: null,
  status: "Not Started",
});

const allPersonOptions = computed(() =>
  personTaskStore.persons.map((person) => ({
    label: `${person.firstName} ${person.lastName}`,
    value: person.id,
  })),
);
const personNames = computed(
  () =>
    new Map(allPersonOptions.value.map(({ value, label }) => [value, label])),
);
const filteredPerson = ref<{ label: string; value: string }[]>([]);

function filterPerson(value: string, update: (callback: () => void) => void) {
  update(() => {
    const search = value.trim().toLowerCase();
    filteredPerson.value = allPersonOptions.value.filter(({ label }) =>
      label.toLowerCase().includes(search),
    );
  });
}

function editTask(task: Task) {
  const status = task.status?.toLowerCase();
  selectTaskEdit.value = {
    ...task,
    startTime: task.startTime ?? "",
    executeDuration: task.executeDuration ?? "",
    priority: task.priority ?? "",
    detail: task.detail ?? "",
    responsibleId: task.responsibleId ?? null,
    status:
      status === "in process"
        ? "In Process"
        : status === "finish"
          ? "Finish"
          : "Not Started",
  };
  filteredPerson.value = [...allPersonOptions.value];
  rightDrawerShow.value = true;
}

function reportTaskError(error: unknown) {
  taskError.value =
    error instanceof Error ? error.message : "Task operation failed.";
  showTaskError.value = true;
}

async function saveTaskEdit() {
  if (!selectTaskEdit.value.id || isSavingTask.value) return;

  isSavingTask.value = true;
  try {
    await updateTask(selectTaskEdit.value);
    rightDrawerShow.value = false;
    await personTaskStore.fetchtasks();
  } catch (error) {
    reportTaskError(error);
  } finally {
    isSavingTask.value = false;
  }
}

function removeTask(task: Task) {
  selectTaskDelete.value = task;
  showDeleteTaskDialog.value = true;
}

async function removeTaskFromDB() {
  const taskId = selectTaskDelete.value?.id;
  if (!taskId) return;
  selectTaskDelete.value = null;

  try {
    await deleteTask(taskId);
    showDeleteTaskDialog.value = false;
    selectedTaskIds.value = selectedTaskIds.value.filter((id) => id !== taskId);
    await personTaskStore.fetchtasks();
  } catch (error) {
    reportTaskError(error);
  }
}

async function assign() {
  if (isAssigning.value) return;

  const personId = selectedPersonId.value;
  const taskIds = selectedTaskIds.value;
  if (!personId || !taskIds.length) {
    reportTaskError(new Error("Select a person and at least one task."));
    return;
  }

  isAssigning.value = true;
  try {
    await assignTasks(personId, taskIds);
    selectedTaskIds.value = [];
    selectedPersonId.value = null;
    await personTaskStore.fetchtasks();
  } catch (error) {
    reportTaskError(error);
  } finally {
    isAssigning.value = false;
  }
}

const filteredTasks = computed(() => {
  if (taskOption.value === "Assign") {
    return personTaskStore.tasks.filter((task) => task.assigned === true);
  }
  if (taskOption.value === "Not Assign") {
    return personTaskStore.tasks.filter((task) => task.assigned !== true);
  }
  return personTaskStore.tasks;
});

onMounted(async () => {
  await Promise.all([
    personTaskStore.fetchpersons(),
    personTaskStore.fetchtasks(),
  ]);
});
</script>
