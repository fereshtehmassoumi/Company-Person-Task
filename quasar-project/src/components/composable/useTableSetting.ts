// This composable saves table settings in localStorage.
// It stores visible columns and the number of rows per page.
// It allows users to restore, check, or reset their table preferences.
import { ref } from "vue";
export interface TableSetting {
  visibleColumns: string[];
  rowPerPage: number;
}
export function useTableSetting<T>(storageKey: string) {
  const haschange = ref(false);
  function saveChangesetting(data: T) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(data));
      haschange.value = true;
    } catch (error) {
      console.log("The changes couldnt be saved ", error);
    }
  }
  function loadChangeSetting(): T | null {
    try {
      const savedData = localStorage.getItem(storageKey);
      if (savedData === null) {
        haschange.value = false;
        return null;
      }
      haschange.value = true;
      return JSON.parse(savedData) as T;
    } catch (error) {
      console.log("The session couldnt load", error);
      haschange.value = false;
      return null;
    }
  }
  function clearChangeSetting() {
    try {
      localStorage.removeItem(storageKey);
      haschange.value = false;
    } catch (error) {
      console.log("the LocalStorage couldnt remove", error);
    }
  }
  function checkChangeSetting() {
    try {
      haschange.value = localStorage.getItem(storageKey) !== null;
      return haschange.value;
    } catch (error) {
      console.log("couldnt be checked", error);
      haschange.value = false;
      return false;
    }
  }
  return {
    haschange,
    saveChangesetting,
    loadChangeSetting,
    clearChangeSetting,
    checkChangeSetting,
  };
}
