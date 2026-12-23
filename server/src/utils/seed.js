require("dotenv").config();

const connectDB = require("../config/db");
const User = require("../models/User");
const Service = require("../models/Service");
const Incident = require("../models/Incident");

(async () => {
    await connectDB();

    // Use `save()` so User's pre-save middleware hashes the demo password.
    let user = await User.findOne({ email: "demo@cloudpulse.dev" }).select(
        "+password",
    );

    if (!user) {
        user = new User({
            name: "Demo Admin",
            email: "demo@cloudpulse.dev",
            password: "password123",
        });
    } else {
        user.name = "Demo Admin";
        user.password = "password123";
    }

    await user.save();

    await Service.deleteMany({ createdBy: user._id });

    const services = await Service.insertMany(
        ["Auth API", "Payment Gateway", "PostgreSQL Primary", "Notifications"].map(
            (name) => ({
                name,
                description: `${name} demo service`,
                createdBy: user._id,
            }),
        ),
    );

    await Incident.deleteMany({ createdBy: user._id });

    await Incident.create([
        {
            title: "Payment latency",
            description: "Investigating elevated latency.",
            service: services[1]._id,
            severity: "Medium",
            createdBy: user._id,
        },
        {
            title: "Database failover",
            description: "Primary database unavailable.",
            service: services[2]._id,
            severity: "Critical",
            createdBy: user._id,
        },
        {
            title: "Auth cache warming",
            description: "Resolved cache warmup delay.",
            service: services[0]._id,
            severity: "Low",
            status: "Resolved",
            resolvedAt: new Date(),
            createdBy: user._id,
        },
    ]);

    services[1].status = "Degraded";
    services[2].status = "Outage";

    await Promise.all(services.map((s) => s.save()));

    console.log("Seeded demo@cloudpulse.dev / password123");

    process.exit(0);
})().catch((err) => {
    console.error(err);
    process.exit(1);
});
