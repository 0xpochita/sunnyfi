import { cookies } from "next/headers";

export const VIEWER_COOKIE = "sunnyfi_account";
const STELLAR_ACCOUNT = /^G[A-Z2-7]{55}$/;

export const getViewer = async (): Promise<string | undefined> => {
  const value = (await cookies()).get(VIEWER_COOKIE)?.value;
  return value && STELLAR_ACCOUNT.test(value) ? value : undefined;
};
