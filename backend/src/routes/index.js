const router = require("express").Router();

router.use("/auth", require("./authRoutes"));
router.use("/events", require("./eventRoutes"));
router.use("/bookings", require("./bookingRoutes"));
module.exports = router;
