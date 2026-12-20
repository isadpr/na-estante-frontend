(() => {
  const STATUS_LABELS = {
    want_to_read: "Quero Ler",
    reading: "Lendo",
    completed: "Concluído",
  };

  const escapeMap = {
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  };

  const escapeHtml = (value) =>
    String(value ?? "").replace(/[&<>"']/g, (ch) => escapeMap[ch]);

  const formatDateBr = (isoDate) => {
    const parts = String(isoDate ?? "").slice(0, 10).split("-");
    return parts.length === 3 ? `${parts[2]}/${parts[1]}/${parts[0]}` : escapeHtml(isoDate);
  };

  const todayIso = () => {
    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth() + 1).padStart(2, "0");
    const d = String(now.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const heartIcon = `
    <svg viewBox="0 0 24 24" width="17" height="17" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
    </svg>`;

  const editIcon = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
      <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
    </svg>`;

  const trashIcon = `
    <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <polyline points="3 6 5 6 21 6" />
      <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
      <path d="M10 11v6M14 11v6" />
    </svg>`;

  const renderStars = (rating) => {
    if (!rating) return "";
    const stars = [1, 2, 3, 4, 5]
      .map((n) => `<span class="${n <= rating ? "star-on" : "star-off"}">★</span>`)
      .join("");
    return `<div class="stars" aria-label="${rating} de 5 estrelas">${stars}</div>`;
  };

  const renderGenreTags = (genres = []) =>
    genres.map((g) => `<span class="genre-tag">${escapeHtml(g.name)}</span>`).join("");

  const renderBookCard = (book) => {
    const label = STATUS_LABELS[book.status] ?? STATUS_LABELS.want_to_read;
    const title = escapeHtml(book.name);
    const author = book.author ? `<p class="card-author">${escapeHtml(book.author)}</p>` : "";
    const review = book.review?.trim()
      ? `<p class="card-review">${escapeHtml(book.review)}</p>`
      : "";
    const genres = book.genres?.length
      ? `<div class="genre-list">${renderGenreTags(book.genres)}</div>`
      : "";

    return `
      <article class="book-card status-${escapeHtml(book.status)}" data-book-id="${book.id}" tabindex="0">
        <div class="card-body">
          <div class="card-top">
            <span class="status-badge">${label}</span>
            <button type="button" class="fav-btn ${book.favorite ? "is-active" : ""}" data-action="fav" data-book-id="${book.id}" title="Favorito" aria-label="Favoritar ${title}">
              ${heartIcon}
            </button>
          </div>
          <div>
            <h3 class="card-title">${title}</h3>
            ${author}
          </div>
          ${renderStars(book.rating)}
          ${review}
          ${genres}
        </div>
        <div class="card-footer">
          <span class="card-link">Diário</span>
          <div class="card-actions">
            <button type="button" class="card-action" data-action="edit" data-book-id="${book.id}" title="Editar" aria-label="Editar ${title}">
              ${editIcon}
            </button>
            <button type="button" class="card-action delete" data-action="delete" data-book-id="${book.id}" title="Excluir" aria-label="Excluir ${title}">
              ${trashIcon}
            </button>
          </div>
        </div>
      </article>`;
  };

  const renderReadingLogs = (logs = []) => {
    if (!logs.length) {
      return `<p class="logs-empty">Nenhum registro ainda.</p>`;
    }
    return logs
      .map(
        (log) => `
        <div class="log-item">
          <span class="log-page">p. ${Number(log.page)}</span>
          <div class="log-body">
            <span class="log-date">${formatDateBr(log.date)}</span>
            <p class="log-comment">${escapeHtml(log.comment)}</p>
          </div>
        </div>`
      )
      .join("");
  };

  const renderGenreChips = (genres = [], selectedIds = []) => {
    const selected = new Set(selectedIds.map(Number));
    return genres
      .map((g) => {
        const active = selected.has(Number(g.id));
        return `
          <button type="button" class="genre-chip ${active ? "is-selected" : ""}" data-genre-id="${g.id}" aria-pressed="${active}">
            ${escapeHtml(g.name)}
          </button>`;
      })
      .join("");
  };

  const showToast = (message, type = "") => {
    const container = document.getElementById("toast-container");
    const toast = document.createElement("div");
    toast.className = `toast ${type}`.trim();
    toast.textContent = message;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
  };

  window.ui = {
    STATUS_LABELS,
    escapeHtml,
    formatDateBr,
    todayIso,
    renderStars,
    renderGenreTags,
    renderBookCard,
    renderReadingLogs,
    renderGenreChips,
    showToast,
  };
})();
