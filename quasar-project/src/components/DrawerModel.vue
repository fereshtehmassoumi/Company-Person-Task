<template>
  <q-drawer
    :model-value="DrawerModel"
    @update:model-value="DrawerModel = $event"
    side="right"
    :width="$q.screen.lt.sm ? $q.screen.width : expanded ? 1200 : width"
    bordered
    overlay
  >
    <div class="column no-wrap full-height bg-grey-3">
      <div class="col-auto row justify-end items-center q-pa-sm">
        <q-btn
          v-if="expandable"
          flat
          round
          :icon="expanded ? 'close_fullscreen' : 'open_in_full'"
          @click="toggleWidth"
        />

        <q-btn
          flat
          round
          icon="close"
          aria-label="Close drawer"
          @click="DrawerModel = false"
        />
      </div>
      <div class="col" style="min-height: 0">
        <slot />
      </div>
    </div>
  </q-drawer>
</template>

<script setup lang="ts">
import { ref, watch } from "vue";
const DrawerModel = defineModel<boolean>({ required: true });
const expanded = ref(false);
function toggleWidth() {
  expanded.value = !expanded.value;
}
watch(DrawerModel, (isOpen) => {
  if (!isOpen) expanded.value = false;
});
withDefaults(defineProps<{ width?: number; expandable?: boolean }>(), {
  width: 420,
  expandable: false,
});
</script>
