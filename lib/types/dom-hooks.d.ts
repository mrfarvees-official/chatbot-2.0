import "react";

declare module "react" {
    interface HTMLAttributes<T> {
        [hook: `dom-hook-${string}`]: string | boolean | undefined;
    }
}
