(() => {
  const { api, ui } = window;
  const $ = (id) => document.getElementById(id);

  const state = {
    genres: [],
    books: [],
    filters: { status: "all", favorite: false, genre_id: "", author: "" },
    activeBook: null,
    editingId: null,
    deletingId: null,
    formRating: null,
    formFavorite: false,
    formGenreIds: new Set(),
  };

  let authorTimer = null;
  const bookModal = $("book-modal");
  const drawer = $("detail-drawer");
  const deleteModal = $("delete-modal");
  const tabs = [...document.querySelectorAll("[data-status-tab]")];

  const isFiltering = () =>
    state.filters.status !== "all" ||
    state.filters.favorite ||
    state.filters.genre_id !== "" ||
    state.filters.author.trim() !== "";

  const setOffline = (offline) => ($("offline-banner").hidden = !offline);
  const showError = (el, msg = "") => { el.textContent = msg; el.hidden = !msg; };

  const updateCounts = (allBooks = []) => {
    const counts = { all: allBooks.length, want_to_read: 0, reading: 0, completed: 0 };
    allBooks.forEach((b) => { if (b.status in counts) counts[b.status] += 1; });
    Object.entries(counts).forEach(([k, v]) => ($(`count-${k}`).textContent = v));
  };

  const syncStars = (rating) => {
    const val = rating || 0;
    $("form-star-picker").querySelectorAll(".star-btn").forEach((btn) => {
      btn.classList.toggle("is-active", Number(btn.dataset.star) <= val);
    });
    $("btn-clear-rating").hidden = val < 1;
  };

  const syncCompletedFields = () => {
    const isCompleted = $("book-status").value === "completed";
    $("form-rating-field").hidden = !isCompleted;
    $("form-review-field").hidden = !isCompleted;
  };

  const syncFavToggle = () => {
    $("form-favorite-toggle").classList.toggle("is-active", state.formFavorite);
    $("form-favorite-toggle").setAttribute("aria-pressed", state.formFavorite);
  };

  const renderBooks = () => {
    const filtering = isFiltering();
    $("btn-clear-filters").hidden = !filtering;

    if (!state.books.length) {
      $("results-summary").textContent = "";
      $("books-container").innerHTML = filtering
        ? `<div class="empty-state"><img src="./assets/book.png" alt="" /><h3>Nenhum livro encontrado</h3><p>Tente mudar os filtros.</p><button type="button" class="btn btn-secondary" data-action="clear">Limpar filtros</button></div>`
        : `<div class="empty-state"><img src="./assets/book.png" alt="" /><h3>Nenhum livro cadastrado</h3><p>Adicione o primeiro livro na sua estante.</p><button type="button" class="btn btn-primary" data-action="new">+ Novo livro</button></div>`;
      return;
    }

    $("results-summary").textContent = state.books.length === 1 ? "1 livro" : `${state.books.length} livros`;
    $("books-container").innerHTML = state.books.map(ui.renderBookCard).join("");
  };

  const renderOffline = () => {
    $("results-summary").textContent = "";
    $("books-container").innerHTML = `<div class="empty-state"><img src="./assets/book.png" alt="" /><h3>Sem conexão com a API</h3><p>Verifique se o servidor está rodando em 127.0.0.1:8000.</p><button type="button" class="btn btn-primary" data-action="retry">Tentar novamente</button></div>`;
  };

  const populateGenreFilter = () => {
    const select = $("filter-genre");
    const current = select.value;
    select.innerHTML =
      `<option value="">Todos os gêneros</option>` +
      state.genres.map((g) => `<option value="${g.id}">${ui.escapeHtml(g.name)}</option>`).join("");
    select.value = current;
  };

  const loadInitial = async () => {
    $("results-summary").textContent = "Carregando…";
    try {
      const [genres, books] = await Promise.all([api.listGenres(), api.listBooks()]);
      state.genres = genres || [];
      state.books = books || [];
      setOffline(false);
      populateGenreFilter();
      updateCounts(state.books);
      renderBooks();
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      renderOffline();
    }
  };

  const loadBooks = async () => {
    try {
      state.books = (await api.listBooks(state.filters)) || [];
      setOffline(false);
      if (!isFiltering()) updateCounts(state.books);
      renderBooks();
    } catch (err) {
      if (err.isNetworkError) { setOffline(true); renderOffline(); }
      else ui.showToast(err.message, "error");
    }
  };

  const refreshAfterChange = async () => {
    if (isFiltering()) {
      const [, all] = await Promise.all([loadBooks(), api.listBooks()]);
      updateCounts(all || []);
    } else {
      await loadBooks();
    }
  };

  // Modal criar/editar livro
  const openBookModal = (book = null) => {
    $("book-form").reset();
    showError($("book-form-error"));

    state.editingId = book?.id ?? null;
    $("book-modal-title").textContent = book ? "Editar livro" : "Novo livro";
    $("book-name").value = book?.name ?? "";
    $("book-author").value = book?.author ?? "";
    $("book-review").value = book?.review ?? "";
    $("book-status").value = book?.status ?? (state.filters.status !== "all" ? state.filters.status : "want_to_read");
    state.formRating = book?.rating ?? null;
    state.formFavorite = Boolean(book?.favorite);
    state.formGenreIds = new Set((book?.genres || []).map((g) => Number(g.id)));

    syncStars(state.formRating);
    syncFavToggle();
    $("form-genres-picker").innerHTML = ui.renderGenreChips(state.genres, [...state.formGenreIds]);
    syncCompletedFields();

    bookModal.showModal();
    $("book-name").focus();
  };

  const submitBook = async (e) => {
    e.preventDefault();
    showError($("book-form-error"));

    const name = $("book-name").value.trim();
    if (!name) {
      showError($("book-form-error"), "Informe o título do livro.");
      return $("book-name").focus();
    }

    const status = $("book-status").value;
    const payload = {
      name,
      author: $("book-author").value.trim() || null,
      status,
      favorite: state.formFavorite,
      genre_ids: [...state.formGenreIds],
    };
    if (status === "completed") {
      payload.rating = state.formRating || null;
      payload.review = $("book-review").value.trim() || null;
    }

    const editingId = state.editingId;
    $("btn-save-book").disabled = true;
    try {
      await (editingId ? api.updateBook(editingId, payload) : api.createBook(payload));
      setOffline(false);
      bookModal.close();
      ui.showToast(editingId ? "Livro atualizado." : "Livro adicionado.", "success");
      await refreshAfterChange();
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      showError($("book-form-error"), err.message);
    } finally {
      $("btn-save-book").disabled = false;
    }
  };

  // Drawer somente leitura + diário
  const renderDrawerBook = (book) => {
    state.activeBook = book;
    $("drawer-book-title").textContent = book.name;
    $("drawer-book-author").textContent = book.author || "";
    $("drawer-meta").className = `drawer-meta status-${book.status}`;
    $("drawer-status").textContent = ui.STATUS_LABELS[book.status] ?? ui.STATUS_LABELS.want_to_read;
    $("drawer-favorite").hidden = !book.favorite;

    const starsHtml = ui.renderStars(book.rating);
    $("drawer-stars").innerHTML = starsHtml;
    $("drawer-stars").hidden = !starsHtml;

    $("drawer-genres").innerHTML = ui.renderGenreTags(book.genres);
    $("drawer-genres").hidden = !book.genres?.length;
    $("drawer-review").textContent = book.review || "";
    $("drawer-review").hidden = !book.review?.trim();
  };

  const renderLogs = (logs = []) => {
    $("logs-count").textContent = logs.length;
    $("reading-logs-list").innerHTML = ui.renderReadingLogs(logs);
  };

  const openDrawer = async (bookId) => {
    $("drawer-content").hidden = true;
    $("drawer-state").hidden = false;
    $("drawer-state").textContent = "Carregando…";
    $("drawer-book-title").textContent = "";
    $("drawer-book-author").textContent = "";
    $("reading-log-form").reset();
    $("log-date").value = ui.todayIso();
    showError($("log-form-error"));
    drawer.showModal();

    try {
      const [book, logs] = await Promise.all([api.getBook(bookId), api.listReadingLogs(bookId)]);
      setOffline(false);
      $("drawer-state").hidden = true;
      $("drawer-content").hidden = false;
      renderDrawerBook(book);
      renderLogs(logs);
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      $("drawer-state").textContent = err.message;
    }
  };

  const submitLog = async (e) => {
    e.preventDefault();
    if (!state.activeBook) return;
    showError($("log-form-error"));

    const date = $("log-date").value;
    const rawPage = $("log-page").value.trim();
    const page = Number(rawPage);
    const comment = $("log-comment").value.trim();

    if (!date) return showError($("log-form-error"), "Informe a data.");
    if (rawPage === "" || !Number.isInteger(page) || page < 0) return showError($("log-form-error"), "Informe uma página válida (0 ou maior).");
    if (!comment) return showError($("log-form-error"), "Escreva um comentário.");

    $("btn-add-log").disabled = true;
    try {
      await api.createReadingLog(state.activeBook.id, { date, page, comment });
      renderLogs(await api.listReadingLogs(state.activeBook.id));
      $("log-page").value = "";
      $("log-comment").value = "";
      $("log-date").value = ui.todayIso();
      ui.showToast("Registro adicionado.", "success");
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      showError($("log-form-error"), err.message);
    } finally {
      $("btn-add-log").disabled = false;
    }
  };

  const toggleFavorite = async (bookId) => {
    const book = state.books.find((b) => b.id === bookId);
    if (!book) return;
    try {
      await api.updateBook(bookId, { favorite: !book.favorite });
      await refreshAfterChange();
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      ui.showToast(err.message, "error");
    }
  };

  const openDeleteModal = (book) => {
    state.deletingId = book.id;
    $("delete-book-name").textContent = book.name;
    deleteModal.showModal();
  };

  const confirmDelete = async () => {
    const id = state.deletingId;
    if (id === null) return;
    $("btn-confirm-delete").disabled = true;
    try {
      await api.deleteBook(id);
      deleteModal.close();
      if (drawer.open && state.activeBook?.id === id) drawer.close();
      ui.showToast("Livro excluído.", "success");
      await refreshAfterChange();
    } catch (err) {
      if (err.isNetworkError) setOffline(true);
      ui.showToast(err.message, "error");
    } finally {
      $("btn-confirm-delete").disabled = false;
    }
  };

  const clearFilters = () => {
    state.filters = { status: "all", favorite: false, genre_id: "", author: "" };
    $("filter-author").value = "";
    $("filter-genre").value = "";
    $("filter-favorite").classList.remove("is-active");
    $("filter-favorite").setAttribute("aria-pressed", "false");
    tabs.forEach((t) => t.classList.toggle("is-active", t.dataset.statusTab === "all"));
    loadBooks();
  };

  // Eventos
  $("btn-retry-connection").addEventListener("click", loadInitial);
  $("btn-new-book").addEventListener("click", () => openBookModal());
  $("btn-clear-filters").addEventListener("click", clearFilters);
  $("btn-close-book").addEventListener("click", () => bookModal.close());
  $("btn-cancel-book").addEventListener("click", () => bookModal.close());
  $("btn-close-drawer").addEventListener("click", () => drawer.close());
  $("btn-close-delete").addEventListener("click", () => deleteModal.close());
  $("btn-cancel-delete").addEventListener("click", () => deleteModal.close());
  $("btn-confirm-delete").addEventListener("click", confirmDelete);

  [bookModal, drawer, deleteModal].forEach((dlg) => {
    dlg.addEventListener("click", (e) => { if (e.target === dlg) dlg.close(); });
  });
  drawer.addEventListener("close", () => { state.activeBook = null; });
  bookModal.addEventListener("close", () => { state.editingId = null; });
  deleteModal.addEventListener("close", () => { state.deletingId = null; });

  tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      state.filters.status = tab.dataset.statusTab;
      tabs.forEach((t) => t.classList.toggle("is-active", t === tab));
      loadBooks();
    });
  });

  $("filter-author").addEventListener("input", (e) => {
    clearTimeout(authorTimer);
    authorTimer = setTimeout(() => { state.filters.author = e.target.value.trim(); loadBooks(); }, 300);
  });
  $("filter-genre").addEventListener("change", (e) => { state.filters.genre_id = e.target.value; loadBooks(); });
  $("filter-favorite").addEventListener("click", (e) => {
    state.filters.favorite = !state.filters.favorite;
    e.currentTarget.classList.toggle("is-active", state.filters.favorite);
    e.currentTarget.setAttribute("aria-pressed", state.filters.favorite);
    loadBooks();
  });

  $("books-container").addEventListener("click", (e) => {
    const btn = e.target.closest("[data-action]");
    if (btn) {
      e.stopPropagation();
      const id = Number(btn.dataset.bookId);
      const book = state.books.find((b) => b.id === id);
      const action = btn.dataset.action;
      if (action === "retry") loadInitial();
      else if (action === "clear") clearFilters();
      else if (action === "new") openBookModal();
      else if (action === "fav") toggleFavorite(id);
      else if (action === "edit" && book) openBookModal(book);
      else if (action === "delete" && book) openDeleteModal(book);
      return;
    }
    const card = e.target.closest(".book-card");
    if (card) openDrawer(Number(card.dataset.bookId));
  });

  $("books-container").addEventListener("keydown", (e) => {
    if (e.key === "Enter" && e.target.classList.contains("book-card")) openDrawer(Number(e.target.dataset.bookId));
  });

  $("book-form").addEventListener("submit", submitBook);
  $("book-status").addEventListener("change", syncCompletedFields);
  $("form-star-picker").addEventListener("click", (e) => {
    const btn = e.target.closest(".star-btn");
    if (!btn) return;
    const val = Number(btn.dataset.star);
    state.formRating = state.formRating === val ? null : val;
    syncStars(state.formRating);
  });
  $("btn-clear-rating").addEventListener("click", () => { state.formRating = null; syncStars(null); });
  $("form-favorite-toggle").addEventListener("click", () => { state.formFavorite = !state.formFavorite; syncFavToggle(); });
  $("form-genres-picker").addEventListener("click", (e) => {
    const chip = e.target.closest(".genre-chip");
    if (!chip) return;
    const id = Number(chip.dataset.genreId);
    const active = state.formGenreIds.has(id) ? (state.formGenreIds.delete(id), false) : (state.formGenreIds.add(id), true);
    chip.classList.toggle("is-selected", active);
    chip.setAttribute("aria-pressed", active);
  });

  $("reading-log-form").addEventListener("submit", submitLog);

  loadInitial();
})();
