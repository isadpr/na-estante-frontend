(() => {
  const BASE_URL = "http://127.0.0.1:8000";

  const parseError = (data, fallback) => {
    if (!data?.detail) return fallback;
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail
        .map((item) => {
          const field = Array.isArray(item.loc) ? item.loc.at(-1) : null;
          return field ? `${field}: ${item.msg}` : item.msg;
        })
        .join(" • ");
    }
    return fallback;
  };

  const request = async (path, { method = "GET", body } = {}) => {
    const headers = { Accept: "application/json" };
    const options = { method, headers };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      options.body = JSON.stringify(body);
    }

    let res;
    try {
      res = await fetch(`${BASE_URL}${path}`, options);
    } catch {
      const err = new Error(`Não foi possível conectar em ${BASE_URL}.`);
      err.isNetworkError = true;
      throw err;
    }

    if (res.status === 204) return null;

    const isJson = res.headers.get("content-type")?.includes("application/json");
    const data = isJson ? await res.json().catch(() => null) : null;

    if (!res.ok) {
      const err = new Error(parseError(data, `Erro HTTP ${res.status}.`));
      err.status = res.status;
      throw err;
    }

    return data;
  };

  const listBooks = (filters = {}) => {
    const params = new URLSearchParams();
    if (filters.status && filters.status !== "all") {
      params.append("status", filters.status);
    }
    if (filters.favorite === true) {
      params.append("favorite", "true");
    }
    if (filters.genre_id) {
      params.append("genre_id", String(filters.genre_id));
    }
    if (filters.author?.trim()) {
      params.append("author", filters.author.trim());
    }
    const qs = params.toString();
    return request(`/books/${qs ? `?${qs}` : ""}`);
  };

  window.api = {
    BASE_URL,
    listGenres: () => request("/genres/"),
    listBooks,
    createBook: (payload) => request("/books/", { method: "POST", body: payload }),
    getBook: (id) => request(`/books/${encodeURIComponent(id)}`),
    updateBook: (id, payload) =>
      request(`/books/${encodeURIComponent(id)}`, { method: "PATCH", body: payload }),
    deleteBook: (id) => request(`/books/${encodeURIComponent(id)}`, { method: "DELETE" }),
    listReadingLogs: (id) =>
      request(`/books/${encodeURIComponent(id)}/reading-logs`),
    createReadingLog: (id, payload) =>
      request(`/books/${encodeURIComponent(id)}/reading-logs`, {
        method: "POST",
        body: payload,
      }),
  };
})();
