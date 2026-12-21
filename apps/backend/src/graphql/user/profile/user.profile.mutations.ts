export const mutations = `#graphql
  updateMyProfile(input: UpdateMyProfileInput!): User!
  # changing the mobile number: OTP goes to the NEW number
  sendContactChangeOTP(contact: String!): UserAuthResponse!
  confirmContactChange(contact: String!, otp: String!): UserAuthResponse!
`;
