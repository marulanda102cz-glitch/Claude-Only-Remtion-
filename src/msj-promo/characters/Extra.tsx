import React from "react";
import { Person, type Pose } from "./Person";

/** Cliente neutro, sin accesorios. */
export const Extra: React.FC<{ pose: Pose; build?: number }> = ({ pose, build = 1 }) => (
  <Person pose={pose} build={build} />
);
