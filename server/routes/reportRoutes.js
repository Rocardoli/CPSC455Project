const express = require("express");
const reports = require("../services/reports");

const router = express.Router();

router.post("/reports", async function(req, res) {
    try {
        const result = await reports.createReport(req.body || {});

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not create report", error);

        res.status(500).json({
            success: false,
            message: "Could not create report"
        });
    }
});

router.get("/admin/reports", async function(req, res) {
    try {
        const loadedReports = await reports.getReports(req.query.status);

        res.json({
            success: true,
            reports: loadedReports
        });
    } catch (error) {
        console.error("Could not load reports", error);

        res.status(500).json({
            success: false,
            message: "Could not load reports"
        });
    }
});

router.patch("/admin/reports/:reportId/status", async function(req, res) {
    try {
        const result = await reports.updateReportStatus(
            req.params.reportId,
            req.body.status,
            req.body.adminId
        );

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not update report", error);

        res.status(500).json({
            success: false,
            message: "Could not update report"
        });
    }
});

router.patch("/admin/reports/:reportId/hide-review", async function(req, res) {
    try {
        const result = await reports.hideReportedReview(
            req.params.reportId,
            req.body.adminId
        );

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not hide review", error);

        res.status(500).json({
            success: false,
            message: "Could not hide review"
        });
    }
});

router.patch("/admin/reports/:reportId/unhide-review", async function(req, res) {
    try {
        const result = await reports.unhideReportedReview(
            req.params.reportId,
            req.body.adminId
        );

        res.status(result.status).json(result);
    } catch (error) {
        console.error("Could not unhide review", error);

        res.status(500).json({
            success: false,
            message: "Could not unhide review"
        });
    }
});

module.exports = router;
