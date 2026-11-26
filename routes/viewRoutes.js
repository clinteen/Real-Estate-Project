const express = require("express");
const viewController = require("../controllers/viewController");
const authController = require("../controllers/authController");

const router = express.Router();

// Unprotected Pages
router.get(
  "/",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.homePage,
);

router.get(
  "/properties/:propertySlug",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.propertyDetailPage,
);

router.get(
  "/agents/:agencyName",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.agentsPage,
);

router.get(
  "/properties",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.browseProperties,
);

router.get(
  "/agents",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.browseAgents,
);

router.get(
  "/become-an-agent",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.becomeAnAgent,
);

router.get(
  "/about",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.aboutPage,
);

router.get(
  "/services",
  authController.isUserLoggedIn,
  authController.isAgent,
  viewController.servicesPage,
);

// Signing In
router.get("/sign-up", viewController.signUpPage);

router.get("/login", viewController.loginPage);

router.get("/logout", authController.logout);

router.get("/verify-email/:email", viewController.verifyEmail);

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
