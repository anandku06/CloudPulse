const { z } = require("zod");

exports.registerSchema = z.object({
    name: z.string().trim().min(2).max(80),
    email: z.email(),
    password: z.string().min(8).max(128),
});

exports.loginSchema = z.object({
    email: z.email(),
    password: z.string().min(1),
});
