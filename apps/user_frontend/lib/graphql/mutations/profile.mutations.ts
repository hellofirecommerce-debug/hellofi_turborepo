import { gql } from "@apollo/client";

export const UPDATE_MY_PROFILE = gql`
  mutation UpdateMyProfile($input: UpdateMyProfileInput!) {
    updateMyProfile(input: $input) {
      id
      fName
      lName
      contact
      email
      contactVerified
      pinCode
    }
  }
`;

export const SEND_CURRENT_CONTACT_OTP = gql`
  mutation SendCurrentContactOTP {
    sendCurrentContactOTP {
      success
      message
    }
  }
`;

export const VERIFY_CURRENT_CONTACT_OTP = gql`
  mutation VerifyCurrentContactOTP($otp: String!) {
    verifyCurrentContactOTP(otp: $otp) {
      success
      message
    }
  }
`;

export const SEND_CONTACT_CHANGE_OTP = gql`
  mutation SendContactChangeOTP($contact: String!) {
    sendContactChangeOTP(contact: $contact) {
      success
      message
    }
  }
`;

export const CONFIRM_CONTACT_CHANGE = gql`
  mutation ConfirmContactChange($contact: String!, $otp: String!) {
    confirmContactChange(contact: $contact, otp: $otp) {
      success
      message
    }
  }
`;

export const RESCHEDULE_SELLING_ORDER = gql`
  mutation RescheduleSellingOrder(
    $orderNo: String!
    $date: String!
    $slot: String!
  ) {
    rescheduleSellingOrder(orderNo: $orderNo, date: $date, slot: $slot)
  }
`;

export const USER_LOGOUT = gql`
  mutation UserLogout {
    userLogout {
      success
      message
    }
  }
`;
