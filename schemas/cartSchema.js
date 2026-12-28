
const { z } = require("zod");

const addCartItemSchema = z.object({
  product_id: z.number().int().positive(),
  quantity: z.number().int().positive()
});

const updateCartItemSchema = z.object({
  quantity: z.number().int().positive()
});

module.exports = {
  addCartItemSchema,
  updateCartItemSchema
};
