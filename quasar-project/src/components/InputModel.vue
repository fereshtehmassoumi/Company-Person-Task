<template>
  <q-input
    class="col"
    v-model="InputModel"
    :label="label"
    :type="type"
    :rules="props.ruleNames?.map((name) => rules[name]) ?? []"
    :borderless="variant === 'borderless'"
    :outlined="variant === 'outlined'"
    :readonly="readonly"
    :color="color"
    bg-color="white"
   :filled="!variant"
:rounded="!variant"
  >
    <template v-slot:label
      >{{ label }}
      <span v-if="props.ruleNames?.includes('required')" class="text-red"
        >*</span
      >
    </template>
    <template #prepend
      ><q-icon color="black" :name="icon" />
      <span class="q-mr-sm text-grey-7 text-body1">{{ text }}</span>
    </template>
  </q-input>
</template>

<script setup lang="ts">
const InputModel = defineModel<string>({ required: true });
const props = withDefaults(
  defineProps<{
    color?: string;
    label?: string;
    text?: string;
    readonly?: boolean;
    variant?: "borderless" | "standard" | "outlined";
    type?:
      | "text"
      | "email"
      | "tel"
      | "url"
      | "password"
      | "number"
      | "search"
      | "textarea"
      | "time"
      | "date"
      | "datetime-local"
      | "file";
    icon?: string;
    ruleNames?: Array<
      "email" | "phone" | "website" | "required" | "startwithtext"
    >;
  }>(),
  {
    type: "text",
    readonly: false,
    ruleNames: () => [],
  },
);
const rules = {
  email: (val: string) => /.+@.+\..+/.test(val) || "Please enter a valid Email",
  phone: (val: string) =>
    !val?.trim() ||
    /^0\d{11}$/.test(val) ||
    "The telephone number must start with 0 and contain 12 digits",
  website: (val: string) =>
    !val?.trim() ||
    /^(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.(com|de|net|org)$/.test(val) ||
    "Please enter a valid website",
  required: (val: string) => !!val?.trim() || "Field is required",
  startwithtext: (val: string) =>
    /^[a-zA-Z]/.test(val) || "Field start with text",
};
</script>
<style scoped>
.q-field--filled :deep(.q-field__control:hover::before) {
  background-color: transparent;
}
</style>