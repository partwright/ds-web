// A stylelint rule: `font-family` reads a `--ds-font-*` token, except where `@font-face` names
// the face a token then points at, as a self-hosting consumer's generated fonts.css must.
import stylelint from 'stylelint';

export const RULE = 'ds/font-family-token';
const TOKEN = /^var\(--ds-font-/;
const messages = stylelint.utils.ruleMessages(RULE, {
  rejected: (/** @type {string} */ value) => `font-family "${value}" outside @font-face - read a --ds-font- token`,
});

/** @type {import('stylelint').Rule} */
const rule = (on) => (root, result) => {
  if (!on) return;
  root.walkDecls('font-family', (decl) => {
    if (decl.parent?.type === 'atrule' && /** @type {import('postcss').AtRule} */ (decl.parent).name === 'font-face') return;
    if (TOKEN.test(decl.value) || decl.value === 'inherit') return;
    stylelint.utils.report({ ruleName: RULE, result, node: decl, message: messages.rejected(decl.value) });
  });
};
rule.ruleName = RULE;
rule.messages = messages;

export default stylelint.createPlugin(RULE, rule);
