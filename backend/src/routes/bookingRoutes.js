const router = require("express").Router();
const { HttpError } = require("../utils/errors");

router.param("id", (req, res, next, id) =>
  next(/^\d+$/.test(id) ? undefined : new HttpError(404, "Not found")),
);

const controller = require("../controllers/bookingController");
const { authenticate } = require("../middleware/auth");

router.use(authenticate);
router.get("/me", controller.mine);
router.post("/:id/cancel", controller.cancel);
module.exports = router;
