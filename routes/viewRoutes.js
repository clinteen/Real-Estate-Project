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

router.get("/agents/:agencyName", viewController.agentsPage);

// Signing In
router.get("/sign-up", viewController.signUpPage);

router.get("/login", viewController.loginPage);

router.get("/logout", authController.logout);

// Protected Pages
// router.use(authController.protectResources);
// router.use(authController.isAgent);

router.use("/account", authController.protectResources, authController.isAgent);

router.get("/account/profile", viewController.profilePage);

router.get("/account/favourites", viewController.savedPropertiesPage);

// Agent Pages

router.use("/account/agents", authController.protectAgentResource);

router.get("/account/agents/view-all-listings", viewController.allListings);

router.get("/account/agents/create-new-listing", viewController.createListing);

module.exports = router;
