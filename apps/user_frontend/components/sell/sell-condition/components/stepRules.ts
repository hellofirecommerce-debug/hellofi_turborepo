// components/sell/sell-condition/components/stepRules.ts
// Pure helpers for the device-condition flow.

export type Answers = Record<string, string[]>;

export type OptionFlowAction = "CONTINUE" | "GO_TO_STEP" | "GO_TO_QUOTE";

interface FlowOption {
  id: string;
  flowAction?: OptionFlowAction | null;
  nextStepIds?: string[] | null;
}

export const isStepComplete = (step: any, answers: Answers) =>
  !step ||
  step.conditions.every(
    (c: any) => !c.isRequired || (answers[c.id] || []).length > 0,
  );

/**
 * The first selected option in a step that changes the flow
 * (GO_TO_STEP / GO_TO_QUOTE), in question order. null = continue normally.
 */
export function getStepFlow(step: any, answers: Answers): FlowOption | null {
  for (const condition of step?.conditions ?? []) {
    for (const optionId of answers[condition.id] ?? []) {
      const option: FlowOption | undefined = condition.options?.find(
        (o: FlowOption) => o.id === optionId,
      );
      if (option?.flowAction && option.flowAction !== "CONTINUE") return option;
    }
  }
  return null;
}

/**
 * The steps this user will actually go through, in order, given their answers.
 *  - CONTINUE    → next step in the assessment's normal order
 *  - GO_TO_STEP  → the option's nextStepIds (in that order), then the quote
 *  - GO_TO_QUOTE → stop: price is calculated after this step
 * Steps that are already visited or not in this assessment are skipped.
 */
export function buildStepPath(steps: any[], answers: Answers): any[] {
  const indexById = new Map<string, number>(steps.map((s, i) => [s.id, i]));
  const visited = new Set<number>();
  const path: any[] = [];

  // null = follow the default order; an array = follow this routed queue, then stop
  let queue: number[] | null = null;
  let current: number | undefined = steps.length ? 0 : undefined;

  while (current !== undefined && !visited.has(current)) {
    visited.add(current);
    path.push(steps[current]);

    const flow = getStepFlow(steps[current], answers);
    if (flow?.flowAction === "GO_TO_QUOTE") break;
    if (flow?.flowAction === "GO_TO_STEP") {
      queue = (flow.nextStepIds ?? [])
        .map((id) => indexById.get(id))
        .filter((i): i is number => i !== undefined && !visited.has(i));
    }

    if (queue) {
      current = queue.shift();
    } else {
      let next = current + 1;
      while (next < steps.length && visited.has(next)) next++;
      current = next < steps.length ? next : undefined;
    }
  }

  return path;
}
