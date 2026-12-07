import { Person } from "./Person";
export type Company = {
  id: string;
  companyName: string;
  industry?: string;
  email?: string;
  phone?: string;
  website?: string;
  city?: string;
  country?: string;
  employees?: Person[];
};
