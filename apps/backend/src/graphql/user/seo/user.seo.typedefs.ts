export const typeDefs = `#graphql
  type PageSeo {
    # the one address this page has for Google (canonical)
    path: String!
    pageType: String!
    metaTitle: String!
    metaDescription: String!
    # buy products: {storage}, {ram}, {condition}, {price} and {used} are left
    # in, the website fills them for the chosen variant
    h1: String!
    indexable: Boolean!
  }
`;
