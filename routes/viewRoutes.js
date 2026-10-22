const express = require("express");
const viewController = require("../controllers/viewController");
const authController = require("../controllers/authController");

const router = express.Router();

// Unprotected Pages
router.get("/", authController.isUserLoggedIn, viewController.homePage);

router.get(
  "/properties/:propertySlug",
  authController.isUserLoggedIn,
  viewController.propertyDetailPage,
);

router.get(
  "/agents/:agencyName",
  authController.isUserLoggedIn,
  viewController.agentsPage,
);

router.get(
  "/properties",
  authController.isUserLoggedIn,
  viewController.browseProperties,
);

router.get(
  "/agents",
  authController.isUserLoggedIn,
  viewController.browseAgents,
);

router.get(
  "/become-an-agent",
  authController.isUserLoggedIn,
  viewController.becomeAnAgent,
);

router.get("/about", authController.isUserLoggedIn, viewController.aboutPage);

router.get(
  "/services",
  authController.isUserLoggedIn,
  viewController.servicesPage,
);

// Signing In
router.get("/sign-up", viewController.signUpPage);

router.get("/login", viewController.loginPage);

router.get("/logout", authController.logout);

// Protected Pages
// router.use(authController.protectResources);
// router.use(authController.isAgent);

router.use("/account", authController.protectResources, authController.isAgent);

router.get("/account/dashboard", viewController.userDashboard);

router.get("/account/inquiries", viewController.inquiries_Users);

router.get("/account/recommended-for-you", viewController.recommendedForUsers);

router.get("/account/favourites", viewController.savedPropertiesPage);

router.get("/account/account-settings", viewController.accountSettings);

// Agent Pages

router.use("/account/agents", authController.protectAgentResource);

router.use("/account/agents/agent-dashboard", viewController.agentDashboard);

router.get("/account/agents/view-all-listings", viewController.allListings);

router.get("/account/agents/create-new-listing", viewController.createListing);

router.get(
  "/account/agents/edit-listings/:propertyId",
  viewController.editListing,
);

router.get("/account/agents/agent-inquiries", viewController.inquiries_agents);

module.exports = router;
