// page types, words and built-in texts: packages/validations/src/seo
export const typeDefs = `#graphql
  type SeoTemplate {
    pageType: String!
    metaTitle: String!
    metaDescription: String!
    h1: String!
    indexable: Boolean!
    # false = still the built-in text
    isChanged: Boolean!
  }

  type SeoWordValue {
    word: String!
    value: String!
  }

  # empty field = the default format is used
  type SeoPageTexts {
    metaTitle: String
    metaDescription: String
    h1: String
    indexable: Boolean
  }

  type SeoPageRow {
    path: String!
    pageType: String!
    label: String!
    # true = hidden from Google unless staff allow it
    unlisted: Boolean!
    words: [SeoWordValue!]!
    # null = no own text
    own: SeoPageTexts
  }

  type SeoPagesResponse {
    items: [SeoPageRow!]!
    total: Int!
  }

  input SeoPagesInput {
    pageType: String!
    search: String
    customOnly: Boolean
    offset: Int
    limit: Int
  }

  input SeoTemplateInput {
    pageType: String!
    metaTitle: String!
    metaDescription: String!
    h1: String!
    indexable: Boolean!
  }

  input SeoPageInput {
    metaTitle: String
    metaDescription: String
    h1: String
    indexable: Boolean
  }
`;
