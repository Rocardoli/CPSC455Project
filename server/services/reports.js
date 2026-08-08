const { ObjectId } = require("mongodb");
const { db } = require("../config/db");

const REPORT_REASONS = [
    "Harassment or abuse",
    "False or misleading information",
    "Spam or irrelevant content",
    "Hate or discrimination",
    "Private information",
    "Other"
];

const REPORT_STATUSES = [
    "new",
    "dismissed",
    "resolved"
];

function toObjectId(id) {
    if (id instanceof ObjectId) {
        return id;
    }

    if (!id) {
        return null;
    }

    if (ObjectId.isValid(id)) {
        return new ObjectId(id);
    }

    if (typeof id === "string" && id.length >= 20) {
        return id;
    }

    return null;
}

function idsMatch(firstId, secondId) {
    if (!firstId || !secondId) {
        return false;
    }

    return firstId.toString() === secondId.toString();
}

function normaliseString(value) {
    return typeof value === "string" ? value.trim() : "";
}

function isValidReportReason(reason) {
    return REPORT_REASONS.includes(reason);
}

function buildDocumentIdQueries(id) {
    const objectId = toObjectId(id);
    const queries = [];

    if (objectId) {
        queries.push({ _id: objectId });
    }

    if (typeof id === "string") {
        queries.push({ _id: id });
        queries.push({ id });
        queries.push({ frontendId: id });
    }

    return queries;
}

async function findDocumentById(collectionName, id) {
    const queries = buildDocumentIdQueries(id);

    if (queries.length === 0) {
        return null;
    }

    return db.collection(collectionName).findOne({
        $or: queries
    });
}

async function createReport(reportData) {
    const reviewId = reportData.reviewId;
    const reporterId = reportData.reporterId;
    const reason = normaliseString(reportData.reason);
    const details = normaliseString(reportData.details);

    if (!reviewId || !reporterId) {
        return {
            success: false,
            status: 400,
            message: "Review id and reporter id are required"
        };
    }

    if (!isValidReportReason(reason)) {
        return {
            success: false,
            status: 400,
            message: "Please choose a valid report reason"
        };
    }

    const review = await findDocumentById("reviews", reviewId);

    if (!review) {
        return {
            success: false,
            status: 404,
            message: "Review not found"
        };
    }

    const reporter = await findDocumentById("users", reporterId);

    if (!reporter) {
        return {
            success: false,
            status: 404,
            message: "Reporter not found"
        };
    }

    if (idsMatch(review.reviewerId, reporter._id)) {
        return {
            success: false,
            status: 400,
            message: "You cannot report your own review"
        };
    }

    const now = new Date();
    const report = {
        reviewId: review._id,
        reporterId: reporter._id,
        reason,
        details,
        status: "new",
        createdAt: now,
        updatedAt: now
    };

    const result = await db.collection("reports").insertOne(report);

    return {
        success: true,
        status: 201,
        report: {
            _id: result.insertedId,
            ...report
        }
    };
}

async function getReports(status) {
    const query = {};

    if (status && REPORT_STATUSES.includes(status)) {
        query.status = status;
    }

    const reports = await db.collection("reports")
        .find(query)
        .sort({ createdAt: -1 })
        .toArray();

    return enrichReports(reports);
}

async function updateReportStatus(reportId, status, adminId) {
    if (!REPORT_STATUSES.includes(status)) {
        return {
            success: false,
            status: 400,
            message: "Invalid report status"
        };
    }

    const report = await findDocumentById("reports", reportId);

    if (!report) {
        return {
            success: false,
            status: 404,
            message: "Report not found"
        };
    }

    const updatedAt = new Date();
    const moderatorId = normaliseString(adminId);

    await db.collection("reports").updateOne(
        { _id: report._id },
        {
            $set: {
                status,
                updatedAt,
                resolvedAt: status === "new" ? null : updatedAt,
                resolvedBy: status === "new" ? null : moderatorId
            }
        }
    );

    if (status === "new" || status === "dismissed") {
        await db.collection("reviews").updateOne(
            { _id: report.reviewId },
            {
                $set: {
                    status: "visible",
                    unhiddenBy: moderatorId || "admin",
                    unhiddenAt: updatedAt,
                    updatedAt
                },
                $unset: {
                    hiddenReason: "",
                    hiddenBy: "",
                    hiddenAt: ""
                }
            }
        );
    }

    return {
        success: true,
        status: 200,
        message: "Report status updated"
    };
}

