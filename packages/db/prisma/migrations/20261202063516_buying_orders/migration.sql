-- CreateEnum
CREATE TYPE "BuyingOrderPaymentStatus" AS ENUM ('UNPAID', 'CONVENIENCE_PAID', 'ADVANCE_PAID', 'COD_ADVANCE_PAID', 'FULLY_PAID', 'FAILED', 'COD_PENDING', 'COD_COLLECTED', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BuyingOrderType" AS ENUM ('ADVANCE', 'CONVENIENCE', 'REMAINING', 'FULL', 'COD');

-- CreateEnum
CREATE TYPE "BuyingOrderItemStatus" AS ENUM ('CREATED', 'BOOKED', 'PROCESSING', 'CONVENIENCE_PAID', 'PAYMENT_COMPLETED', 'INSPECTION_COMPLETED', 'DOORSTEP', 'SHIPPED', 'OUT_FOR_DELIVERY', 'DELIVERED', 'CANCELLED', 'FAILED');

-- CreateEnum
CREATE TYPE "BuyingRefundStatus" AS ENUM ('NONE', 'PENDING', 'APPROVED', 'INITIATED', 'SUCCESSFUL', 'FAILED', 'REJECTED', 'PARTIAL', 'CANCELLED');

-- CreateEnum
CREATE TYPE "BuyingPaymentType" AS ENUM ('ADVANCE', 'CONVENIENCE', 'REMAINING', 'FULL', 'COD', 'COD_ADVANCE');

-- CreateEnum
CREATE TYPE "BuyingPaymentMethod" AS ENUM ('RAZORPAY', 'COD', 'COD_ADVANCE', 'SNAPMINT', 'OTHER');

-- CreateEnum
CREATE TYPE "BuyingPaymentStatus" AS ENUM ('PENDING', 'SUCCESS', 'FAILED', 'FRAUD');

-- CreateTable
CREATE TABLE "buying_orders" (
    "id" TEXT NOT NULL,
    "orderNo" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "paymentStatus" "BuyingOrderPaymentStatus" NOT NULL DEFAULT 'UNPAID',
    "orderType" "BuyingOrderType",
    "remainingAmountPaymentLink" BOOLEAN NOT NULL DEFAULT false,
    "addressId" TEXT,
    "shippingName" TEXT NOT NULL,
    "shippingContact" TEXT NOT NULL,
    "shippingAlternateContactNo" TEXT,
    "shippingEmail" TEXT NOT NULL,
    "shippingAddress" TEXT NOT NULL,
    "shippingPinCode" TEXT NOT NULL,
    "shippingLandMark" TEXT,
    "shippingCityDistrict" TEXT NOT NULL,
    "shippingState" TEXT NOT NULL,
    "shippingGst" TEXT,
    "shippingAddressType" "AddressType",
    "totalAmount" DECIMAL(65,30) NOT NULL,
    "totalMrp" DECIMAL(65,30) NOT NULL,
    "discountOnMrp" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "platformFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "couponDiscount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "discount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "deliveryCharges" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "couponCode" TEXT,
    "convenienceFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "convenienceFeePaid" BOOLEAN NOT NULL DEFAULT false,
    "advanceFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "advancePaid" BOOLEAN NOT NULL DEFAULT false,
    "remainingAmount" DECIMAL(65,30),
    "codAdvanceFee" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "codAdvancePaid" BOOLEAN NOT NULL DEFAULT false,
    "codRemainingAmount" DECIMAL(65,30) NOT NULL DEFAULT 0,
    "codCollectedAt" TIMESTAMP(3),
    "codCollectedBy" TEXT,
    "itemsToBeDelivered" INTEGER,
    "invoice" TEXT,
    "invoiceAvailable" BOOLEAN NOT NULL DEFAULT false,
    "deliveredAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buying_orders_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buying_order_items" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "productId" TEXT,
    "variantId" TEXT,
    "inventoryProductId" TEXT,
    "productName" TEXT NOT NULL,
    "productSlug" TEXT,
    "brand" TEXT,
    "brandSeoName" TEXT,
    "category" TEXT,
    "categorySeoName" TEXT,
    "color" TEXT,
    "colorCode" TEXT,
    "storage" TEXT,
    "ram" TEXT,
    "condition" "BuyingCondition",
    "sku" TEXT,
    "shortId" TEXT,
    "screenSize" TEXT,
    "processor" TEXT,
    "batteryCapacity" TEXT,
    "os" "BuyingOS",
    "warrantyType" "WarrantyType",
    "imageXs" TEXT,
    "imageSm" TEXT,
    "imageMd" TEXT,
    "imageLg" TEXT,
    "imageAlt" TEXT,
    "quantity" INTEGER NOT NULL,
    "price" DECIMAL(65,30) NOT NULL,
    "mrp" DECIMAL(65,30) NOT NULL,
    "status" "BuyingOrderItemStatus" NOT NULL DEFAULT 'CREATED',
    "orderTimelineName" TEXT,
    "trackingId" TEXT,
    "deliveredAt" TIMESTAMP(3),
    "cancelReason" TEXT,
    "refundStatus" "BuyingRefundStatus" NOT NULL DEFAULT 'NONE',
    "refundAmount" DECIMAL(65,30),
    "refundReason" TEXT,
    "refundMethod" TEXT,
    "refundProcessedBy" TEXT,
    "refundProcessedAt" TIMESTAMP(3),
    "refundSuccessfulAt" TIMESTAMP(3),
    "refundMessage" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buying_order_items_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buying_order_item_status_history" (
    "id" TEXT NOT NULL,
    "itemId" TEXT NOT NULL,
    "status" "BuyingOrderItemStatus" NOT NULL,
    "message" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "buying_order_item_status_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "buying_payments" (
    "id" TEXT NOT NULL,
    "orderId" TEXT NOT NULL,
    "receiptId" TEXT NOT NULL,
    "transactionId" TEXT,
    "amount" DECIMAL(65,30) NOT NULL,
    "razorpayOrderId" TEXT,
    "razorpayPaymentId" TEXT,
    "razorpaySignature" TEXT,
    "snapmintId" TEXT,
    "paymentType" "BuyingPaymentType" NOT NULL,
    "paymentMethod" "BuyingPaymentMethod" NOT NULL,
    "paymentStatus" "BuyingPaymentStatus" NOT NULL DEFAULT 'PENDING',
    "paymentChannel" TEXT,
    "isRetry" BOOLEAN NOT NULL DEFAULT false,
    "message" TEXT,
    "pendingReason" TEXT,
    "processed" BOOLEAN NOT NULL DEFAULT false,
    "webhookVerified" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "buying_payments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "buying_orders_orderNo_key" ON "buying_orders"("orderNo");

-- CreateIndex
CREATE INDEX "buying_orders_userId_idx" ON "buying_orders"("userId");

-- CreateIndex
CREATE INDEX "buying_orders_paymentStatus_idx" ON "buying_orders"("paymentStatus");

-- CreateIndex
CREATE INDEX "buying_orders_createdAt_idx" ON "buying_orders"("createdAt");

-- CreateIndex
CREATE INDEX "buying_order_items_orderId_idx" ON "buying_order_items"("orderId");

-- CreateIndex
CREATE INDEX "buying_order_items_variantId_idx" ON "buying_order_items"("variantId");

-- CreateIndex
CREATE INDEX "buying_order_items_status_idx" ON "buying_order_items"("status");

-- CreateIndex
CREATE INDEX "buying_order_item_status_history_itemId_idx" ON "buying_order_item_status_history"("itemId");

-- CreateIndex
CREATE UNIQUE INDEX "buying_payments_receiptId_key" ON "buying_payments"("receiptId");

-- CreateIndex
CREATE UNIQUE INDEX "buying_payments_transactionId_key" ON "buying_payments"("transactionId");

-- CreateIndex
CREATE UNIQUE INDEX "buying_payments_razorpayOrderId_key" ON "buying_payments"("razorpayOrderId");

-- CreateIndex
CREATE INDEX "buying_payments_orderId_idx" ON "buying_payments"("orderId");

-- CreateIndex
CREATE INDEX "buying_payments_paymentStatus_idx" ON "buying_payments"("paymentStatus");

-- AddForeignKey
ALTER TABLE "buying_orders" ADD CONSTRAINT "buying_orders_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buying_orders" ADD CONSTRAINT "buying_orders_addressId_fkey" FOREIGN KEY ("addressId") REFERENCES "addresses"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buying_order_items" ADD CONSTRAINT "buying_order_items_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "buying_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buying_order_items" ADD CONSTRAINT "buying_order_items_variantId_fkey" FOREIGN KEY ("variantId") REFERENCES "BuyingVariant"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buying_order_item_status_history" ADD CONSTRAINT "buying_order_item_status_history_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "buying_order_items"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "buying_payments" ADD CONSTRAINT "buying_payments_orderId_fkey" FOREIGN KEY ("orderId") REFERENCES "buying_orders"("id") ON DELETE CASCADE ON UPDATE CASCADE;
