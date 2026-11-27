import type { HttpSetup } from '@kbn/core/public';

export const rulesPath = '/api/elastalert/rules';

export const rulePath = (ruleID: string) => `${rulesPath}/${encodeURIComponent(ruleID)}`;

export const testPath = '/api/elastalert/test';

/** Deletes the rules, resolves when all were deleted, rejects with the first error */
export const deleteRules = async (http: HttpSetup, rules: string[]) => {
  await Promise.all(rules.map((ruleID) => http.delete(rulePath(ruleID))));
};
