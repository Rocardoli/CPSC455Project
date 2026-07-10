const assert = require("assert");
const { ObjectId } = require("mongodb");

const {
    buildDocumentIdQueries,
    isValidDateString,
    isValidDateRange,
    normaliseAvailability,
    normaliseLocation
} = require("../services/listings");


describe("Listing Helper Tests", function() {
    describe("buildDocumentIdQueries", function() {
        it("should support Mongo ObjectId strings and frontend ids", function() {
            const id = "64b7fce2a7c85f00320edcba";
            const result = buildDocumentIdQueries(id);

            assert.equal(result.length, 4);
            assert.equal(result[0]._id instanceof ObjectId, true);
            assert.deepEqual(result.slice(1), [
                { _id: id },
                { frontendId: id },
                { id }
            ]);
        });

        it("should support Firebase uid string ids", function() {
            const id = "firebase-user-123";
            const result = buildDocumentIdQueries(id);

            assert.deepEqual(result, [
                { _id: id },
                { frontendId: id },
                { id }
            ]);
        });
    });

    describe("isValidDateString", function() {
        it("should accept valid ISO date strings", function() {
            assert.equal(isValidDateString("2026-07-01"), true);
            assert.equal(isValidDateString("2024-02-29"), true);
        });

        it("should reject invalid date strings", function() {
            assert.equal(isValidDateString("2026/07/01"), false);
            assert.equal(isValidDateString("2026-02-29"), false);
            assert.equal(isValidDateString("2026-13-01"), false);
        });
    });

    describe("isValidDateRange", function() {
        it("should accept a checkout after checkin", function() {
            assert.equal(isValidDateRange("2026-07-01", "2026-07-05"), true);
        });

        it("should reject same-day or backwards ranges", function() {
            assert.equal(isValidDateRange("2026-07-01", "2026-07-01"), false);
            assert.equal(isValidDateRange("2026-07-05", "2026-07-01"), false);
        });
    });

    describe("normaliseAvailability", function() {
        it("should keep valid date ranges", function() {
            const result = normaliseAvailability([
                { start: "2026-07-01", end: "2026-07-05" }
            ]);

            assert.deepEqual(result, [
                { start: "2026-07-01", end: "2026-07-05" }
            ]);
        });

        it("should remove incomplete or invalid date ranges", function() {
            const result = normaliseAvailability([
                { start: "2026-07-01", end: "" },
                { start: "2026-07-05", end: "2026-07-01" },
                { start: "2026-08-01", end: "2026-08-03" }
            ]);

            assert.deepEqual(result, [
                { start: "2026-08-01", end: "2026-08-03" }
            ]);
        });
    });

    describe("normaliseLocation", function() {
        it("should trim location text and keep numeric map fields", function() {
            const result = normaliseLocation({
                city: " Vancouver ",
                province: " British Columbia ",
                country: " Canada ",
                lat: "49.2606",
                lng: "-123.246",
                privacyRadius: "800"
            });

            assert.deepEqual(result, {
                city: "Vancouver",
                province: "British Columbia",
                country: "Canada",
                lat: 49.2606,
                lng: -123.246,
                privacyRadius: 800
            });
        });

        it("should default missing country and invalid numeric fields", function() {
            const result = normaliseLocation({
                city: "Toronto",
                province: "Ontario",
                lat: "not-a-number",
                lng: null,
                privacyRadius: undefined
            });

            assert.deepEqual(result, {
                city: "Toronto",
                province: "Ontario",
                country: "Canada",
                lat: 0,
                lng: 0,
                privacyRadius: 500
            });
        });
    });
});
