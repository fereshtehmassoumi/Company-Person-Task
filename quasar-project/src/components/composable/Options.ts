import { Lang } from "quasar";

export const countryOptions = [
  "Spain",
  "Germany",
  "France",
  "Italy",
  "Switzerland",
  "Netherlands",
  "Austria",
];

export function getCityOptions(country: string): string[] {
  if (country === "France") {
    return ["Straßburg", "Paris", "Lyon", "Colmar", "Nancy"];
  }

  if (country === "Spain") {
    return ["Madrid", "Barcelona", "Zaragoza", "Bilbao", "Valencia"];
  }

  if (country === "Switzerland") {
    return ["Zürich", "Basel", "Bern"];
  }

  if (country === "Netherlands") {
    return ["Amsterdam", "Rotterdam", "Zwolle"];
  }

  if (country === "Italy") {
    return ["Rom", "Mailand", "Venedig"];
  }

  if (country === "Germany") {
    return [
      "Berlin",
      "Düsseldorf",
      "Trossingen",
      "Villingen-Schwenningen",
      "Karlsruhe",
      "Tuttlingen",
    ];
  }

  if (country === "Austria") {
    return ["Wien", "Salzburg", "Graz", "Innsbruck", "Linz"];
  }

  return [];
}

export const degreeOptions = [
  "High School Diploma",
  "Associate Degree",
  "Bachelor's Degree",
  "Master's Degree",
  "Doctorate (PhD)",
  "Other",
];

export const departmentOptions = [
  "IT",
  "Software Development",
  "Human Resources",
  "Finance",
  "Marketing",
  "Sales",
  "Customer Service",
  "Administration",
  "Engineering",
  "Research and Development",
  "Production",
  "Logistics",
  "Quality Assurance",
  "Management",
  "Other",
];
export const industryOptions = [
  "Automotive Industry",
  "Information Technology",
  "Software Development",
  "Production and Manufacturing",
  "Mechanical Engineering",
  "Construction",
  "Healthcare",
  "Education",
  "Finance and Banking",
  "Insurance",
  "Logistics and Transportation",
  "Retail and Wholesale",
  "Energy Supply",
  "Telecommunications",
  "Media and Entertainment",
  "Food Industry",
  "Real Estate",
  "Consulting",
  "Agriculture",
  "Other",
];
// export async  function personOptions(){
//   try{
//     const response=await fetch("http://localhost:3000/api/person/all");
//     if(!response.ok){
//       throw new Error("couldnt load alle personen");
//     }
//     const data=await response.json();
//     return data.persons.map((person:any)=>({label:`${person.firstName} ${person.lastName}`,value:person.id,}));
//   }
//   catch(error){console.log("Personen couldnt loaded",error);
//     return[];
//   }

// }
import type { Company } from "@/application/models/Company";
import { getallcompanies } from "@/services/companyServie";
export async function getCompaniesoptions(): Promise<Company[]> {
  return getallcompanies();
}
export function filterOptions(
  val: string,
  update: (callback: () => void) => void,
  options: string[],
  filtered: { value: string[] },
) {
  update(() => {
    const search = val.toLowerCase();

    filtered.value = options.filter((item) =>
      item.toLowerCase().includes(search),
    );
  });
}
