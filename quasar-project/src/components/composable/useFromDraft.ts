// This composable temporarily saves form data in sessionStorage.
// It allows users to restore unfinished forms when they return to the page.
// It also provides functions to check and clear saved drafts.
import {ref} from 'vue';
export function useFormDraft<T>(storageKey:string)
{
    const hasDraft=ref(false);
    function saveDraft(data:T){
        try{
            sessionStorage.setItem(storageKey,JSON.stringify(data));
            hasDraft.value=true;

        }
        catch(error){
            console.log("Draft could not be saved" , error);
        }
    }
    function loadDraft():T|null{
        try{
            const savedData=sessionStorage.getItem(storageKey);
            if(savedData===null){
                hasDraft.value=false;
                return null;
            }
            hasDraft.value=true;
            return JSON.parse(savedData)as T;
        }
        catch(error){
            console.log("Draft couldnt be loaded", error);
            return null;
        }

    }
    function clearDraft(){
        try{
            sessionStorage.removeItem(storageKey);
            hasDraft.value=false;
        }
        catch(error){
            console.log("Draft couldnt be removed", error);

        }
    }
    function checkDraft() {
  try {
    hasDraft.value = sessionStorage.getItem(storageKey) !== null;
    return hasDraft.value;
  } catch (error) {
    console.log("couldn't be checked", error);
    hasDraft.value = false;
    return false;
  }
}
    return {
  hasDraft,
  saveDraft,
  loadDraft,
  clearDraft,
  checkDraft,
};
}
