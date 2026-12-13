const router = require("express").Router();
const { HttpError } = require("../utils/errors");

router.param("id", (req, res, next, id) =>
  next(/^\d+$/.test(id) ? undefined : new HttpError(404, "Not found")),
);
const controller = require("../controllers/eventController");
const { authenticate, requireAdmin } = require("../middleware/auth");

router.use(authenticate);
router.get("/", controller.list);
router.get("/search", controller.search); // must come before '/:id'
router.post("/", requireAdmin, controller.create);
router.put("/:id", requireAdmin, controller.update);
router.delete("/:id", requireAdmin, controller.remove);
router.post("/:id/add-seats", requireAdmin, controller.addSeats);
router.post("/:id/book", controller.book);
module.exports = router;
