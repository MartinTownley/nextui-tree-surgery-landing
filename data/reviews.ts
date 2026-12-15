import reviewsData from "./reviews.json";

export interface Review {
  name: string;
  year: number;
  rating: number;
  text: string;
}

export const reviewStats = {
  rating: reviewsData.rating,
  totalCount: reviewsData.totalCount,
};

// TODO: exact months/days not available — using year only from Google Maps listing
export const reviews: Review[] = reviewsData.reviews;

const MAX_HERO_LENGTH = 250;

const shortReviews = [...reviews]
  .filter((r) => r.text.length <= MAX_HERO_LENGTH)
  .sort((a, b) => b.year - a.year);

export const heroReviews: Review[] =
  shortReviews.length >= 3 ? shortReviews : reviews;
