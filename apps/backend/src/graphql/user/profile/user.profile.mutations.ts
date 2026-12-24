export const mutations = `#graphql
  updateMyProfile(input: UpdateMyProfileInput!): User!
  # changing the mobile number, step 1: OTP to the CURRENT number
  sendCurrentContactOTP: UserAuthResponse!
  verifyCurrentContactOTP(otp: String!): UserAuthResponse!
  # step 2: OTP to the NEW number (refused until step 1 is done)
  sendContactChangeOTP(contact: String!): UserAuthResponse!
  confirmContactChange(contact: String!, otp: String!): UserAuthResponse!
`;
