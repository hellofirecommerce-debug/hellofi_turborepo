import * as z from "zod";

export const optionActionEnum = z.enum([
  "INCREMENT",
  "DECREMENT",
  "REDIRECT",
  "NONE",
]);

export const scoreTypeEnum = z.enum(["PER", "RUPPEE", "MUL"]);

// Flow control: where to go when this option is selected
export const optionFlowActionEnum = z.enum([
  "CONTINUE", // normal order
  "GO_TO_STEP", // follow nextStepIds in order, then quote
  "GO_TO_QUOTE", // straight to quote page
]);

// local (not exported) so it can't clash with the condition validations
const brandVisibilityStrategySchema = z.enum(["ALL", "INCLUDE", "EXCLUDE"]);
const brandVisibilityItemSchema = z.object({
  brandId: z.string().optional(),
  brandName: z.string().optional(),
});

export const createOptionSchema = z
  .object({
    conditionId: z.string().min(1, "Condition is required"),
    label: z.string().min(1, "Label is required"),
    action: optionActionEnum.default("NONE"),
    score: z.number().int().default(0),
    scoreType: scoreTypeEnum.default("PER"),
    priority: z.number().int().default(0),
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),

    // flow control (replaces isRedirect + redirectTo)
    flowAction: optionFlowActionEnum.default("CONTINUE"),
    nextStepIds: z.array(z.string().min(1)).default([]),

    brandVisibilityStrategy: brandVisibilityStrategySchema.optional(),
    brandVisibility: z.array(brandVisibilityItemSchema).optional(),
  })
  .refine(
    (d) => d.flowAction !== "GO_TO_STEP" || (d.nextStepIds?.length ?? 0) > 0,
    { message: "Select at least one step to route to.", path: ["nextStepIds"] },
  )
  .transform((d) => ({
    ...d,
    // keep the path only when actually routing through steps
    nextStepIds: d.flowAction === "GO_TO_STEP" ? d.nextStepIds : [],
  }));

export const updateOptionSchema = z
  .object({
    id: z.string().min(1),
    conditionId: z.string().min(1).optional(),
    label: z.string().min(1).optional(),
    action: optionActionEnum.optional(),
    score: z.number().int().optional(),
    scoreType: scoreTypeEnum.optional(),
    priority: z.number().int().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
    image: z.string().optional(),

    flowAction: optionFlowActionEnum.optional(),
    nextStepIds: z.array(z.string().min(1)).optional(),

    brandVisibilityStrategy: brandVisibilityStrategySchema.optional(),
    brandVisibility: z.array(brandVisibilityItemSchema).optional(),
  })
  .refine(
    (d) => d.flowAction !== "GO_TO_STEP" || (d.nextStepIds?.length ?? 0) > 0,
    { message: "Select at least one step to route to.", path: ["nextStepIds"] },
  );

export const optionFilterSchema = z.object({
  categoryId: z.string().optional(),
  assessmentId: z.string().optional(),
  stepId: z.string().optional(),
  conditionId: z.string().optional(),
  search: z.string().optional(),
  page: z.number().int().min(1).default(1),
  pageSize: z.number().int().min(1).max(500).default(20),
  sortBy: z.string().optional(),
  sortOrder: z.enum(["asc", "desc"]).optional(),
});

export type OptionFlowAction = z.infer<typeof optionFlowActionEnum>;
export type CreateOptionInput = z.infer<typeof createOptionSchema>;
export type UpdateOptionInput = z.infer<typeof updateOptionSchema>;
export type OptionFilterInput = z.infer<typeof optionFilterSchema>;
