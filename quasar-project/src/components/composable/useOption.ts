import { ref, computed, watch } from "vue";
import {
  countryOptions,
  getCityOptions,
  degreeOptions,
  departmentOptions,
  filterOptions,
  industryOptions,
} from "@/components/composable/Options";
import { Company } from "@/application/models/Company";
import { getallcompanies } from "@/services/companyServie";

export function useOption() {
  const country = ref("");
  const city = ref("");
  const company = ref<string | null>(null);
  const filteredCountries = ref([...countryOptions]);
  const cityOptions = computed(() => getCityOptions(country.value));
  function filterCountry(val: string, update: (callback: () => void) => void) {
    filterOptions(val, update, countryOptions, filteredCountries);
  }

  const filteredCities = ref([...cityOptions.value]);
  function filterCity(val: string, update: (callback: () => void) => void) {
    filterOptions(val, update, cityOptions.value, filteredCities);
  }
  watch(cityOptions, (newCities) => {
    filteredCities.value = [...newCities];
  });
  watch(country, () => {
    city.value = "";
    filteredCities.value = [...cityOptions.value];
  });
  function filterCompany(val: string, update: (callback: () => void) => void) {
    update(() => {
      const search = val.toLowerCase().trim();

      filteredCompany.value = companyOptions.value.filter((item) =>
        item.companyName.toLowerCase().includes(search),
      );
    });
  }
  const filteredIndustry = ref([...industryOptions]);
  function filterIndustry(val: string, update: (callback: () => void) => void) {
    filterOptions(val, update, industryOptions, filteredIndustry);
  }
  const companyOptions = ref<Company[]>([]);
  const filteredCompany = ref<Company[]>([]);
  async function loadCompanies() {
    companyOptions.value = await getallcompanies();
    filteredCompany.value = [...companyOptions.value];
  }
  const filtereddegree = ref([...degreeOptions]);
  function filterDegree(val: string, update: (callback: () => void) => void) {
    filterOptions(val, update, degreeOptions, filtereddegree);
  }

  const filtereddepartment = ref([...departmentOptions]);
  function filterDepartment(
    val: string,
    update: (callback: () => void) => void,
  ) {
    filterOptions(val, update, departmentOptions, filtereddepartment);
  }
  const selectedCompany = computed(() => {
    return (
      companyOptions.value.find((item) => item.id === company.value) ?? null
    );
  });

  return {
    country,
    filteredCountries,
    filterCountry,
    city,
    filteredCities,
    filterCity,
    company,
    filteredCompany,
    filterCompany,
    loadCompanies,
    selectedCompany,
    filtereddegree,
    filterDegree,
    filtereddepartment,
    filterDepartment,
    filteredIndustry,
    filterIndustry,
    companyOptions,
  };
}
