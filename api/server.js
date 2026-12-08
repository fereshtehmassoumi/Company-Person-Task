import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import neo4j from "neo4j-driver";
import { createRemoteJWKSet, jwtVerify } from "jose";
dotenv.config();

const app = express();

app.use(cors());
app.use(express.json());
const driver = neo4j.driver(
  process.env.NEO4J_URI,
  neo4j.auth.basic(process.env.NEO4J_USERNAME, process.env.NEO4J_PASSWORD),
);

const PORT = process.env.PORT || 3000;

app.get("/", (req, res) => {
  res.send("API is running");
});

// Verify the Keycloak token
const keycloakIssuer = "http://localhost:8080/realms/final-project";

const JWKS = createRemoteJWKSet(
  new URL(`${keycloakIssuer}/protocol/openid-connect/certs`),
);

async function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      message: "Authentication required",
    });
  }

  const token = authHeader.substring(7);

  try {
    // it checkes the tocken signature and its validity conditions
    const { payload } = await jwtVerify(token, JWKS, {
      // must the tocken from trusted realm
      issuer: keycloakIssuer,
    });
    // stores verified user information for subsequent middlewares and routes
    req.user = {
      // contain tocken information and claims
      ...payload,
      roles: payload.realm_access?.roles || [],
    };
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
}
// End Verify the Keycloak token
// Is there Admin in roles:
function requireAdmin(req, res, next) {
  if (!req.user.roles.includes("Admin")) {
    return res.status(403).json({
      message: "Access denied. Admin role required.",
    });
  }

  next();
}
// 401 Tocken ungültig
// 403 user hat keine Autorithy
app.get("/api/test-neo4j", async (req, res) => {
  const session = driver.session({
    database: process.env.NEO4J_DATABASE,
  });
  try {
    const result = await session.run('RETURN "Hello from Neo4j" AS message');
    res.json({
      success: true,
      message: result.records[0].get("message"),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  } finally {
    await session.close();
  }
});
// conect to Keycloak:

async function getKeycloakAdminToken() {
  const url = `${process.env.KEYCLOAK_URL}/realms/${process.env.KEYCLOAK_REALM}/protocol/openid-connect/token`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: new URLSearchParams({
      grant_type: "client_credentials",
      client_id: process.env.KEYCLOAK_ADMIN_CLIENT_ID,
      client_secret: process.env.KEYCLOAK_ADMIN_CLIENT_SECRET,
    }),
  });

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Keycloak token error: ${error}`);
  }

  const data = await response.json();
  return data.access_token;
}

// build Person in keycloak

async function createKeycloakUser({ firstName, lastName, email, password }) {
  const token = await getKeycloakAdminToken();

  // 1. Create the Keycloak user without a password
  const response = await fetch(
    `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        username: email,
        email,
        firstName,
        lastName,
        enabled: true,
      }),
    },
  );

  if (response.status === 409) {
    throw new Error(
      "A Keycloak user with this username or email already exists.",
    );
  }

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`Could not create Keycloak user: ${error}`);
  }

  // 2. Get the new user's ID
  const userLocation = response.headers.get("Location");

  if (!userLocation) {
    throw new Error("Keycloak user ID not found");
  }

  const keycloakUserId = userLocation.split("/").pop();

  if (!keycloakUserId) {
    throw new Error("Could not determine the Keycloak user ID.");
  }

  // 3. Set the user's password separately
  const passwordResponse = await fetch(
    `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${keycloakUserId}/reset-password`,
    {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        type: "password",
        value: password,
        temporary: false,
      }),
    },
  );

  if (!passwordResponse.ok) {
    const error = await passwordResponse.text();
    throw new Error(`Could not set user password: ${error}`);
  }

  // 4. Get all realm roles
  const roleResponse = await fetch(
    `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/roles`,
    {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    },
  );

  if (!roleResponse.ok) {
    const error = await roleResponse.text();
    throw new Error(`Could not load realm roles: ${error}`);
  }

  const roles = await roleResponse.json();
  const userRole = roles.find((role) => role.name === "User");

  if (!userRole) {
    throw new Error("The User role was not found in this realm.");
  }

  // 5. Assign the User role
  const assignRoleResponse = await fetch(
    `${process.env.KEYCLOAK_URL}/admin/realms/${process.env.KEYCLOAK_REALM}/users/${keycloakUserId}/role-mappings/realm`,
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify([userRole]),
    },
  );

  if (!assignRoleResponse.ok) {
    const error = await assignRoleResponse.text();
    throw new Error(`Could not assign User role: ${error}`);
  }

  return keycloakUserId;
}

