const express = require("express");

const agentController = require("../controllers/agentController");
const authController = require("../controllers/authController");
const propertyRouter = require("./propertiesRoute");

const router = express.Router();

router.use("/:agentId/properties", propertyRouter);

// router.use(authController.protectResources);

router.route("/become-an-agent").post(agentController.becomeAnAgent);

// router.use(authController.restrictTo('admin'));

router
  .route("/")
  .get(agentController.getAllAgents)
  .post(agentController.createAgents);

router
  .route("/:id")
  .get(agentController.getAgent)
  .patch(agentController.updateAgent)
  .delete(agentController.deleteAgent);

module.exports = router;
