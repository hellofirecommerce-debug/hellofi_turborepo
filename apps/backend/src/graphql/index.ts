import { ApolloServer } from "@apollo/server";
import { sharedTypeDefs } from "./common/common.types";
import { AdminInventory } from "./admin/inventory";
import { AdminInvoiceSettings } from "./admin/invoiceSettings";
import { AdminBrand } from "./admin/brand";
import { AdminAuth } from "./admin/auth";
import { AdminCategory } from "./admin/category";
import { AdminBanner } from "./admin/banner";
import { AdminSeries } from "./admin/series";
import { AdminSellingProduct } from "./admin/sellingProduct";
import { AdminBuyingProduct } from "./admin/buyingProduct";
import { AdminVideoReviews } from "./admin/video-review";
import { AdminBlog } from "./admin/blog";
import { AdminSeo } from "./admin/seo";
import { AdminStaff } from "./admin/staff";
import { AdminLastEdit } from "./admin/lastEdit";
import { protect, superAdminOnly } from "./admin/access";
import { hiddenInventoryPrices } from "@repo/validations";

import { CommonCategory } from "./common/category";
import { CommonBrand } from "./common/brand";
import { CommonBuyingProduct } from "./common/buyingProduct";
import { CommonServiceablePincode } from "./common/serviceablePincode";

import { GraphQLUpload } from "graphql-upload-ts";
import { AdminInvoice } from "./admin/invoice";
import { ApolloServerPluginLandingPageDisabled } from "@apollo/server/plugin/disabled";
import { ApolloServerPluginLandingPageLocalDefault } from "@apollo/server/plugin/landingPage/default";

import { UserBuyingProduct } from "./user/buyingProduct";
import { UserBrand } from "./user/brand";
import { UserSellingProduct } from "./user/sellingProduct";
import { UserSeries } from "./user/series";
import { UserAssessment } from "./user/assessment";
import { UserAuth } from "./user/auth";
import { UserSellingOrder } from "./user/sellingOrder";
import { UserCheckout } from "./user/checkout";
import { UserCart } from "./user/cart";
import { UserBuyingOrder } from "./user/buyingOrder";
import { UserProfile } from "./user/profile";
import { UserStory } from "./user/story";
import { UserQuoteRequest } from "./user/quoteRequest";
import { UserSeo } from "./user/seo";

import { AdminAssessment } from "./admin/assessment";
import { AdminCondition } from "./admin/condition";
import { AdminOption } from "./admin/option";
import { AdminPricingRule } from "./admin/pricingRule";
import { AdminSellingOrder } from "./admin/sellingOrder";
import { AdminBuyingOrder } from "./admin/buyingOrder";
import { AdminQuoteRequest } from "./admin/quoteRequest";

