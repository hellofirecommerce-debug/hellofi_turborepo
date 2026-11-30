export const mutations = `#graphql
  createConditionRule(input: CreateConditionRuleInput!): ConditionRule!
  updateConditionRule(input: UpdateConditionRuleInput!): ConditionRule!
  deleteConditionRule(id: ID!): DeleteResponse!

  createBrandScore(input: CreateBrandScoreInput!): OptionBrandScore!
  updateBrandScore(input: UpdateOptionScoreInput!): OptionBrandScore!
  updateSeriesScore(input: UpdateOptionScoreInput!): OptionSeriesScore!
  updateProductScore(input: UpdateOptionScoreInput!): OptionProductScore!
  deleteBrandScore(id: ID!): DeleteResponse!

  createSeriesScore(input: CreateSeriesScoreInput!): OptionSeriesScore!
  deleteSeriesScore(id: ID!): DeleteResponse!

  createProductScore(input: CreateProductScoreInput!): OptionProductScore!
  deleteProductScore(id: ID!): DeleteResponse!
`;
