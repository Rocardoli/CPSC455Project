const assert = require("assert");

const {
    isValidDateString,
    isValidDateRange,
    datesOverlap,
    getBookingDates,
    isWithinListingAvailability,
    canChangeBookingStatus
} = require("../services/bookings");


describe("Booking Helper Tests", function() {
    describe("isValidDateString", function() {
        it("should accept valid dates", function() {
            assert.equal(isValidDateString("2026-07-01"), true);
            assert.equal(isValidDateString("2024-02-29"), true);
        });

        it("should reject invalid date formats", function() {
            assert.equal(isValidDateString("2026/07/01"), false);
            assert.equal(isValidDateString("July 1, 2026"), false);
            assert.equal(isValidDateString("2026-7-1"), false);
        });

        it("should reject invalid calendar dates", function() {
            assert.equal(isValidDateString("2026-02-29"), false);
            assert.equal(isValidDateString("2026-13-01"), false);
            assert.equal(isValidDateString("2026-04-31"), false);
        });
    });


    describe("isValidDateRange", function() {
        it("should accept a check-out date after check-in", function() {
            assert.equal(
                isValidDateRange("2026-07-01", "2026-07-05"),
                true
            );
        });

        it("should reject the same check-in and check-out date", function() {
            assert.equal(
                isValidDateRange("2026-07-01", "2026-07-01"),
                false
            );
        });

        it("should reject check-out before check-in", function() {
            assert.equal(
                isValidDateRange("2026-07-05", "2026-07-01"),
                false
            );
        });
    });


    describe("datesOverlap", function() {
        it("should detect overlapping booking dates", function() {
            assert.equal(
                datesOverlap(
                    "2026-07-01",
                    "2026-07-05",
                    "2026-07-04",
                    "2026-07-08"
                ),
                true
            );
        });

        it("should allow bookings that meet on the same day", function() {
            assert.equal(
                datesOverlap(
                    "2026-07-01",
                    "2026-07-05",
                    "2026-07-05",
                    "2026-07-08"
                ),
                false
            );
        });

        it("should reject separate booking dates as non-overlapping", function() {
            assert.equal(
                datesOverlap(
                    "2026-07-01",
                    "2026-07-03",
                    "2026-07-05",
                    "2026-07-08"
                ),
                false
            );
        });
    });


    describe("getBookingDates", function() {
        it("should read checkIn and checkOut fields", function() {
            const result = getBookingDates({
                checkIn: "2026-07-01",
                checkOut: "2026-07-05"
            });

            assert.equal(result.checkIn, "2026-07-01");
            assert.equal(result.checkOut, "2026-07-05");
        });

        it("should support old startDate and endDate fields", function() {
            const result = getBookingDates({
                startDate: new Date("2026-07-01T00:00:00.000Z"),
                endDate: new Date("2026-07-05T00:00:00.000Z")
            });

            assert.equal(result.checkIn, "2026-07-01");
            assert.equal(result.checkOut, "2026-07-05");
        });
    });


    describe("isWithinListingAvailability", function() {
        const availability = [
            {
                start: "2026-07-01",
                end: "2026-07-10"
            },
            {
                start: "2026-08-01",
                end: "2026-08-15"
            }
        ];

        it("should accept dates fully inside an available period", function() {
            assert.equal(
                isWithinListingAvailability(
                    "2026-07-03",
                    "2026-07-07",
                    availability
                ),
                true
            );
        });

        it("should accept dates matching the availability boundaries", function() {
            assert.equal(
                isWithinListingAvailability(
                    "2026-07-01",
                    "2026-07-10",
                    availability
                ),
                true
            );
        });

        it("should reject dates outside availability", function() {
            assert.equal(
                isWithinListingAvailability(
                    "2026-07-09",
                    "2026-07-12",
                    availability
                ),
                false
            );
        });

        it("should reject dates that cross separate available periods", function() {
            assert.equal(
                isWithinListingAvailability(
                    "2026-07-08",
                    "2026-08-03",
                    availability
                ),
                false
            );
        });
    });


    describe("canChangeBookingStatus", function() {
        it("should allow a host to approve or deny a pending request", function() {
            assert.equal(
                canChangeBookingStatus("pending", "approved", "host"),
                true
            );

            assert.equal(
                canChangeBookingStatus("pending", "denied", "host"),
                true
            );
        });

        it("should allow a guest to cancel a pending request", function() {
            assert.equal(
                canChangeBookingStatus("pending", "cancelled", "guest"),
                true
            );
        });

        it("should not allow a guest to approve a request", function() {
            assert.equal(
                canChangeBookingStatus("pending", "approved", "guest"),
                false
            );
        });

        it("should allow a host to complete an approved stay", function() {
            assert.equal(
                canChangeBookingStatus("approved", "completed", "host"),
                true
            );
        });

        it("should allow either connected user to cancel an approved stay", function() {
            assert.equal(
                canChangeBookingStatus("approved", "cancelled", "host"),
                true
            );

            assert.equal(
                canChangeBookingStatus("approved", "cancelled", "guest"),
                true
            );
        });

        it("should reject changes after a booking is completed", function() {
            assert.equal(
                canChangeBookingStatus("completed", "cancelled", "guest"),
                false
            );

            assert.equal(
                canChangeBookingStatus("completed", "approved", "host"),
                false
            );
        });
    });
});