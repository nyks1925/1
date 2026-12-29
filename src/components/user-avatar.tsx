import { cn } from "@/lib/utils";

export function UserAvatar({
  username,
  url,
  priority = false,
  className,
}: {
  username: string;
  url: string | null;
  priority?: boolean;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-8 shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary font-bold uppercase text-primary-foreground",
        className,
      )}
    >
      {url ? (
        <img
          src={url}
          alt=""
          loading={priority ? "eager" : "lazy"}
          className="size-full object-cover"
        />
      ) : (
        username.slice(0, 1)
      )}
    </span>
  );
}
