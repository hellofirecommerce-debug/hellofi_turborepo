"use client";

import { useMemo, useRef, useState } from "react";
import { useQuery, useMutation } from "@apollo/client/react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { toast } from "sonner";
import { SelectedDeviceBar } from "./SelectedDeviceBar";
import { ConditionTabs } from "./ConditionTabs";
import { StepRenderer } from "./StepRenderer";
import { buildStepPath, isStepComplete, type Answers } from "./stepRules";
import { EvaluationSummary } from "./EvaluationSummary";
import { DynamicConditionModal } from "./DynamicConditionModal";

import { GET_USER_ASSESSMENT_FLOW } from "../../../../lib/graphql/queries/userAssessment.queries";
import { GET_ME } from "../../../../lib/graphql/queries/userAuth.queries";
import { CREATE_SELLING_ORDER } from "../../../../lib/graphql/mutations/userAuth.mutations";
import { AuthModal } from "../../../auth/AuthModal";

interface CreateSellingOrderResponse {
  createSellingOrder: {
    orderId: string;
    orderNo: string;
    orderLink: string;
    status: string;
    quote: {
      finalQuote: number;
    };
  };
}

interface CreateSellingOrderVars {
  input: {
    productId: string;
    variantId: string;
    answers: any[];
  };
}

interface Props {
  productId: string;
  variantId: string;
  categorySlug: string;
  brandSlug: string;
  productSlug: string;
  deviceName: string;
  image: string;
  changeHref: string;
}

/** an option that changes the flow (jump to a step / straight to price) */
const routesFlow = (option: any) =>
  option?.flowAction === "GO_TO_STEP" || option?.flowAction === "GO_TO_QUOTE";

