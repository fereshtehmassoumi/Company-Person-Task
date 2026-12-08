import { Company } from "@/application/models/Company";
import { Person } from "@/application/models/Person";
import { apiFetch } from "./apiFetch";
export async function getallcompanies() {
  const result = await fetch("/api/Company/all");
  if (!result.ok) {
    throw new Error("Companies couldnt loaded");
  }
  const data = await result.json();
  return data.companies;
}
export async function addCompanyDB(company: Omit<Company, "id" | "employees">): Promise<Company> {
  const result = await fetch("/api/Company/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(company),
  });

  if (!result.ok) {
 const errorData = await result.json();
  console.log("Backend error:", errorData);
  throw new Error("Company couldnt add");
}
  const data = await result.json();
  return data.company;
}
export async function getCompanyById(id: string) {
  const result = await apiFetch(`/api/Company/${encodeURIComponent(id)}`);
  if (!result.ok) {
    throw new Error("Companies couldnt loaded");
  }
  const data = await result.json();
  return data.companies;
}
export async function getcompanyPerPerson():Promise<Company[]>{
const result=await apiFetch("/api/Company/PersonPerCompany");
  if (!result.ok) {
    throw new Error("Companies couldnt loaded");
  }
  const data = await result.json();
  return data.companies;
}
export async function deletecompanyDB(company:Company){
  const result = await apiFetch(
    `/api/Company/delete/${encodeURIComponent(company.id)}`,
    { method: "POST" },
  );

  if (!result.ok) {
    throw new Error(`Could not delete company (${result.status})`);
  }
}
export async function updateCompanyDB(company:Company){

  const result=await apiFetch(  `/api/Company/update/${encodeURIComponent(company.id)}`,
    { method: "POST",
      headers:{ "Content-Type": "application/json"},
      body:JSON.stringify(company),
     },
  );
    if (!result.ok) {
    throw new Error(`Could not delete company (${result.status})`);
  }
  const data = await result.json();
  return data.company
}

