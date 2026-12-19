import { auth } from "../firebase";
import { onAuthStateChanged } from "firebase/auth";

document.addEventListener("DOMContentLoaded", function () {

    const ANALYSIS_KEY = "feedbackriseAnalysis";

    const list = document.getElementById("historyList");
    const countBadge = document.getElementById("historyCount");
    const searchInput = document.getElementById("historySearch");
    const emptyState = document.getElementById("historyEmpty");
    const noResult = document.getElementById("historyNoResult");

    if (!list || !countBadge || !searchInput || !emptyState || !noResult) {
        console.error("Elemen halaman histori tidak ditemukan.");
        return;
    }

    const TRASH_ICON =
        '<svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">' +
        '<path d="M9 3h6l1 1.5h4V7H4V4.5h4L9 3z"/>' +
        '<path d="M5.5 8.5h13l-1 12a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4l-1-12z"/>' +
        '</svg>';

    let items = [];

    // =====================================
    // FIREBASE AUTHENTICATION
    // =====================================

    async function getAuthToken() {
        const currentUser = await new Promise((resolve, reject) => {
            const unsubscribe = onAuthStateChanged(
                auth,
                (user) => {
                    unsubscribe();
                    resolve(user);
                },
                (error) => {
                    unsubscribe();
                    reject(error);
                }
            );
        });

        if (!currentUser) {
            throw new Error(
                "Sesi pengguna tidak ditemukan. Silakan login kembali."
            );
        }

        if (!currentUser.uid) {
            throw new Error("Firebase UID tidak ditemukan.");
        }

        return await currentUser.getIdToken();
    }

    // =====================================
    // REQUEST API
    // =====================================

    async function apiRequest(url, options = {}) {

        const token = await getAuthToken();

        const response = await fetch(url, {
            ...options,
            headers: {
                Accept: "application/json",
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
                ...(options.headers || {})
            }
        });

        const responseText = await response.text();

        let result = {};

        try {
            result = responseText ? JSON.parse(responseText) : {};
        } catch (error) {
            throw new Error("Server mengembalikan respons bukan JSON.");
        }

        if (!response.ok) {
            throw new Error(
                result.message ||
                result.detail ||
                "Permintaan ke server gagal."
            );
        }

        return result;
    }

    // =====================================
    // LOAD HISTORY DARI BACKEND
    // =====================================

    async function loadHistory() {

        list.replaceChildren();

        emptyState.hidden = true;
        noResult.hidden = true;

        list.appendChild(
            createText(
                "p",
                "history-loading",
                "Loading analysis history..."
            )
        );

        try {

            const result = await apiRequest("/api/history");

            items = Array.isArray(result.history)
            ? result.history
            : [];
            
            console.log("DATA HISTORY:", JSON.stringify(result, null, 2));

            items.sort(function (a, b) {
                return new Date(getCreatedAt(b) || 0) -
                    new Date(getCreatedAt(a) || 0);
            });

            render();

        } catch (error) {

            console.error("Gagal mengambil History:", error);

            list.replaceChildren();

            countBadge.textContent = "0 analyses in total";

            emptyState.hidden = true;
            noResult.hidden = true;

            list.appendChild(
                createText(
                    "p",
                    "history-error",
                    error.message || "Gagal memuat histori analisis."
                )
            );
        }
    }

    // =====================================
    // HELPER
    // =====================================

    function formatDate(value) {

        if (!value) return "-";

        const date = new Date(value);

        if (Number.isNaN(date.getTime())) return "-";

        return date.toLocaleDateString("en-US", {
            month: "short",
            day: "numeric",
            year: "numeric"
        });
    }

    function createText(tag, className, text) {

        const element = document.createElement(tag);

        if (className) {
            element.className = className;
        }

        element.textContent = text ?? "-";

        return element;
    }

    function getCreatedAt(item) {

        return (
            item.createdAt ||
            item.created_at ||
            item.data?.created_at ||
            item.data?.analysis?.created_at ||
            null
        );
    }

    function getAnalysisData(item) {

        const data = item.data || item;
        const analysis = data.analysis || data;

        return {
            data: data,
            analysis: analysis
        };
    }

    function getPriorityIssue(analysis) {

        const recommendations = Array.isArray(analysis.recommendations)
            ? analysis.recommendations
            : [];

        if (recommendations.length === 0) {
            return null;
        }

        return [...recommendations].sort(function (a, b) {
            return Number(b.issue_count || 0) -
                Number(a.issue_count || 0);
        })[0];
    }

    function getHistoryId(item) {

        return (
            item.id ||
            item.analysis_id ||
            item.data?.analysis_id ||
            item.data?.analysis?.analysis_id ||
            null
        );
    }

    // =====================================
    // MEMBUAT KARTU HISTORY
    // =====================================

    function createCard(item) {

        const result = getAnalysisData(item);
        const data = result.data;
        const analysis = result.analysis;

        const priorityIssue = getPriorityIssue(analysis);

        const card = document.createElement("article");
        card.className = "history-card";

        // Nama repository

        const repositoryName =
            data.repository ||
            item.repository ||
            item.title ||
            "Feedback Analysis";

        card.appendChild(
            createText(
                "h2",
                "history-card-title",
                repositoryName
            )
        );

        // Tanggal analisis

        card.appendChild(
            createText(
                "p",
                "history-date",
                formatDate(getCreatedAt(item))
            )
        );

        // Priority Issue

        card.appendChild(
            createText(
                "p",
                "history-label",
                "Priority Issue"
            )
        );

        if (priorityIssue) {

            const category =
                priorityIssue.category ||
                priorityIssue.cluster ||
                priorityIssue.title ||
                "Priority Issue";

            card.appendChild(
                createText(
                    "p",
                    "history-priority-category",
                    category
                )
            );

            const issueDetails = [];

            if (priorityIssue.issue_count !== undefined) {
                issueDetails.push(
                    priorityIssue.issue_count + " related issues"
                );
            }

            if (priorityIssue.percentage !== undefined) {
                issueDetails.push(
                    priorityIssue.percentage + "%"
                );
            }

            if (issueDetails.length > 0) {

                card.appendChild(
                    createText(
                        "p",
                        "history-issue-info",
                        issueDetails.join(" · ")
                    )
                );
            }

        } else {

            card.appendChild(
                createText(
                    "p",
                    "history-priority-category",
                    "Priority issue is not available."
                )
            );
        }

        // Recommendation

        card.appendChild(
            createText(
                "p",
                "history-label",
                "Recommendation"
            )
        );

        card.appendChild(
            createText(
                "p",
                "history-value",
                priorityIssue
                    ? (
                        priorityIssue.recommendation ||
                        priorityIssue.description ||
                        "Recommendation is not available."
                    )
                    : "Recommendation is not available."
            )
        );

        // Tombol aksi

        const actions = document.createElement("div");
        actions.className = "history-card-actions";

        // View Results

        const viewButton = document.createElement("button");

        viewButton.type = "button";
        viewButton.className = "history-view-button";
        viewButton.textContent = "View Results";

        viewButton.addEventListener("click", function () {
            viewResults(item);
        });

        // Delete

        const deleteButton = document.createElement("button");

        deleteButton.type = "button";
        deleteButton.className = "history-delete-button";

        deleteButton.setAttribute(
            "aria-label",
            "Delete analysis"
        );

        deleteButton.innerHTML = TRASH_ICON;

        deleteButton.addEventListener("click", function () {
            deleteItem(item, deleteButton);
        });

        actions.appendChild(viewButton);
        actions.appendChild(deleteButton);

        card.appendChild(actions);

        return card;
    }

    // =====================================
    // VIEW RESULTS
    // =====================================

    function viewResults(item) {

        try {

            const result = getAnalysisData(item);

            if (!Array.isArray(result.analysis.recommendations)) {
                alert("AI analysis data could not be found.");
                return;
            }

            // Penyimpanan sementara untuk halaman Analysis.
            // History tetap tersimpan di backend / Firestore.

            sessionStorage.setItem(
                ANALYSIS_KEY,
                JSON.stringify(result.data)
            );

            window.location.assign("/analysis");

        } catch (error) {

            console.error("Gagal membuka hasil analisis:", error);

            alert(
                "Hasil analisis tidak dapat dibuka. Silakan coba lagi."
            );
        }
    }

    // =====================================
    // DELETE HISTORY DARI BACKEND
    // =====================================

    async function deleteItem(item, button) {

        const analysisId = getHistoryId(item);

        if (!analysisId) {
            alert("ID analisis tidak ditemukan.");
            return;
        }

        const repositoryName =
            item.title ||
            item.repository ||
            item.data?.repository ||
            "analisis ini";

        if (!window.confirm(
            `Hapus analisis "${repositoryName}" dari histori?`
        )) {
            return;
        }

        try {

            button.disabled = true;

            await apiRequest(
                `/api/history/${encodeURIComponent(analysisId)}`,
                {
                    method: "DELETE"
                }
            );

            // Perbarui tampilan setelah server berhasil menghapus.

            items = items.filter(function (entry) {
                return getHistoryId(entry) !== analysisId;
            });

            render();

        } catch (error) {

            console.error("Gagal menghapus History:", error);

            alert(
                error.message ||
                "History gagal dihapus. Silakan coba kembali."
            );

            button.disabled = false;
        }
    }

    // =====================================
    // RENDER DAN SEARCH
    // =====================================

    function render() {

        const keyword = searchInput.value
            .trim()
            .toLowerCase();

        countBadge.textContent =
            items.length +
            (items.length === 1
                ? " analysis in total"
                : " analyses in total");

        list.replaceChildren();

        if (items.length === 0) {

            emptyState.hidden = false;
            noResult.hidden = true;

            return;
        }

        emptyState.hidden = true;

        const filtered = items.filter(function (item) {

            const result = getAnalysisData(item);
            const analysis = result.analysis;

            const priorityIssue = getPriorityIssue(analysis);

            const searchableText = [
                result.data.repository,
                item.repository,
                item.title,
                priorityIssue?.category,
                priorityIssue?.cluster,
                priorityIssue?.title,
                priorityIssue?.recommendation,
                priorityIssue?.description
            ].join(" ").toLowerCase();

            return searchableText.includes(keyword);
        });

        noResult.hidden = filtered.length > 0;

        filtered.forEach(function (item) {
            list.appendChild(createCard(item));
        });
    }

    // =====================================
    // EVENT DAN FIREBASE AUTHENTICATION
    // =====================================

    searchInput.addEventListener("input", render);

    // Tunggu Firebase memastikan status login pengguna.

    onAuthStateChanged(auth, function (user) {

        if (!user) {
            window.location.assign("/login");
            return;
        }

        loadHistory();
    });

});
