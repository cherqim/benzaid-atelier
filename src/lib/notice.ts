export type NoticeTone = "success" | "error";

export function withNotice(path: string, notice: string, tone: NoticeTone = "success") {
  const [pathname, hash = ""] = path.split("#");
  const url = new URL(pathname, "http://localhost");
  url.searchParams.set("notice", notice);
  url.searchParams.set("tone", tone);
  return `${url.pathname}${url.search}${hash ? `#${hash}` : ""}`;
}

export function getNotice(
  searchParams:
    | Record<string, string | string[] | undefined>
    | undefined,
) {
  if (!searchParams) {
    return null;
  }

  const noticeValue = searchParams.notice;
  const toneValue = searchParams.tone;
  const notice = Array.isArray(noticeValue) ? noticeValue[0] : noticeValue;
  const tone = Array.isArray(toneValue) ? toneValue[0] : toneValue;

  if (!notice) {
    return null;
  }

  return {
    notice,
    tone: tone === "error" ? "error" : "success",
  } as const;
}
