import { gql } from "@apollo/client";
import { CART_FIELDS } from "../queries/cart.queries";

export const ADD_TO_CART = gql`
  mutation AddToCart($input: AddToCartInput!) {
    addToCart(input: $input) {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;

export const UPDATE_CART_ITEM = gql`
  mutation UpdateCartItem($input: UpdateCartItemInput!) {
    updateCartItem(input: $input) {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;

export const SET_ALL_CART_ITEMS_SELECTED = gql`
  mutation SetAllCartItemsSelected($selected: Boolean!) {
    setAllCartItemsSelected(selected: $selected) {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;

export const REMOVE_CART_ITEM = gql`
  mutation RemoveCartItem($itemId: ID!) {
    removeCartItem(itemId: $itemId) {
      ...CartFields
    }
  }
  ${CART_FIELDS}
`;
