import type { HttpSetup } from '@kbn/core/public';

/** API of the plugin server routes, forwarded to ElastAlert2 Server */
const rulesPath = '/api/elastalert/rules';
const rulePath = (ruleId: string) => `${rulesPath}/${encodeURIComponent(ruleId)}`;
const testPath = '/api/elastalert/test';

export type TestType = 'all' | 'schemaOnly' | 'countOnly';

export interface TestOptions {
  testType: TestType;
  days: number;
  /** ISO 8601, takes precedence over `days` (ElastAlert2 Server 6+) */
  start?: string;
  /** ISO 8601, default now (ElastAlert2 Server 6+) */
  end?: string;
}

export const listRules = async (http: HttpSetup): Promise<string[]> => {
  const { rules } = await http.get<{ rules: string[] }>(rulesPath);
  return rules;
};

/** The rule yaml */
export const getRule = (http: HttpSetup, ruleId: string) => http.get<string>(rulePath(ruleId));

/** Creates or replaces the rule */
export const saveRule = async (http: HttpSetup, ruleId: string, yaml: string) => {
  await http.post(rulePath(ruleId), { body: JSON.stringify({ yaml }) });
};

/** Deletes the rules, resolves when all were deleted, rejects with the first error */
export const deleteRules = async (http: HttpSetup, ruleIds: string[]) => {
  await Promise.all(ruleIds.map((ruleId) => http.delete(rulePath(ruleId))));
};

/** Output of `elastalert.test_rule`, a failed test rejects with the output in the error details */
export const testRule = (http: HttpSetup, rule: string, options: TestOptions) =>
  http.post<string>(testPath, { body: JSON.stringify({ rule, options }) });
