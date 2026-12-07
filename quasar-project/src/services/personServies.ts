import { Person } from "@/application/models/Person";
export async function getallPerson() {
  const result = await fetch("/api/Person/all");
  if (!result.ok) {
    throw new Error("Couldn load all Persons");
  }
  const data = await result.json();
  return data.Persons;
}

export async function addPersonDB(person: Partial<Person>) {
  const result = await fetch("/api/Person/add", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(person),
  });
  const data = await result.json();
  return data.person;
}
export async function getPersonById(id: string) {
  const result = await fetch(`/api/Person/${encodeURIComponent(id)}`);
  if (!result.ok) {
    throw new Error("Couldn load all Persons");
  }
  const data = await result.json();
  return data.person;
}
export async function updatePerson(person: Person, oldCompanyId: string) {
  const result = await fetch(
    `/api/Person/${encodeURIComponent(person.id)}/${encodeURIComponent(oldCompanyId)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(person),
    },
  );

  if (!result.ok) {
    throw new Error("Couldnot update a Person");
  }
  const data=await result.json();
  return data.person;
}
export async function deletePerson(person:Person){
  const result= await fetch (`/api/Person/delete/${encodeURIComponent(person.id)}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(person),
    },
  );

  if (!result.ok) {
    throw new Error("Couldnot delete a Person");
  }
  const data=await result.json();
  return data.person;
}