// test function
// app.post("/api/test-create-keycloak-user", async (req, res) => {
//   try {
//     const { firstName, lastName, email } = req.body;

//     if (!firstName || !lastName || !email) {
//       return res.status(400).json({
//         success: false,
//         message: "firstName, lastName and email are required",
//       });
//     }

//     const password = `${firstName}${lastName}`;

//     const keycloakUserId = await createKeycloakUser({
//       firstName,
//       lastName,
//       email,
//       password,
//     });

//     res.status(201).json({
//       success: true,
//       message: "Keycloak user created successfully",
//       keycloakUserId,
//       username: email,
//       role: "User",
//     });
//   } catch (error) {
//     console.error("Test user creation failed:", error.message);

//     res.status(500).json({
//       success: false,
//       message: error.message,
//     });
//   }
// });
// getcompany by name , preventing duplicated name
app.get("/api/Company/all",verifyToken, requireAdmin, async (req, res) => {
  const session = driver.session({
    database: process.env.NEO4J_DATABASE,
  });

  try {
    const response = await session.run(`
      MATCH (c:Company)
      RETURN c
    `);

    const companies = response.records.map((record) => {
      const company = record.get("c");

      return {
        ...company.properties,
      };
    });

    res.status(200).json({
      success: true,
      message: "All companies loaded successfully",
      companies,
    });
  } catch (error) {
    console.log("Couldn't Load Companies:", error);

    res.status(500).json({
      success: false,
      message: "Companies couldn't be loaded",
    });
  } finally {
    await session.close();
  }
});
app.get("/api/Task/all",verifyToken, requireAdmin, async (req, res) => {
  const session = driver.session({
    database: process.env.NEO4J_DATABASE,
  });

  try {
    const response = await session.run(`
      MATCH (t:Task)
      RETURN t
    `);

    const Tasks = response.records.map((record) => {
      const Task = record.get("t");

      return {
        ...Task.properties,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Tasks loaded successfully!",
      Tasks,
    });
  } catch (error) {
    console.log("Couldn't load all Tasks", error);

    return res.status(500).json({
      success: false,
      message: "Task loading was unsuccessful!",
    });
  } finally {
    await session.close();
  }
});
app.get("/api/Person/all",verifyToken, requireAdmin, async (req, res) => {
  const session = driver.session({
    database: process.env.NEO4J_DATABASE,
  });

  try {
    const response = await session.run(`
      MATCH (p:Person)
      RETURN p
    `);

    const Persons = response.records.map((record) => {
      const Person = record.get("p");

      return {
        ...Person.properties,
      };
    });

    return res.status(200).json({
      success: true,
      message: "Persons loaded successfully!",
      Persons,
    });
  } catch (error) {
    console.log("Couldn't load all Persons", error);

    return res.status(500).json({
      success: false,
      message: "Persons loading was unsuccessful!",
    });
  } finally {
    await session.close();
  }
});
app.post("/api/Company/add",verifyToken, requireAdmin, async (req, res) => {
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const { companyName, industry, email, phone, city, country, website } =
      req.body;
    const response = await session.run(
      `CREATE (c:Company{
    id:randomUUID(),
    companyName:$companyName,
    industry:$industry,
    email:$email,
    phone:$phone,
    website:$website,
    city:$city,
    country:$country
  })RETURN c`,
      { companyName, industry, email, phone, city, country, website },
    );
    const company = response.records[0].get("c");

    return res.status(201).json({
      success: true,
      message: "Company added successfully!",
      company: {
        ...company.properties,
      },
    });
  } catch (error) {
    console.error("Company add error:", error);
    return res.status(500).json({
      success: false,
      message: "Couldnt add a company",
    });
  } finally {
    await session.close();
  }
});
//Add new Person
app.post("/api/Person/add",verifyToken, requireAdmin, async (req, res) => {
  const {
    firstName,
    lastName,
    email,
    phone,
    country,
    city,
    street,
    position,
    companyId,
    department,
    degree,
    field,
  } = req.body;
  const password = `${firstName}${lastName}`;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });

  try {
    // Create the user in Keycloak and get the user ID
    const keycloakId = await createKeycloakUser({
      firstName,
      lastName,
      email,
      password,
    });
    const response = await session.run(
      `MATCH (c:Company{id:$companyId})
  CREATE (p:Person{
    id:randomUUID(),
  firstName: $firstName,
  lastName: $lastName,
  email: $email,
  phone: $phone,
  country:$country,
  city: $city,
  street:$street,
  position: $position,
  companyId: $companyId,
  department: $department,
  degree: $degree,
  field:$field,
  keycloakId:$keycloakId}) 
  CREATE (p)-[:WORKS_AT]->(c)
RETURN p
  `,
      {
        firstName,
        lastName,
        email,
        phone,
        country,
        city,
        street,
        position,
        companyId,
        department,
        degree,
        field,
        keycloakId,
      },
    );
    if (response.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "company not found",
      });
    }
    const person = response.records[0].get("p");

    return res.status(201).json({
      success: true,
      message: "Person added successfully!",
      person: {
        ...person.properties,
      },
    });
  } catch (error) {
    console.log("Person didnt add!", error);
    return res.status(500).json({
      success: false,
      message: "Couldnt add a person",
    });
  } finally {
    await session.close();
  }
});
//Add new task
app.post("/api/Task/add",verifyToken, requireAdmin, async (req, res) => {
  const {
    taskName,
    startTime,
    executeDuration,
    periority,
    detail,
    selected = false,
    responsibleId = null,
    status = "Not Started",
  } = req.body;
  if (
    responsibleId !== null &&
    (typeof responsibleId !== "string" || !responsibleId.trim())
  ) {
    return res.status(400).json({ message: "Invalid responsible person." });
  }
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `OPTIONAL MATCH (p:Person {id: $responsibleId})
  WITH p WHERE $responsibleId IS NULL OR p IS NOT NULL
  CREATE (t:Task{
    id:randomUUID(),
    taskName: $taskName,
        startTime: $startTime,
        executeDuration: $executeDuration,
        periority: $periority,
        detail: $detail,
        selected: $selected,
        assigned: p IS NOT NULL,
        responsibleId: $responsibleId,
        status: $status
 })
FOREACH (person IN CASE WHEN p IS NULL THEN [] ELSE [p] END |
  MERGE (person)-[:RESPONSIBLE_FOR]->(t)
)
RETURN t
  `,
      {
        taskName,
        startTime,
        executeDuration,
        periority,
        detail,
        selected,
        responsibleId,
        status,
      },
    );
    if (!response.records.length) {
      return res.status(404).json({ message: "Responsible person not found." });
    }
    const task = response.records[0].get("t");

    return res.status(201).json({
      success: true,
      message: "Task added successfully!",
      task: {
        ...task.properties,
      },
    });
  } catch (error) {
    console.log("task didnt add!", error);
    return res.status(500).json({
      success: false,
      message: "Couldnt add a task",
    });
  } finally {
    await session.close();
  }
});
//show the list of the Employees in every Company
app.get("/api/Company/PersonPerCompany",verifyToken, requireAdmin, async (req, res) => {
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(`MATCH (c:Company)
    OPTIONAL MATCH (p:Person)-[:WORKS_AT]->(c)
    WITH DISTINCT c,p
    RETURN c.id AS companyId, c.companyName AS companyName,
     COLLECT (properties(p)) As employees,
     COUNT (p) AS employeeCount
     ORDER BY companyName
    `);
    const companies = response.records.map((record) => ({
      id: record.get("companyId"),
      companyName: record.get("companyName"),
      employees: record.get("employees"),
      employeeCount: record.get("employeeCount").toNumber(),
    }));
    return res.status(200).json({
      success: true,
      companies,
    });
  } catch (error) {
    console.error("Couldnt count employees!", error);
    return res.status(500).json({
      success: false,
      message: "Person count wasnt sucsessfull!",
    });
  } finally {
    await session.close();
  }
});
app.get("/api/Company/:id",verifyToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `MATCH (c:Company {id:$id})
      RETURN c`,
      { id },
    );
    if (response.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }
    const company = response.records[0].get("c");
    return res.status(200).json({
      success: true,
      message: "company find successfully",
      company: {
        ...company.properties,
      },
    });
  } catch (error) {
    console.log("Couldnt find the Company");
    return res.status(500).json({
      success: false,
      message: "Company nicht gefunden",
    });
  } finally {
    await session.close();
  }
});
app.get("/api/Person/:id",verifyToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(`MATCH (p:Person{id:$id}) RETURN p`, {
      id,
    });
    if (response.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Person doent Exist",
      });
    }
    const person = response.records[0].get("p").properties;
    return res.status(200).json({ success: true, person });
  } catch (error) {
    console.log("Couldnt find the person");
    return res.status(500).json({
      success: false,
      message: "Can not find person",
    });
  } finally {
    await session.close();
  }
});
//Delete a person und realationship
app.post("/api/Person/delete/:id",verifyToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `MATCH (p:Person{id:$id})
    OPTIONAL MATCH (t:Task {responsibleId: $id})
    WITH p, collect(t) AS tasks
    FOREACH (task IN tasks | SET task.assigned = false REMOVE task.responsibleId)
    DETACH DELETE p `,
      { id },
    );
    if (response.summary.counters.updates().nodesDeleted === 0) {
      return res.status(404).json({
        success: false,
        message: "Person not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Person deleted successfully!",
    });
  } catch (error) {
    console.error("couldnt delete a Person", error);
    return res.status(500).json({
      success: false,
      message: "delete wasnt succesfully",
    });
  } finally {
    await session.close();
  }
});
//update person Information und aktualiziert die verbindung
app.post("/api/Person/:personId/:oldCompanyId",verifyToken, requireAdmin, async (req, res) => {
  const { personId, oldCompanyId } = req.params;
  const {
    companyId,
    firstName,
    lastName,
    email,
    phone,
    country,
    city,
    street,
    position,
    department,
    degree,
    field,
  } = req.body;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `
  MATCH (p:Person {id: $personId})-[old:WORKS_AT]->(:Company {id: $oldCompanyId})
  MATCH (c:Company {id: $companyId})
  SET p.firstName = $firstName,
      p.lastName = $lastName,
      p.email = $email,
      p.phone = $phone,
      p.country = $country,
      p.city = $city,
      p.street = $street,
      p.position = $position,
      p.department = $department,
      p.degree = $degree,
      p.field = $field,
      p.companyId = $companyId
  DELETE old
  MERGE (p)-[:WORKS_AT]->(c)
  RETURN p
  `,
      {
        personId,
        oldCompanyId,
        companyId,
        firstName,
        lastName,
        email,
        phone,
        country,
        city,
        street,
        position,
        department,
        degree,
        field,
      },
    );

    if (response.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Person not found",
      });
    }
    const person = response.records[0].get("p");

    return res.status(200).json({
      success: true,
      message: "Person updated successfully!",
      person: {
        ...person.properties,
      },
    });
  } catch (error) {
    console.error("Could not update person:", error);
    return res.status(500).json({
      success: false,
      message: "Person update wasnt successfully",
    });
  } finally {
    await session.close();
  }
});
//update Company Information
app.post("/api/Company/update/:id",verifyToken, requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { companyName, industry, email, phone, country, city, website } =
    req.body;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `
  MATCH (c:Company {id: $companyId})
  SET 
  c.companyName=$companyName,
  c.industry=$industry,
  c.country=$country,
  c.city=$city,
  c.email=$email,
  c.phone=$phone,
  c.website=$website
  RETURN c
  `,
      {
        companyId: id,

        companyName,
        industry,
        email,
        phone,
        country,
        city,
        website,
      },
    );

    if (response.records.length === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }
    const company = response.records[0].get("c");

    return res.status(200).json({
      success: true,
      message: "Company updated successfully!",
      company: {
        ...company.properties,
      },
    });
  } catch (error) {
    console.error("Could not update company:", error);
    return res.status(500).json({
      success: false,
      message: "Company update wasnt successfully",
    });
  } finally {
    await session.close();
  }
});
app.post("/api/Task/assign",verifyToken, requireAdmin, async (req, res) => {
  const { personId, taskIds } = req.body ?? {};
  if (
    typeof personId !== "string" ||
    !personId.trim() ||
    !Array.isArray(taskIds) ||
    !taskIds.length ||
    taskIds.some((id) => typeof id !== "string" || !id.trim())
  ) {
    return res
      .status(400)
      .json({ message: "Select a person and at least one task." });
  }

  const ids = [...new Set(taskIds)];
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const result = await session.run(
      `
      MATCH (p:Person {id: $personId})
      MATCH (t:Task) WHERE t.id IN $ids
      WITH p, collect(t) AS tasks
      WHERE size(tasks) = size($ids)
      UNWIND tasks AS task
      SET task.responsibleId = p.id, task.assigned = true
      WITH p, task
      OPTIONAL MATCH (:Person)-[previous:RESPONSIBLE_FOR]->(task)
      WITH p, task, collect(previous) AS previousLinks
      FOREACH (link IN previousLinks | DELETE link)
      MERGE (p)-[:RESPONSIBLE_FOR]->(task)
      RETURN count(task) AS assignedCount
      `,
      { personId, ids },
    );
    if (!result.records[0].get("assignedCount").toNumber()) {
      return res
        .status(404)
        .json({ message: "The person or one of the tasks was not found." });
    }
    return res.json({ success: true });
  } catch (error) {
    console.error("Could not assign tasks", error);
    return res.status(500).json({ message: "Could not assign tasks." });
  } finally {
    await session.close();
  }
});

