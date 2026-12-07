import {defineStore} from "pinia";
import{ref} from 'vue';
import type { Task } from "@/application/models/Task";
import type { Person } from "@/application/models/Person";
import { getallPerson } from "@/services/personServies";
import { getallTask } from "@/services/taskService";
export const usePersonTaskStore=defineStore("personTask",()=>{
    const persons=ref<Person[]>([]);
    const tasks=ref<Task[]>([]);
        async function fetchpersons(){
    try{
        persons.value=await getallPerson();
    }
    catch(error){console.log("pinia couldnt load all persons")}
}
async function fetchtasks(){
    try{
        tasks.value=await getallTask();
        console.log("tasks loaded");
    }
    catch(error){console.error("pinia couldnt load all tasks")}
}
    return{
        persons, tasks, fetchpersons, fetchtasks
    };

});
