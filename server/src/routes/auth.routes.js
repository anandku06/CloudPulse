const c = require("../controllers/auth.controller");
const auth = require("../middleware/auth.middleware");
const validate = require("../middleware/validate.middleware");
const v = require("../validators/auth.validator");

const router = require("express").Router();

router.post("/register", validate(v.registerSchema), c.register);
router.post("/login", validate(v.loginSchema), c.login);
router.get("/me", auth, c.me);

module.exports = router;