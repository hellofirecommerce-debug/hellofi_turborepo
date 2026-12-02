export const mutations = `#graphql
  addToCart(input: AddToCartInput!): Cart!
  updateCartItem(input: UpdateCartItemInput!): Cart!
  setAllCartItemsSelected(selected: Boolean!): Cart!
  removeCartItem(itemId: ID!): Cart!
  clearCart: Cart!
`;