async function hideReportedReview(reportId, adminId) {
    const report = await findDocumentById("reports", reportId);

    if (!report) {
        return {
            success: false,
            status: 404,
            message: "Report not found"
        };
    }

    const review = await findDocumentById("reviews", report.reviewId);

    if (!review) {
        return {
            success: false,
            status: 404,
            message: "Review not found"
        };
    }

    const updatedAt = new Date();
    const moderatorId = normaliseString(adminId) || "admin";

    await db.collection("reviews").updateOne(
        { _id: review._id },
        {
            $set: {
                status: "hidden",
                hiddenReason: report.reason,
                hiddenBy: moderatorId,
                hiddenAt: updatedAt,
                updatedAt
            }
        }
    );

    await db.collection("reports").updateOne(
        { _id: report._id },
        {
            $set: {
                status: "resolved",
                resolvedBy: moderatorId,
                resolvedAt: updatedAt,
                updatedAt
            }
        }
    );

    return {
        success: true,
        status: 200,
        message: "Review hidden and report resolved"
    };
}

async function unhideReportedReview(reportId, adminId) {
    const report = await findDocumentById("reports", reportId);

    if (!report) {
        return {
            success: false,
            status: 404,
            message: "Report not found"
        };
    }

    const review = await findDocumentById("reviews", report.reviewId);

    if (!review) {
        return {
            success: false,
            status: 404,
            message: "Review not found"
        };
    }

    const updatedAt = new Date();
    const moderatorId = normaliseString(adminId) || "admin";

    await db.collection("reviews").updateOne(
        { _id: review._id },
        {
            $set: {
                status: "visible",
                unhiddenBy: moderatorId,
                unhiddenAt: updatedAt,
                updatedAt
            },
            $unset: {
                hiddenReason: "",
                hiddenBy: "",
                hiddenAt: ""
            }
        }
    );

    await db.collection("reports").updateOne(
        { _id: report._id },
        {
            $set: {
                status: "dismissed",
                resolvedBy: moderatorId,
                resolvedAt: updatedAt,
                updatedAt
            }
        }
    );

    return {
        success: true,
        status: 200,
        message: "Review unhidden"
    };
}

async function enrichReports(reports) {
    if (reports.length === 0) {
        return [];
    }

    const reviewIds = reports.map((report) => report.reviewId).filter(Boolean);
    const reviews = await db.collection("reviews")
        .find({ _id: { $in: reviewIds } })
        .toArray();

    const reviewMap = new Map(reviews.map((review) => [review._id.toString(), review]));
    const userIds = [];
    const listingIds = [];

    reports.forEach(function(report) {
        if (report.reporterId) {
            userIds.push(report.reporterId);
        }

        const review = reviewMap.get(report.reviewId?.toString());

        if (review) {
            if (review.reviewerId) userIds.push(review.reviewerId);
            if (review.revieweeId) userIds.push(review.revieweeId);
            if (review.listingId) listingIds.push(review.listingId);
        }
    });

    const users = await db.collection("users")
        .find({ _id: { $in: userIds } })
        .project({
            firstName: 1,
            lastName: 1,
            firstname: 1,
            lastname: 1,
            email: 1,
            university: 1
        })
        .toArray();

    const listings = await db.collection("listings")
        .find({ _id: { $in: listingIds } })
        .project({
            title: 1,
            location: 1,
            frontendId: 1
        })
        .toArray();

    const userMap = new Map(users.map((user) => [user._id.toString(), formatUser(user)]));
    const listingMap = new Map(listings.map((listing) => [listing._id.toString(), listing]));

    return reports.map(function(report) {
        const review = reviewMap.get(report.reviewId?.toString()) || null;

        return {
            ...report,
            review,
            reporter: userMap.get(report.reporterId?.toString()) || null,
            reviewer: review
                ? userMap.get(review.reviewerId?.toString()) || null
                : null,
            reviewee: review
                ? userMap.get(review.revieweeId?.toString()) || null
                : null,
            listing: review
                ? listingMap.get(review.listingId?.toString()) || null
                : null
        };
    });
}

function formatUser(user) {
    const firstName = user.firstName || user.firstname || "";
    const lastName = user.lastName || user.lastname || "";

    return {
        _id: user._id,
        name: `${firstName} ${lastName}`.trim() || user.email || "User",
        email: user.email || "",
        university: user.university || ""
    };
}

module.exports = {
    REPORT_REASONS,
    REPORT_STATUSES,
    toObjectId,
    idsMatch,
    isValidReportReason,
    createReport,
    getReports,
    updateReportStatus,
    hideReportedReview,
    unhideReportedReview
};
