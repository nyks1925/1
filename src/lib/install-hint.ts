export const INSTALL_HINT_KEY = "dizilog-install-hint-seen";

/** The hint is for phones only, never inside the installed app, and only once per device. */
export function shouldShowInstallHint(input: {
  userAgent: string;
  standalone: boolean;
  seen: boolean;
}): boolean {
  const isPhone = /iPhone|iPod|Android.*Mobile/i.test(input.userAgent);
  return isPhone && !input.standalone && !input.seen;
}
