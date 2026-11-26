import z from "zod";

type ActionFailure = {
  success: false;
  errormessage: string;
};

export const failure = (errormessage: string): ActionFailure => ({
  success: false as const,
  errormessage,
});

// <T, M> just means: "remember whatever type `data` and `meta` are" (instead of `any`)
export const success = <T, M = undefined>(data: T, meta?: M) => ({
  success: true as const,
  data,
  meta,
});

export const handleActionError = (
  action: string,
  error: unknown,
  message: string,
): ActionFailure => {
  console.error(`${action} failed:`, error);
  return failure(message);
};

export const toSlug = (text: string) =>
  text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export const isUuid = (v: unknown): v is string =>
  z.uuid().safeParse(v).success;


