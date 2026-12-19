import { Amplify } from "aws-amplify";

export const hasCognitoConfig =
  Boolean(import.meta.env.VITE_USER_POOL_ID) &&
  Boolean(import.meta.env.VITE_USER_POOL_CLIENT_ID);

if (hasCognitoConfig) {
  Amplify.configure({
    Auth: {
      Cognito: {
        userPoolId: import.meta.env.VITE_USER_POOL_ID,
        userPoolClientId: import.meta.env.VITE_USER_POOL_CLIENT_ID,
      },
    },
  });
}