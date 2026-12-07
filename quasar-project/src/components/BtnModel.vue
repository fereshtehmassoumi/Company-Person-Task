<template>
  <q-btn
    :outline="outline"
    :round="shape === 'round'"
    :rounded="shape === 'rounded'"
    :color="color"
    :icon="icon"
    :label="label"
    :disable="disable"
    :to="to"
    v-close-popup="Vclosepopup"
    :padding="pading"
    @click="$emit('click')"
    ><slot />

  </q-btn>
</template>

<script setup lang="ts">
withDefaults(
  defineProps<{
    pading?:string;
    outline?: true;
    icon?: string;
    label?: string;
    color?: string;
    to?: string;
    disable?: boolean;
    Vclosepopup?: boolean;
    shape?: "round" | "rounded" | "normal";
  }>(),
  { shape: "rounded", Vclosepopup: false, disable: false },
);
defineEmits<{ click: [] }>();
</script>