export function ConditionClient({
  productId,
  variantId,
  categorySlug,
  brandSlug,
  productSlug,
  deviceName,
  image,
  changeHref,
}: Props) {
  const router = useRouter();
  const [currentStepId, setCurrentStepId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Answers>({});

  const { data: userData, loading: authLoading } = useQuery<any>(GET_ME);
  const isLoggedIn = !!userData?.getUserMe;
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  // answers to submit once the user finishes logging in
  const pendingAnswers = useRef<Answers | null>(null);

  const [createOrder, { loading: creatingOrder }] = useMutation<
    CreateSellingOrderResponse,
    CreateSellingOrderVars
  >(CREATE_SELLING_ORDER);

  const [activePopup, setActivePopup] = useState<{
    conditions: any[];
    parentId: string;
    option: any;
  } | null>(null);

  const { data, loading } = useQuery<any>(GET_USER_ASSESSMENT_FLOW, {
    variables: { categorySlug, brandSlug, productSlug },
  });

  const steps: any[] = useMemo(
    () => data?.getUserAssessmentFlow?.steps ?? [],
    [data],
  );

  // only the steps this user goes through, given the options they picked
  const path = useMemo(() => buildStepPath(steps, answers), [steps, answers]);
  const position = Math.max(
    0,
    path.findIndex((s) => s.id === currentStepId),
  );
  const currentStep = path[position];
  const stepDone = !!currentStep && isStepComplete(currentStep, answers);
  const isLast = position === path.length - 1;

  const executeOrder = async (finalAnswers: Answers) => {
    try {
      // send answers only for steps on the user's path (skipped steps are ignored)
      const formattedAnswers = buildStepPath(steps, finalAnswers).flatMap(
        (step: any) =>
          step.conditions.flatMap((condition: any) =>
            (finalAnswers[condition.id] || []).map((optionId) => ({
              stepId: step.id,
              conditionId: condition.id,
              optionId,
            })),
          ),
      );

      const res = await createOrder({
        variables: {
          input: { productId, variantId, answers: formattedAnswers },
        },
      });

      if (res.data?.createSellingOrder?.orderLink) {
        router.push(res.data.createSellingOrder.orderLink);
      }
    } catch (error: any) {
      toast.error(
        error.message || "Failed to calculate price. Please try again.",
      );
    }
  };

  const submit = (finalAnswers: Answers) => {
    if (!isLoggedIn) {
      pendingAnswers.current = finalAnswers;
      setIsAuthModalOpen(true);
      return;
    }
    executeOrder(finalAnswers);
  };

  /** go to the next step on the path, or get the price if this was the last one */
  const advance = (nextAnswers: Answers) => {
    const nextPath = buildStepPath(steps, nextAnswers);
    const here = nextPath.findIndex((s) => s.id === currentStep?.id);
    const nextStep = nextPath[here + 1];

    if (nextStep) {
      setCurrentStepId(nextStep.id);
      window.scrollTo({ top: 0, behavior: "smooth" });
    } else {
      submit(nextAnswers);
    }
  };

  const handleOptionSelect = (
    conditionId: string,
    option: any,
    isMulti: boolean,
  ) => {
    const current = answers[conditionId] || [];

    if (isMulti) {
      const updated = current.includes(option.id)
        ? current.filter((id) => id !== option.id)
        : [...current, option.id];
      setAnswers({ ...answers, [conditionId]: updated });
      return;
    }

    const nextAnswers = { ...answers, [conditionId]: [option.id] };
    setAnswers(nextAnswers);

    if (option.popupConditions?.length > 0) {
      // follow-up questions first; routing happens when the popup is completed
      setActivePopup({ conditions: option.popupConditions, parentId: conditionId, option });
      return;
    }

    // routing options move on immediately once the step is answered
    if (routesFlow(option) && isStepComplete(currentStep, nextAnswers)) {
      advance(nextAnswers);
    }
  };

  const handlePopupSelect = (popupConditionId: string, optionId: string) => {
    setAnswers((prev) => ({ ...prev, [popupConditionId]: [optionId] }));
  };

  const closePopup = () => {
    if (!activePopup) return;
    const isComplete = activePopup.conditions.every(
      (popup: any) => (answers[popup.id] || []).length > 0,
    );

    if (!isComplete) {
      setAnswers((prev) => {
        const next = { ...prev };
        delete next[activePopup.parentId];
        return next;
      });
    } else if (routesFlow(activePopup.option) && isStepComplete(currentStep, answers)) {
      advance(answers);
    }
    setActivePopup(null);
  };

  const goNext = () => {
    if (!stepDone) {
      toast.error("Please answer all required questions before continuing.");
      return;
    }
    advance(answers);
  };

  if (loading || authLoading)
    return <div className="py-20 text-center">Loading questions...</div>;
  if (!currentStep)
    return <div className="py-20 text-center">No assessment found.</div>;

  return (
    <div className="mt-4 flex flex-col gap-5 pb-24 lg:pb-0">
      <SelectedDeviceBar
        name={deviceName}
        image={image}
        changeHref={changeHref}
      />

      <ConditionTabs
        steps={path}
        activeIndex={position}
        onChange={(i: number) => setCurrentStepId(path[i]?.id ?? null)}
        answers={answers}
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_340px] lg:items-start">
        <div className="flex flex-col gap-6">
          <StepRenderer
            step={currentStep}
            stepIndex={position}
            stepCount={path.length}
            answers={answers}
            onSelect={handleOptionSelect}
          />

          {/* fixed bottom bar on mobile, normal button on desktop */}
          <div className="fixed inset-x-0 bottom-0 z-40 border-t border-gray-200 bg-white p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-4px_12px_rgba(0,0,0,0.06)] lg:static lg:z-auto lg:border-0 lg:bg-transparent lg:p-0 lg:shadow-none">
            <button
              type="button"
              onClick={goNext}
              disabled={!stepDone || creatingOrder}
              className={`flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-sell-blue text-sm font-bold text-white shadow-lg shadow-blue-500/30 transition hover:bg-[#0057D9] disabled:cursor-not-allowed disabled:opacity-50 ${
                isLast ? "lg:w-56" : ""
              }`}
            >
              {creatingOrder
                ? "Calculating..."
                : isLast
                  ? "Get My Final Price"
                  : "Continue"}{" "}
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        <EvaluationSummary answers={answers} steps={path} />
      </div>

      {activePopup && (
        <DynamicConditionModal
          parentTitle={
            currentStep.conditions.find(
              (c: any) => c.id === activePopup.parentId,
            )?.title || "Details"
          }
          popupConditions={activePopup.conditions}
          answers={answers}
          onSelect={handlePopupSelect}
          onClose={closePopup}
        />
      )}

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => {
          setIsAuthModalOpen(false);
          pendingAnswers.current = null;
        }}
        onSuccess={() => {
          if (pendingAnswers.current) {
            executeOrder(pendingAnswers.current);
            pendingAnswers.current = null;
          }
        }}
      />
    </div>
  );
}
