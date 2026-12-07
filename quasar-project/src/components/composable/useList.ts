// This composable handles loading and managing lists of data from an API.
// It provides reactive data, loading and error states, and a reload function.
// It prevents outdated requests from overwriting the latest results.
import { ref } from "vue";
export function useList<T>(loadData: () => Promise<T[]>) {
  const data = ref<T[]>([]);//API information
  const loading = ref(false);
  const error = ref<string | null>(null);// hold errors
//for evry request one nummber

  let requestId = 0;
  async function reload() {
    const currentRequestId = ++requestId;
// begn receive information
    loading.value = true;
    error.value = null;

    try {
      const result = await loadData();//wait to revive the information

      // Nur das neueste Ergebnis übernehmen
      if (currentRequestId === requestId) {
        data.value = result;
      }
    } catch (err: unknown) {
      if (currentRequestId === requestId) {
        error.value =
          err instanceof Error
            ? err.message
            : "Loading failed";
      }
    } finally {
      if (currentRequestId === requestId) {
        loading.value = false;
      }
    }
  }

  return {
    data,
    loading,
    error,
    reload,
  };
}
