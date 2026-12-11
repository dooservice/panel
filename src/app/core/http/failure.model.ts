export interface FieldProblem {
  field: string;
  code: string;
}

export interface Failure {
  code?: string | null;
  params?: Record<string, string | number> | null;
  detail?: string | null;
  fields?: FieldProblem[];
}

export interface FailureText {
  message: string;
  detail: string | null;
}

export interface JobFailureFields {
  error: string | null;
  error_code?: string;
  error_params?: Record<string, string | number>;
}
