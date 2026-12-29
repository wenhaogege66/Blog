import type { FieldFrame } from "./field";

// The origin is normalised against the two viewport axes. Radius is measured
// in viewport heights. These breakpoints follow the artwork in hero.css.
export function projection(f:FieldFrame, width:number, height:number) {
  const aspect = width / height;
  const narrow = (aspect <= .9 || width <= 760) && !(height <= 610 && aspect >= 1.2);
  const p = f.position;
  const shortSide = Math.min(1, aspect);
  switch (f.scene) {
    case "spider":
      return {
        narrow, x: narrow ? .42 : .285,
        y: (narrow ? .69 : .52) - p * .74,
        r: narrow ? shortSide * .59 : .52,
      };
    case "titan":
      return {
        narrow, x: narrow ? .39 : .219,
        y: (narrow ? .68 : .52) - p * .74,
        r: narrow ? shortSide * .59 : Math.min(aspect * .269, .455),
      };
    case "blade":
      return {
        narrow, x: .5,
        y: (narrow ? .932 : .903) - p * .79,
        r: narrow ? .269 : .545,
      };
    default:
      return {
        narrow,
        x: (narrow ? .71 : .493) + f.x * .022,
        y: (narrow ? Math.min(.466, .54 - shortSide * .15) : .749)
          + Math.sin(f.time * 1.16) * .012 + f.y * .022 - p * .94,
        r: (narrow ? Math.min(shortSide * .157, .092) : Math.min(aspect * .119, .154)) * (1 + p * 1.7),
      };
  }
}
