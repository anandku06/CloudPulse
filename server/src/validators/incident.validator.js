const { z } = require("zod");

const objectId = z.string().regex(/^[a-f\d]{24}$/i, "Invalid service id");

exports.createIncidentSchema = z.object({
    title: z.string().trim().min(2).max(150),
    description: z.string().trim().min(2).max(2000),
    serviceId: objectId,
    severity: z.enum(["Low", "Medium", "Critical"]).optional(),
    status: z.enum(["Investigating", "Identified", "Resolved"]).optional(),
});

exports.updateIncidentSchema = z.object({
    message: z.string().trim().min(1).max(1000),
    status: z.enum(["Investigating", "Identified", "Resolved"]).optional(),
});
