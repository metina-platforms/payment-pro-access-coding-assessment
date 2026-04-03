import React, { type ReactNode } from "react";
import {
    AnimatePresence,
    LazyMotion,
    MotionConfig,
    domAnimation,
    m,
    useReducedMotion,
    type HTMLMotionProps,
} from "framer-motion";

const EASE = [0.22, 1, 0.36, 1] as const;

export function MotionProvider({ children }: { children: ReactNode }) {
    return (
        <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation}>{children}</LazyMotion>
        </MotionConfig>
    );
}

interface RevealProps extends HTMLMotionProps<"div"> {
    children: ReactNode;
    delay?: number;
    distance?: number;
    once?: boolean;
}

export function Reveal({
    children,
    delay = 0,
    distance = 20,
    once = true,
    transition,
    viewport,
    ...rest
}: RevealProps) {
    const reduceMotion = useReducedMotion();

    return (
        <m.div
            initial={{ opacity: 0, y: reduceMotion ? 0 : distance }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once, amount: 0.2, ...viewport }}
            transition={{
                duration: 0.55,
                delay,
                ease: EASE,
                ...transition,
            }}
            {...rest}
        >
            {children}
        </m.div>
    );
}

export { AnimatePresence, m };
