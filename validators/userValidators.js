const { z } = require("zod");

exports.signupSchema = z
  .object({
    name: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? "Name is required"
            : "Name must be a string",
      })
      .trim()
      .min(1, "Name is required"),
    email: z.email({
      error: (issue) =>
        issue.input === undefined
          ? "email is required"
          : "email must be a string",
    }),
    password: z
      .string({
        error: (issue) =>
          issue.input === undefined
            ? "password is required"
            : "password must be a string",
      })
      .min(8, {
        message: "password is too short! Must be larger than 8 characters",
      })
      .max(128, {
        message: "password is too long! Must be smaller than 128 characters.",
      }),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

exports.loginSchema = z.object({
  email: z.email({
    error: (issue) =>
      issue.input === undefined
        ? "email is required"
        : "email must be a string",
  }),
  password: z
    .string({
      error: (issue) =>
        issue.input === undefined
          ? "password is required"
          : "password must be a string",
    })
    .min(8, {
      message: "password is too short! Must be larger than 8 characters",
    })
    .max(128, {
      message: "password is too long! Must be smaller than 128 characters.",
    }),
});
