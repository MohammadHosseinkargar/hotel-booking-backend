const swaggerJSDoc = require("swagger-jsdoc");
module.exports = swaggerJSDoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "Hotel Booking API", version: "1.0.0", description: "Scalable hotel booking backend" },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: { bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" } },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.js"],
});
