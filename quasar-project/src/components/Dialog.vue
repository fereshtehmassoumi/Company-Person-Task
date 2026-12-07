<template>
  <q-dialog
    :model-value="modelValue"
    @update:model-value="$emit('update:modelValue', $event)"
  >
    <q-card style="min-width: min(400px, 80vw)">
      <q-card-section>
        <div class="row justify-center q-gutter-sm">
          <q-icon :name="icon" color="green" size="30px" />
          <div class="text-h6">{{ dialogtitle }}</div>
        </div> </q-card-section
      ><q-card-section
        ><div class="text-h7">
          {{ dialogmessage }}
        </div></q-card-section
      >
      <q-card-actions align="right">
        <BtnModel
          v-if="showOK"
          label="Ok"
          color="primary"
          :Vclosepopup="true"
          @click="$emit('Ok')"
        />
        <template v-if="showYesNo">
          <BtnModel
           :label="t('actions.No')"
            color="green"
            :Vclosepopup="true"
            @click="$emit('no')"
          />
          <BtnModel
            :label="t('actions.Yes')"
            color="red"
            :Vclosepopup="true"
            @click="$emit('yes')"
          />
        </template>
      </q-card-actions>
    </q-card>
  </q-dialog>
</template>
<script setup lang="ts">
import BtnModel from "@/components/BtnModel.vue";
import { useI18n } from "vue-i18n";
const { t } = useI18n({ useScope: "global" });
withDefaults(
  defineProps<{
    modelValue: boolean;
    icon?: string;
    dialogtitle?: string;
    dialogmessage: string;
    showOK?: boolean;
    showYesNo?: boolean;
    control?: boolean;
  }>(),
  {
    icon: "warning",
    dialogtitle: "Warning",
    showOK: true,
    showYesNo: false,
    control: false,
  },
);
defineEmits<{
  "update:modelValue": [value: boolean];
  Ok: [];
  yes: [];
  no: [];
}>();
</script>
