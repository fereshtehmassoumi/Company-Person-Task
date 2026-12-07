<template>
  <q-select
    v-model="selectModel"
    class="col"
    bg-color="white"
filled
    :outlined="varient === 'outlined'"
    :standard="varient === 'standard'"
    rounded
    :label="label"
    :options="checkoption"
    :option-label="optionLabel"
    :option-value="optionValue"
    :emit-value="emitValue"
    :map-options="mapOptions"
    use-input
    :input-debounce="inputDebounce"
    :disable="disable"
    @filter="handleFilter"
  >
    <template v-if="icon" #prepend>
      <q-icon :name="icon"  color="black"/>
    </template>
    <template #option="scope">
      <q-item
        v-if="scope.opt.isCreateOption === true"
        clickable
        @click.stop="handelcreate"
      >
        <q-item-section>
          <q-item-label>
            {{ scope.opt.name }}
          </q-item-label>
        </q-item-section>
      </q-item>
      <q-item v-else v-bind="scope.itemProps">
        <q-item-section>
          <q-item-label>
            {{
              typeof scope.opt === "string"
                ? scope.opt
                : scope.opt[optionLabel ?? "label"]
            }}
          </q-item-label>
        </q-item-section>
        <slot name="option-side" :option="scope.opt"/>
      </q-item>
    </template>
  </q-select>
</template>

<script setup lang="ts">
import { computed } from "vue";
type SelectOption = string | Record<string, unknown>;

const props = withDefaults(
  defineProps<{
    icon?: string;
    label: string;
    options: SelectOption[];
    optionLabel?: string;
    optionValue?: string;
    emitValue?: boolean;
    mapOptions?: boolean;
    useInput?: boolean;
    inputDebounce?: number;
    disable?: boolean;
    varient?: "outlined" | "standard";
    showButton?: boolean;
  }>(),
  {
    showButton: false,
    varient: "outlined",
    emitValue: false,
    mapOptions: false,
    useInput: false,
    inputDebounce: 300,
  },
);
const checkoption = computed(() => {
  console.log("Select label:", props.label);
  console.log("emitValue:", props.emitValue);
  console.log("optionValue:", props.optionValue);
  if (props.showButton) {
    return [...props.options, { name: "+ New Company", isCreateOption: true }];
  }

  return props.options;
});
const selectModel = defineModel<string | null>({ default: null });
const emit = defineEmits<{
  filter: [val: string, update: (callback: () => void) => void];
  create: [];
}>();

// function handleFilter(val: string, update: (callback: () => void) => void) {
//   update(() => {
//     emit("filter", val, () => {});
//   });
// }
function handleFilter(val: string, update: (callback: () => void) => void) {
  emit("filter", val, update);
}
function handelcreate() {
  emit("create");
}
</script>
