import { gql } from "@apollo/client";

export const GET_OPTIONS = gql`
  query GetOptions($filter: OptionFilterInput) {
    getOptions(filter: $filter) {
      items {
        id
        label
        action
        score
        scoreType
        priority
        flowAction
        nextStepIds
        brandVisibilityStrategy
        condition {
          id
          title
          step {
            id
            stepName
            assessment {
              id
              name
              category {
                id
                name
              }
            }
          }
        }
        popupConditions {
          id
          title
        }
      }
      total
      page
      pageSize
      totalPages
    }
  }
`;

// one option + its brand / series / product score overrides (Option Scores page)
export const GET_OPTION_SCORES = gql`
  query GetOptionScores($id: ID!) {
    getOptionById(id: $id) {
      id
      label
      action
      score
      scoreType
      condition {
        id
        title
        step {
          id
          stepName
          assessment {
            id
            name
            category {
              id
              name
            }
          }
        }
      }
      brandScores {
        id
        brandId
        brandName
        score
        scoreType
        action
      }
      seriesScores {
        id
        seriesId
        seriesName
        score
        scoreType
        action
      }
      productScores {
        id
        productId
        productName
        score
        scoreType
        action
      }
    }
  }
`;

export const GET_OPTION_BY_ID = gql`
  query GetOptionById($id: ID!) {
    getOptionById(id: $id) {
      id
      conditionId
      label
      action
      score
      image
      scoreType
      flowAction
      nextStepIds
      priority
      title
      description
      brandVisibilityStrategy
      brandVisibility {
        id
        brandId
        brandName
        strategy
      }
      condition {
        id
        title
        step {
          id
          stepName
          assessment {
            id
            name
          }
        }
      }
      popupConditions {
        id
        title
      }
    }
  }
`;
