export interface Option {
  id: string;
  conditionId: string;
  label: string;
  action: string;
  score: number;
  scoreType: string;
  priority: number;
  flowAction: "CONTINUE" | "GO_TO_STEP" | "GO_TO_QUOTE";
  nextStepIds: string[];
  condition?: {
    id: string;
    title: string;
    step?: {
      id: string;
      stepName: string;
      assessment?: { id: string; name: string };
    };
  };
  popupConditions?: {
    id: string;
    title: string;
  }[];
}
