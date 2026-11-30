export const mutations = `#graphql
  createBuyingProduct(
    input: CreateBuyingProductInput!
    variantImages: [VariantImageInput!]!
  ): BuyingProduct!

  updateBuyingProduct(
  id: ID!
  input: UpdateBuyingProductInput!
  variantImages: [VariantImageInput!]
  ): BuyingProduct!

  deleteBuyingProduct(id: ID!): DeleteResponse!

  addVariantToProduct(
    productId: ID!
    input: BuyingVariantInput!
    images: [Upload!]!
    defaultImageIndex: Int!
  ): BuyingVariant!

  # Edit ONE variant: its fields + images (kept keys in order, new uploads appended)
  updateBuyingVariant(
    variantId: ID!
    input: UpdateBuyingVariantInput!
    images: [Upload!]
    existingImageKeys: [String!]!
    defaultImageIndex: Int!
  ): BuyingVariant!

  deleteVariant(variantId: ID!): DeleteResponse!

  addVariantImages(
    variantId: ID!
    productId: ID!
    images: [Upload!]!
    defaultImageIndex: Int!
  ): BuyingProduct!

  deleteVariantImage(imageId: ID!): DeleteResponse!
`;
