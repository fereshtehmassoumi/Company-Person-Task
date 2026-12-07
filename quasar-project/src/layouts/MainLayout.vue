<template>
  <q-layout view="lHh Lpr lFf">
    <q-header elevated>
      <q-toolbar class="bg-grey-7">
        <q-btn
          flat
          dense
          round
          color="black"
          icon="menu"
          :aria-label="t('actions.menu')"
          @click="toggleLeftDrawer"
        />

        <q-toolbar-title
          class="text-green-5"
          style='font-family: "Times New Roman&quot, serif'
        >
          <div class="row items-center q-gutter-md">
            <div class="text-h4">SCHAEFFLER</div>
            <div class="row items-center q-gutter-xs">
              <q-icon :name="currentPage.icon" color="green" size="24px" />
              <span class="text-white">
                {{ currentPage.title }}
              </span>
            </div>
            <div class="row justify-between q-ml-auto">
              <BtnModel
                round
                :icon="
                  locale === 'de' ? 'img:/flags/DE.png' : 'img:/flags/GB.png'
                "
                dense
                flat
                size ="20px"
                color="white"
              >
                <q-menu>
                  <div
                    class="column q-pa-sm q-gutter-sm"
                    style="width: min(220px, 80vw)"
                  >
                    <InputModel
                      v-model="languageSearch"
                      icon="search"
                      dense
                      hide-bottom-space
                    />
                    <BtnModel
                      shape="normal"
                      icon="img:/flags/GB.png"
                      label="English"
                      @click="setLanguage('en')"
                    />
                    <BtnModel
                      shape="normal"
                      icon="img:/flags/DE.png"
                      label="Deutsch"
                      @click="setLanguage('de')"
                    />
                  </div>
                </q-menu>
              </BtnModel>
              <BtnModel :label="avatarName" outline color="white">
                <q-menu>
                  <div class="q-gutter-md q-pa-md">
                    <div class="row justify-center q-gutter-md">
                      <q-badge :label="avatarName" round color="green" />
                      <div class="text-h6">{{ firstName }} {{ lastName }}</div>
                    </div>
                    <div class="text-h7 items-center">{{ userName }}</div>
                    <q-separator />
                    <div class="row justify-center no-wrap">
                      <q-btn
                        flat
                        round
                        icon="logout"
                        color="green"
                        @click="LogOut"
                      />
                      <div class="text-h8 self-center">Log out</div>
                    </div>
                  </div>
                </q-menu>
              </BtnModel>
            </div>
          </div>
        </q-toolbar-title>
      </q-toolbar>
    </q-header>
    <q-drawer
      class="bg-grey-5"
      v-model="leftDrawerOpen"
      show-if-above
      bordered
      :width="drawerwidth"
      @mouseover="drawerwidth = 250"
      @mouseout="drawerwidth = 60"
    >
      <q-list>
        <EssentialLink
          v-for="link in linksList"
          :key="link.icon"
          v-bind="link"
        />
      </q-list>
    </q-drawer>
    <q-page-container>
      <router-view />
    </q-page-container>
  </q-layout>
</template>

<script setup lang="ts">
import { ref, computed } from "vue";
import { useI18n } from "vue-i18n";
import { useRoute } from "vue-router";
import { keycloak } from "@/boot/keycloak";

import EssentialLink, {
  type EssentialLinkProps,
} from "@/components/EssentialLink.vue";
import BtnModel from "@/components/BtnModel.vue";
import InputModel from "@/components/InputModel.vue";
import { useQuasar } from "quasar";
import enUS from "quasar/lang/en-US";
import de from "quasar/lang/de";
const firstName = keycloak.tokenParsed?.given_name;
const lastName = keycloak.tokenParsed?.family_name;
const userName = keycloak.tokenParsed?.email;
const avatarName = `${firstName.charAt(0) ?? ""}${lastName.charAt(0) ?? ""}`;

const $q = useQuasar();
const languageSearch = ref("");
const { locale, t } = useI18n({ useScope: "global" });
function setLanguage(value: "en" | "de") {
  locale.value = value;
  $q.lang.set(value === "de" ? de : enUS);
}

const leftDrawerOpen = ref(false);
const drawerwidth = ref(60);
const route = useRoute();
const currentPage = computed(() => {
  const pages: Record<string, { title: string; icon: string }> = {
    "/IndexPage": {
      title: t("nav.home"),
      icon: "home",
    },
    "/PersonForm": {
      title: t("nav.personForm"),
      icon: "person_add",
    },
    "/PersonTable": {
      title: t("nav.personTable"),
      icon: "groups",
    },
    "/CompanyTable": {
      title: t("nav.companies"),
      icon: "business",
    },
    "/CompanyForm": {
      title: t("nav.New Company"),
      icon: "factory",
    },
  };

  return (
    pages[route.path] || {
      title: t("nav.dashboard"),
      icon: "dashboard",
    }
  );
});
// const linkhover=ref(false);
const linksList = computed<EssentialLinkProps[]>(() => [
  {
    label: t("nav.home"),
    caption: t("nav.homeCaption"),
    icon: "home",
    link: "/PersonForm",
  },
  {
    label: t("nav.personForm"),
    caption: t("nav.personFormCaption"),
    icon: "person_add",
    link: "/PersonForm",
  },
  {
    label: t("nav.personTable"),
    caption: t("nav.personTableCaption"),
    icon: "groups",
    link: "/PersonTable",
  },
  {
    label: t("nav.New Company"),
    caption: t("nav.newCompanyCaption"),
    icon: "factory",
    link: "/CompanyForm",
  },
  {
    label: t("nav.companies"),
    caption: t("nav.companiesCaption"),
    icon: "business",
    link: "/CompanyTable",
  },
  {
    label: t("nav.task"),
    caption: t("nav.taskCaption"),
    icon: "task",
    link: "/TaskForm",
  },
  {
    label: t("nav.assign"),
    caption: t("nav.assignCaption"),
    icon: "manage_accounts",
    link: "/AssignTask",
  },

  {
    label: t("nav.idCard"),
    caption: t("nav.idCardCaption"),
    icon: "badge",
    link: "",
  },
  {
    label: t("nav.event"),
    caption: t("nav.eventCaption"),
    icon: "event",
    link: "",
  },
]);
function toggleLeftDrawer() {
  leftDrawerOpen.value = !leftDrawerOpen.value;
}
function LogOut() {
  void keycloak.logout({
    redirectUri: window.location.origin,
  });
}
</script>

<style scoped></style>
