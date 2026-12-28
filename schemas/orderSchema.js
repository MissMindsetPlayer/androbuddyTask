
const { z } = require("zod");

const createOrderSchema = z.object({
  shipping_address: z.string().min(5, "Shipping address is required")
});

module.exports = { createOrderSchema };
