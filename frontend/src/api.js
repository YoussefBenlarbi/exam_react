const API_URL =
  import.meta.env.VITE_API_URL ||
  "http://localhost:8080/school-rest-jax-rs/api";

const errorTranslations = {
  "Student not found": "Étudiant introuvable",
  "Subject not found": "Matière introuvable",
  "Score not found": "Note introuvable",
  "First name and last name are required":
    "Le prénom et le nom sont obligatoires",
  "Name and code are required": "Le nom et le code sont obligatoires",
  "Student ID, Subject ID, and score are required":
    "L’étudiant, la matière et la note sont obligatoires",
};

async function request(path, options = {}) {
  let response;
  try {
    response = await fetch(`${API_URL}${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Impossible de joindre l’API.");
  }

  const contentType = response.headers.get("content-type") || "";
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    const backendMessage =
      typeof body === "object" && body?.message
        ? body.message
        : null;
    const message =
      errorTranslations[backendMessage] ||
      backendMessage ||
      `La requête a échoué (${response.status})`;
    throw new Error(message);
  }

  return body;
}

const resource = (name) => ({
  list: () => request(`/${name}`),
  create: (data) =>
    request(`/${name}`, { method: "POST", body: JSON.stringify(data) }),
  update: (id, data) =>
    request(`/${name}/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  remove: (id) => request(`/${name}/${id}`, { method: "DELETE" }),
});

export const api = {
  students: resource("students"),
  subjects: resource("subjects"),
  scores: resource("scores"),
};

export { API_URL };
