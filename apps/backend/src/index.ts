import { config } from "dotenv";
import path from "path";
config({ path: path.resolve(__dirname, "../.env") });
import express, { Request, Response } from "express";
import { expressMiddleware } from "@as-integrations/express5";
import { graphqlUploadExpress } from "graphql-upload-ts";
import compression from "compression";
// import { graphqlUploadExpress } from "graphql-upload";
import cors from "cors";
import cookieParser from "cookie-parser";
import createApolloGraphqlServer from "./graphql";
import { adminAuthMiddleware } from "./middlewares/adminAuthMiddleware";
import { userAuthMiddleware } from "./middlewares/userAuthMiddleware";
import razorpayWebhook from "./routes/razorpay.webhook";
import { snapmintRedirects, snapmintWebhook } from "./routes/snapmint.routes";
import UserBuyingOrderService from "./services/user/user.buyingOrder.service";

async function init() {
  const app = express();
  const PORT = Number(process.env.PORT) || 8000;

  // Razorpay webhook needs the RAW body for its signature → before express.json()
  app.use("/razorpay-webhook", express.raw({ type: "application/json" }), razorpayWebhook);

  app.use(graphqlUploadExpress({ maxFileSize: 100_000_000, maxFiles: 10 }));
  app.use(express.json());
  // Snapmint posts JSON or form data
  app.use("/snapmint-webhook", express.urlencoded({ extended: true }), snapmintWebhook);
  app.use("/api/snapmint", express.urlencoded({ extended: true }), snapmintRedirects);
  app.use(cookieParser()); // ← needed for req.cookies to work
  app.use(compression());
  app.use(
    cors({
      origin: [
        process.env.CLIENT_URL!,
        process.env.CLIENT_URL2!,
        "https://studio.apollographql.com", // ← for playground
        "http://localhost:3001",
        "http://localhost:3000",
        "https://admin.hellofi.in",
        "https://test.hellofi.in",
        "http://64.227.185.254", // ← frontend served directly on this server's IP
        "http://64.227.185.254:3000",
      ],
      credentials: true,
      allowedHeaders: [
        "Content-Type",
        "Authorization",
        "Apollo-Require-Preflight",
        "x-apollo-operation-name",
        "apollo-require-preflight",
      ],
    }),
  ); // ← credentials true for cookies

  app.get("/", (req, res) => {
    res.json({ message: "Server is up and running" });
  });

  app.use(
    "/graphql",
    adminAuthMiddleware, // sets req.admin if admin token exists
    userAuthMiddleware, // sets req.user if user token exists
    expressMiddleware(await createApolloGraphqlServer(), {
      context: async ({ req, res }: { req: Request; res: Response }) => ({
        req,
        res,
      }),
    }),
  );

  app.listen(PORT, () => console.log("Server is running at PORT:", PORT));

  // free stock held by buying orders that were never paid
  setInterval(() => {
    UserBuyingOrderService.releaseExpiredReservations().catch((err) =>
      console.error("releaseExpiredReservations failed:", err),
    );
  }, 5 * 60_000).unref();
}

init();
