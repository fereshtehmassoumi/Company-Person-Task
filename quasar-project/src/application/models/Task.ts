export interface Task {
  id: string;
  taskName: string;
  startTime: string;
  executeDuration: string;
  priority: string;
  detail: string;
  selected?: boolean;
  assigned: boolean;
  responsibleId: string | null;
  status: "Not Started" | "In Process" | "Finish";
}
