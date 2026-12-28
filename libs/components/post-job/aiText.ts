import { tr, msg } from '../../i18n';

/** Messages written for people (from our backend). Anything else becomes the plain "AI is busy" text. */
export const AI_BUSY_TEXT = msg('AI is busy, please fill the form yourself.');

export const aiErrorText = (error: any): string => {
  const msg: string = error?.graphQLErrors?.[0]?.message || '';
  const code: string = error?.graphQLErrors?.[0]?.extensions?.errorCode || '';
  return /^(AI_|TEXT_|DEMO_)/.test(code) ? msg : tr(AI_BUSY_TEXT);
};
