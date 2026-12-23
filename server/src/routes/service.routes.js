const c = require("../controllers/service.controller");
const auth = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const v = require("../validators/service.validator");

const router = require("express").Router();

router.get("/", c.list);
router.post("/", auth, validate(v.createServiceSchema), c.create);
router.get("/:id", c.getOne);
router.patch("/:id", auth, validate(v.updateServiceSchema), c.update);
router.delete("/:id", auth, c.remove);

module.exports = router;