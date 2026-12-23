const c = require("../controllers/incident.controller");
const auth = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const v = require("../validators/incident.validator");

const router = require("express").Router();

router.get("/", c.list);
router.post("/", auth, validate(v.createIncidentSchema), c.create);
router.get("/:id", c.getOne);
router.post(
  "/:id/updates",
  auth,
  validate(v.updateIncidentSchema),
  c.addUpdate,
);
router.delete("/:id", auth, c.remove);

module.exports = router;