app.get("/api/Task/:id", async (req, res) => {
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const result = await session.run("MATCH (t:Task {id: $id}) RETURN t", {
      id: req.params.id,
    });
    if (!result.records.length) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.json({ task: result.records[0].get("t").properties });
  } catch (error) {
    console.error("Could not load task", error);
    return res.status(500).json({ message: "Could not load task." });
  } finally {
    await session.close();
  }
});

app.put("/api/Task/:id", async (req, res) => {
  const {
    taskName,
    startTime,
    executeDuration,
    periority,
    detail,
    status,
    responsibleId = null,
  } = req.body ?? {};
  if (
    [taskName, startTime, executeDuration, periority, detail].some(
      (value) => typeof value !== "string",
    ) ||
    !taskName.trim() ||
    !["Not Started", "In Process", "Finish"].includes(status) ||
    (responsibleId !== null &&
      (typeof responsibleId !== "string" || !responsibleId.trim()))
  ) {
    return res.status(400).json({ message: "Invalid task details." });
  }

  const changes = {
    taskName: taskName.trim(),
    startTime,
    executeDuration,
    periority,
    detail,
    status,
    responsibleId,
    assigned: responsibleId !== null,
  };
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const result = await session.run(
      `
      MATCH (t:Task {id: $id})
      OPTIONAL MATCH (p:Person {id: $responsibleId})
      WITH t, p WHERE $responsibleId IS NULL OR p IS NOT NULL
      SET t += $changes
      WITH t, p
      OPTIONAL MATCH (:Person)-[previous:RESPONSIBLE_FOR]->(t)
      WITH t, p, collect(previous) AS previousLinks
      FOREACH (link IN previousLinks | DELETE link)
      FOREACH (person IN CASE WHEN p IS NULL THEN [] ELSE [p] END |
        MERGE (person)-[:RESPONSIBLE_FOR]->(t)
      )
      RETURN t
      `,
      { id: req.params.id, responsibleId, changes },
    );
    if (!result.records.length) {
      return res
        .status(404)
        .json({ message: "Task or responsible person not found." });
    }
    return res.json({ task: result.records[0].get("t").properties });
  } catch (error) {
    console.error("Could not update task", error);
    return res.status(500).json({ message: "Could not update task." });
  } finally {
    await session.close();
  }
});

