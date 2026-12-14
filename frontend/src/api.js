async function request(path, options = {}) {
  let response;

  try {
    response = await fetch(`/api${path}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Cannot connect to FastAPI. Check whether the backend is running."
    );
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const detail = data?.detail;

    throw new Error(
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
        ? detail.map((item) => item.msg).join(", ")
        : `Request failed (${response.status})`
    );
  }

  if (data === null) {
    throw new Error("Invalid response from the backend.");
  }

  return data;
}

export const api = {
  health: () => request("/health"),

  investigate: (data) =>
    request("/investigations", {
      method: "POST",
      body: JSON.stringify(data),
    }),

  getInvestigation: (id) =>
    request(`/investigations/${id}`),

  history: () =>
    request("/investigations?limit=100"),

  analytics: () =>
    request("/analytics"),

  resolve: (id, resolved) =>
    request(`/investigations/${id}/resolve`, {
      method: "PATCH",
      body: JSON.stringify({ resolved }),
    }),

  followUp: (id, question) =>
    request(`/investigations/${id}/follow-up`, {
      method: "POST",
      body: JSON.stringify({ question }),
    }),

  remove: (id) =>
    request(`/investigations/${id}`, {
      method: "DELETE",
    }),
};