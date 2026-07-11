const API_URL = "http://localhost:8080/api";

const REPORT_REASONS = [
    "Harassment or abuse",
    "False or misleading information",
    "Spam or irrelevant content",
    "Hate or discrimination",
    "Private information",
    "Other"
];

async function createReport(reportData) {
    const response = await fetch(`${API_URL}/reports`, {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(reportData)
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not submit report");
    }

    return result;
}

async function getAdminReports(status) {
    const url = new URL(`${API_URL}/admin/reports`);

    if (status) {
        url.searchParams.set("status", status);
    }

    const response = await fetch(url.toString());
    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not load reports");
    }

    return result.reports || [];
}

async function updateReportStatus(reportId, status, adminId) {
    const response = await fetch(`${API_URL}/admin/reports/${reportId}/status`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            status,
            adminId
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not update report");
    }

    return result;
}

async function hideReportedReview(reportId, adminId) {
    const response = await fetch(`${API_URL}/admin/reports/${reportId}/hide-review`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            adminId
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not hide review");
    }

    return result;
}

async function unhideReportedReview(reportId, adminId) {
    const response = await fetch(`${API_URL}/admin/reports/${reportId}/unhide-review`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            adminId
        })
    });

    const result = await response.json();

    if (!response.ok) {
        throw new Error(result.message || "Could not unhide review");
    }

    return result;
}

export {
    REPORT_REASONS,
    createReport,
    getAdminReports,
    updateReportStatus,
    hideReportedReview,
    unhideReportedReview
};