app.delete("/api/Task/:id", async (req, res) => {
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const result = await session.run(
      "MATCH (t:Task {id: $id}) DETACH DELETE t",
      { id: req.params.id },
    );
    if (!result.summary.counters.updates().nodesDeleted) {
      return res.status(404).json({ message: "Task not found." });
    }
    return res.status(204).end();
  } catch (error) {
    console.error("Could not delete task", error);
    return res.status(500).json({ message: "Could not delete task." });
  } finally {
    await session.close();
  }
});
//Delete a company und realationship und delete the companyIdfrom Person, that realation have.
app.post("/api/Company/delete/:id", async (req, res) => {
  const { id } = req.params;
  const session = driver.session({ database: process.env.NEO4J_DATABASE });
  try {
    const response = await session.run(
      `
  MATCH (c:Company {id: $id})
  OPTIONAL MATCH (p:Person {companyId: $id})
  WITH c, collect(p) AS people
  FOREACH (person IN people | REMOVE person.companyId)
  DETACH DELETE c
  `,
      { id },
    );
    if (response.summary.counters.updates().nodesDeleted === 0) {
      return res.status(404).json({
        success: false,
        message: "Company not found",
      });
    }
    return res.status(200).json({
      success: true,
      message: "Company deleted successfully!",
    });
  } catch (error) {
    console.error("couldnt delete a company", error);
    return res.status(500).json({
      success: false,
      message: "delete wasnt succesfully",
    });
  } finally {
    await session.close();
  }
});
app.listen(PORT, () => {
  console.log(`API running on http://localhost:${PORT}`);
});
