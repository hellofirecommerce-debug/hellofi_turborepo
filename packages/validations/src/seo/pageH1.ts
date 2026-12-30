/**
 * Built-in H1 of single pages that have their own text on the website
 * (lib/content/listing-guides in user_frontend). Used instead of the default
 * format; an H1 saved in the admin panel for the page still comes first.
 */
export const PAGE_H1: Record<string, string> = {
  "/buy-used-mobile-phones/products?price_max=15000":
    "Best Selling Preowned and Secondhand Phones Under ₹15,000",
  "/buy-used-mobile-phones/products?price_max=30000":
    "Most Selling Preowned and Secondhand Phones Under ₹30,000",
  "/buy-used-mobile-phones/products?price_max=50000":
    "Top Selling Premium Pre-Owned Smartphones Under ₹50,000",
  "/buy-used-mobile-phones/products?price_min=50000":
    "Shop Premium Flagship Pre-Owned Smartphones Above ₹50,000",
};
