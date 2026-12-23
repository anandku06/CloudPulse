const { z } = require("zod");

const statuses = ["Operational", "Degraded", "Outage"];

exports.createServiceSchema = z.object({
  name: z.string().trim().min(2).max(100),
  description: z.string().trim().max(1000).optional(),
  endpointUrl: z.url().optional().or(z.literal("")),
  status: z.enum(statuses).optional(),
});

exports.updateServiceSchema = exports.createServiceSchema
  .partial()
  .refine((x) => Object.keys(x).length, "At least one field is required");
