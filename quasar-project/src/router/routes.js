const routes = [
  {
    path: "/",
    component: () => import("../layouts/MainLayout.vue"),

    children: [
      {
        path: "",
        component: () => import("../pages/main/PersonForm.vue"),
        meta: { roles: ["Admin"] },
      },
      {
        path: "PersonForm",
        component: () => import("../pages/main/PersonForm.vue"),
        meta: { roles: ["Admin"] },
      },
     
      {
        path: "TaskForm",
        component: () => import("../pages/main/TaskForm.vue"),
        meta: { roles: ["Admin"] },
      },
           {
        path: "PersonTable",
        component: () => import("../pages/main/PersonTable.vue"),
        meta: { roles: ["Admin"] },
      },
      {
        path: "CompanyForm",
        component: () => import("../pages/main/CompanyForm.vue"),
        meta: { roles: ["Admin"] },
      },
      {
        path: "companyTable",
        component: () => import("../pages/main/CompanyTable.vue"),
        meta: { roles: ["Admin"] },
      },
      {
        path: "IndexPage",
        redirect: "/AssignTask",
      },
          {
        path: "AssignTask",
        component: () => import("../pages/main/AssignTask.vue"),
        meta: { roles: ["Admin"] },
      },
      {
        path: "PersonDashbord",
        component: () => import("../pages/main/PersonDashboard.vue"),
        meta: { roles: ["User"] },
      },
    ],
  },
];

export default routes;