async function createApolloGraphqlServer() {
  const allTypeDefs = `

   ${sharedTypeDefs}

   type Query {

    # Common
    ${CommonCategory.queries}
    ${CommonBrand.queries}
    ${CommonServiceablePincode.queries}

    # Admin
    ${AdminBanner.queries}
    ${AdminAuth.queries}
    ${AdminCategory.queries}
    ${AdminInventory.queries}
    ${AdminInvoiceSettings.queries}
    ${AdminInvoice.queries}
    ${AdminSeries.queries}
    ${AdminSellingProduct.queries}
    ${AdminBuyingProduct.queries}
    ${AdminVideoReviews.queries}
    ${AdminBlog.queries}
    ${AdminSeo.queries}
    ${AdminStaff.queries}
    ${AdminLastEdit.queries}
    ${AdminAssessment.queries}
    ${AdminCondition.queries}
    ${AdminOption.queries}
    ${AdminPricingRule.queries}
    ${AdminSellingOrder.queries}
    ${AdminBuyingOrder.queries}
    ${AdminQuoteRequest.queries}


    #user
    ${UserBuyingProduct.queries}
    ${UserBrand.queries}
    ${UserSeries.queries}
    ${UserSellingProduct.queries}
    ${UserAssessment.queries}
    ${UserSellingOrder.queries}
    ${UserAuth.queries}
    ${UserCheckout.queries}
    ${UserCart.queries}
    ${UserBuyingOrder.queries}
    ${UserProfile.queries}
    ${UserStory.queries}
    ${UserSeo.queries}
   } 

   type Mutation {
    # Admin
    ${AdminBanner.mutations}
    ${AdminAuth.mutations}
    ${AdminCategory.mutations}
    ${AdminBrand.mutations}
    ${AdminInventory.mutations}
    ${AdminInvoiceSettings.mutations}
    ${AdminInvoice.mutations}
    ${AdminSeries.mutations}
    ${AdminSellingProduct.mutations}
    ${AdminBuyingProduct.mutations}
    ${AdminVideoReviews.mutations}
    ${AdminBlog.mutations}
    ${AdminSeo.mutations}
    ${AdminStaff.mutations}
    ${AdminAssessment.mutations}
    ${AdminCondition.mutations}
    ${AdminOption.mutations}
    ${AdminPricingRule.mutations}
    ${AdminSellingOrder.mutations}
    ${AdminBuyingOrder.mutations}
    ${AdminQuoteRequest.mutations}


    ${UserSellingOrder.mutations}
    ${UserAuth.mutations}
    ${UserCheckout.mutations}
    ${UserCart.mutations}
    ${UserBuyingOrder.mutations}
    ${UserProfile.mutations}
    ${UserStory.mutations}
    ${UserQuoteRequest.mutations}

   }

    # Type Definitions
    ${AdminBanner.typeDefs}
    ${AdminAuth.typeDefs}
    ${AdminCategory.typeDefs}
    ${AdminBrand.typeDefs}
    ${AdminInventory.typeDefs}
    ${AdminInvoiceSettings.typeDefs}
    ${AdminInvoice.typeDefs}
    ${AdminSeries.typeDefs}
    ${AdminSellingProduct.typeDefs}
    ${AdminBuyingProduct.typeDefs}
    ${AdminVideoReviews.typeDefs}
    ${AdminBlog.typeDefs}
    ${AdminSeo.typeDefs}
    ${AdminStaff.typeDefs}
    ${AdminLastEdit.typeDefs}
    ${AdminAssessment.typeDefs}
    ${AdminCondition.typeDefs}
    ${AdminOption.typeDefs}
    ${AdminPricingRule.typeDefs}
    ${AdminSellingOrder.typeDefs}
    ${AdminBuyingOrder.typeDefs}
    ${AdminQuoteRequest.typeDefs}

    # user
    ${UserBuyingProduct.typeDefs}
    ${UserSellingProduct.typeDefs}
    ${UserAssessment.typeDefs}
    ${UserAuth.typeDefs}
    ${UserSellingOrder.typeDefs}
    ${UserCheckout.typeDefs}
    ${UserCart.typeDefs}
    ${UserBuyingOrder.typeDefs}
    ${UserProfile.typeDefs}
    ${UserStory.typeDefs}
    ${UserQuoteRequest.typeDefs}
    ${UserSeo.typeDefs}

    # Common Category Typedefs
    ${CommonCategory.typedefs}
    ${CommonBrand.typedefs}
    ${CommonBuyingProduct.typeDefs}
 
  `;

  // ── Admin access: every admin query/mutation checks the staff user's
  //    permission for its section (queries → VIEW, mutations → MANAGE) ──
  const lookup = { openReads: true }; // dropdown data any staff user may read
  const A = {
    Banner: protect(AdminBanner.resolvers, "BANNERS", {
      publicFields: ["activeBanner"], // used by the customer website
    }),
    VideoReviews: protect(AdminVideoReviews.resolvers, "BANNERS", {
      publicFields: ["getVideoReviews"], // used by the customer website
    }),
    Inventory: protect(AdminInventory.resolvers, "INVENTORY"),
    Invoice: protect(AdminInvoice.resolvers, "INVENTORY", {
      // an invoice is the selling price
      refuse: (admin) =>
        hiddenInventoryPrices(admin).selling
          ? "Selling prices are hidden for your account"
          : null,
    }),
    InvoiceSettings: protect(AdminInvoiceSettings.resolvers, "INVENTORY"),
    Brand: protect(AdminBrand.resolvers, "CATALOGUE", lookup),
    Category: protect(AdminCategory.resolvers, "CATALOGUE", lookup),
    Series: protect(AdminSeries.resolvers, "CATALOGUE", lookup),
    SellingProduct: protect(AdminSellingProduct.resolvers, "SELLING_PRODUCTS", {
      readAlso: ["QUESTIONNAIRES"], // option scores pick products
    }),
    SellingOrder: protect(AdminSellingOrder.resolvers, "SELLING_ORDERS"),
    BuyingOrder: protect(AdminBuyingOrder.resolvers, "BUYING_ORDERS"),
    QuoteRequest: protect(AdminQuoteRequest.resolvers, "QUOTE_REQUESTS"),
    BuyingProduct: protect(AdminBuyingProduct.resolvers, "BUYING_PRODUCTS"),
    Blog: protect(AdminBlog.resolvers, "BLOGS"),
    Seo: protect(AdminSeo.resolvers, "SEO"),
    Assessment: protect(AdminAssessment.resolvers, "QUESTIONNAIRES"),
    Condition: protect(AdminCondition.resolvers, "QUESTIONNAIRES"),
    Option: protect(AdminOption.resolvers, "QUESTIONNAIRES"),
    PricingRule: protect(AdminPricingRule.resolvers, "QUESTIONNAIRES"),
    Staff: superAdminOnly(AdminStaff.resolvers),
  };

  const allResolvers = {
    Upload: GraphQLUpload,
    BlogCategory: AdminBlog.resolvers.BlogCategory,
    StaffUser: AdminStaff.resolvers.StaffUser,
    InventoryProduct: AdminInventory.resolvers.InventoryProduct,
    InventoryProductForInvoice:
      AdminInventory.resolvers.InventoryProductForInvoice,
    Query: {
      ...A.Banner.Query,
      ...AdminAuth.resolvers.Query,
      ...A.Inventory.Query,
      ...A.InvoiceSettings.Query,
      ...A.Invoice.Query,
      ...A.Series.Query,
      ...A.SellingProduct.Query,
      ...A.BuyingProduct.Query,
      ...A.VideoReviews.Query,
      ...A.Blog.Query,
      ...A.Seo.Query,
      ...A.Staff.Query,
      ...AdminLastEdit.resolvers.Query,
      ...A.Assessment.Query,
      ...A.Condition.Query,
      ...A.Option.Query,
      ...A.PricingRule.Query,
      ...A.SellingOrder.Query,
      ...A.BuyingOrder.Query,
      ...A.QuoteRequest.Query,

      ...CommonCategory.resolvers.Query,
      ...CommonBrand.resolvers.Query,
      ...CommonServiceablePincode.resolvers.Query,

      ...UserBuyingProduct.resolvers.Query,
      ...UserBrand.resolvers.Query,
      ...UserSeries.resolvers.Query,
      ...UserSellingProduct.resolvers.Query,
      ...UserAssessment.resolvers.Query,
      ...UserSellingOrder.resolvers.Query,
      ...UserAuth.resolvers.Query,
      ...UserCheckout.resolvers.Query,
      ...UserCart.resolvers.Query,
      ...UserBuyingOrder.resolvers.Query,
      ...UserProfile.resolvers.Query,
      ...UserStory.resolvers.Query,
      ...UserSeo.resolvers.Query,
    },

    Mutation: {
      ...A.Banner.Mutation,
      ...A.Inventory.Mutation,
      ...A.Brand.Mutation,
      ...AdminAuth.resolvers.Mutation,
      ...A.Category.Mutation,
      ...A.InvoiceSettings.Mutation,
      ...A.Invoice.Mutation,
      ...A.Series.Mutation,
      ...A.SellingProduct.Mutation,
      ...A.BuyingProduct.Mutation,
      ...A.VideoReviews.Mutation,
      ...A.Blog.Mutation,
      ...A.Seo.Mutation,
      ...A.Staff.Mutation,
      ...A.Assessment.Mutation,
      ...A.Condition.Mutation,
      ...A.Option.Mutation,
      ...A.PricingRule.Mutation,
      ...A.SellingOrder.Mutation,
      ...A.BuyingOrder.Mutation,
      ...A.QuoteRequest.Mutation,

      ...UserAuth.resolvers.Mutation,
      ...UserSellingOrder.resolvers.Mutation,
      ...UserCheckout.resolvers.Mutation,
      ...UserCart.resolvers.Mutation,
      ...UserBuyingOrder.resolvers.Mutation,
      ...UserProfile.resolvers.Mutation,
      ...UserStory.resolvers.Mutation,
      ...UserQuoteRequest.resolvers.Mutation,
    },
  };

  // production + staging → no introspection, no sandbox page
  const isLocked = ["production", "staging"].includes(
    process.env.NODE_ENV ?? "",
  );

  const graphqlServer = new ApolloServer({
    typeDefs: allTypeDefs,
    resolvers: allResolvers,
    // ── Disable introspection in production and staging ──
    introspection: !isLocked,
    plugins: [
      isLocked
        ? ApolloServerPluginLandingPageDisabled()
        : ApolloServerPluginLandingPageLocalDefault({ embed: true }),
    ],
  });
  await graphqlServer.start();

  return graphqlServer;
}

export default createApolloGraphqlServer;
