export const queries = `#graphql
  getInvoices(filter: InvoiceFilterInput): InvoicesResponse!
  getInvoiceById(id: ID!): Invoice!
  getInvoiceByNumber(invoiceNumber: String!): Invoice!
  getNextInvoiceNumber: String!
  # clients of older invoices whose number starts with these digits
  searchInvoiceClients(contact: String!): [InvoiceClient!]!
`;
