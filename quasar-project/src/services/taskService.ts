import type { Task } from "@/application/models/Task";
import { apiFetch } from "./apiFetch";

async function requestTaskApi(path: string, options?: RequestInit) {
  const result = await apiFetch(`/api/Task/${path}`, options);
  if (!result.ok) {
    const data = await result.json().catch(() => null);
    throw new Error(data?.message ?? `Task request failed (${result.status}).`);
  }
  return result;
}

function jsonRequest(method: "POST" | "PUT", payload: object): RequestInit {
  return {
    method,
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  };
}

export async function getallTask(): Promise<Task[]> {
  const result = await requestTaskApi("all");
  const data = await result.json();
  return data.Tasks;
}

export async function addTaskDB(task: Omit<Task, "id">): Promise<Task> {
  const result = await requestTaskApi("add", jsonRequest("POST", task));
  const data = await result.json();
  return data.task;
}

export async function getTaskById(id: string): Promise<Task> {
  const result = await requestTaskApi(encodeURIComponent(id));
  const data = await result.json();
  return data.task;
}

export async function updateTask(task: Task): Promise<Task> {
  const result = await requestTaskApi(encodeURIComponent(task.id), jsonRequest("PUT", task));
  const data = await result.json();
  return data.task;
}

export async function deleteTask(id: string): Promise<void> {
  await requestTaskApi(encodeURIComponent(id), { method: "DELETE" });
}

export async function assignTasks(personId: string, taskIds: string[]): Promise<void> {
  await requestTaskApi("assign", jsonRequest("POST", { personId, taskIds }));
}
