import { gql } from "@apollo/client";

export const GET_STORIES_VERSION = gql`
  query GetStoriesVersion {
    getStoriesVersion
  }
`;

export const GET_STORY_CATEGORIES = gql`
  query GetStoryCategories {
    getStoryCategories {
      id
      name
      slug
    }
  }
`;

export const GET_STORIES = gql`
  query GetStories($input: StoriesInput) {
    getStories(input: $input) {
      total
      stories {
        id
        title
        slug
        image
        readMinutes
        publishedAt
        authorName
        categories {
          id
          name
          slug
        }
      }
    }
  }
`;

export const GET_STORY_BY_SLUG = gql`
  query GetStoryBySlug($slug: String!) {
    getStoryBySlug(slug: $slug) {
      id
      title
      slug
      image
      readMinutes
      publishedAt
      authorName
      categories {
        id
        name
        slug
      }
      authorDesignation
      content
      summaryPoints
      metaTitle
      metaDescription
      keywords
    }
  }
`;
