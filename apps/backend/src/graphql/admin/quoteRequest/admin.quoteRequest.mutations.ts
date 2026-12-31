export const mutations = `#graphql
  adminUpdateQuoteRequestStatus(id: ID!, status: AdminQuoteRequestStatus!): Boolean!
  "emails the customer; false = emails are off on this server, the reply is only saved"
  adminSendQuoteReply(id: ID!, message: String!): Boolean!
`;
