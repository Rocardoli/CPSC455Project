const assert = require("assert");
const reports = require("../services/reports");

describe("Report Helper Tests", function() {
    describe("isValidReportReason", function() {
        it("should accept supported report reasons", function() {
            assert.equal(reports.isValidReportReason("Harassment or abuse"), true);
            assert.equal(reports.isValidReportReason("False or misleading information"), true);
            assert.equal(reports.isValidReportReason("Other"), true);
        });

        it("should reject unsupported report reasons", function() {
            assert.equal(reports.isValidReportReason("Bad review"), false);
            assert.equal(reports.isValidReportReason(""), false);
            assert.equal(reports.isValidReportReason(null), false);
        });
    });

    describe("idsMatch", function() {
        it("should match equivalent string ids", function() {
            assert.equal(reports.idsMatch("abc123", "abc123"), true);
        });

        it("should reject missing or different ids", function() {
            assert.equal(reports.idsMatch("abc123", "def456"), false);
            assert.equal(reports.idsMatch(null, "def456"), false);
        });
    });

    describe("toObjectId", function() {
        it("should preserve long string ids used by Firebase-style accounts", function() {
            assert.equal(reports.toObjectId("firebase-user-id-123456").toString(), "firebase-user-id-123456");
        });

        it("should reject short invalid ids", function() {
            assert.equal(reports.toObjectId("bad"), null);
        });
    });
});
