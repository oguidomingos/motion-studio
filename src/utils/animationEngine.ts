import { Shape, ShapeProperties, Animation } from '../App';

/**
 * Apply easing function to a normalized progress value (0-1)
 */
export function applyEasing(t: number, easing: string): number {
  switch (easing) {
    case 'linear':
      return t;
    case 'easeInQuad':
      return t * t;
    case 'easeOutQuad':
      return t * (2 - t);
    case 'easeInOutQuad':
      return t < 0.5 ? 2 * t * t : -1 + (4 - 2 * t) * t;
    case 'easeInCubic':
      return t * t * t;
    case 'easeOutCubic':
      return --t * t * t + 1;
    case 'easeInOutCubic':
      return t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1;
    default:
      return t;
  }
}

/**
 * Get the animated properties for a shape at a specific time.
 * This applies all animations/keyframes and returns the interpolated values.
 * 
 * TWO TYPES OF ANIMATIONS:
 * 1. **Traditional Animations** (duration > 0):
 *    - Animate from `from` to `to` over their duration
 *    - Used for preset animations like "Slide Up", "Fade Out"
 * 
 * 2. **Keyframes** (duration = 0):
 *    - Define a value at a specific point in time
 *    - Interpolate BETWEEN consecutive keyframes
 *    - Used for manual keyframe animation
 * 
 * @param shape - The shape with base properties and animations
 * @param time - The current time in seconds
 * @returns The properties with animations applied
 */
export function getAnimatedProperties(
  shape: Shape,
  time: number
): ShapeProperties {
  // Start with base properties
  const props = { ...shape.properties };

  // Group animations by property
  const animsByProperty: Record<string, Animation[]> = {};
  shape.animations.forEach((anim) => {
    if (!animsByProperty[anim.property]) {
      animsByProperty[anim.property] = [];
    }
    animsByProperty[anim.property].push(anim);
  });

  // For each property, apply animations
  Object.entries(animsByProperty).forEach(([property, anims]) => {
    // Sort by start time
    const sorted = anims.sort((a, b) => a.startTime - b.startTime);

    // Separate traditional animations from keyframes
    const traditionalAnims = sorted.filter(a => a.duration > 0);
    const keyframes = sorted.filter(a => a.duration === 0);

    // Apply traditional animations first
    for (const anim of traditionalAnims) {
      const animStart = anim.startTime + anim.delay;
      const animEnd = animStart + anim.duration;

      if (time >= animStart && time <= animEnd) {
        // We're inside this animation
        const progress = (time - animStart) / anim.duration;
        const easedProgress = applyEasing(progress, anim.easing || 'linear');

        if (typeof anim.from === 'number' && typeof anim.to === 'number') {
          const interpolatedValue = anim.from + (anim.to - anim.from) * easedProgress;
          (props as any)[property] = interpolatedValue;
        }
      } else if (time > animEnd) {
        // Animation has finished, use the 'to' value
        (props as any)[property] = anim.to;
      }
      // If time < animStart, we don't apply this animation yet
    }

    // Then apply keyframe interpolation (if any keyframes exist)
    if (keyframes.length > 0) {
      let prevKeyframe: Animation | null = null;
      let nextKeyframe: Animation | null = null;

      for (let i = 0; i < keyframes.length; i++) {
        const kf = keyframes[i];

        if (kf.startTime <= time) {
          prevKeyframe = kf;
        }

        if (kf.startTime > time && !nextKeyframe) {
          nextKeyframe = kf;
          break;
        }
      }

      // Apply keyframe logic
      if (prevKeyframe && !nextKeyframe) {
        // After all keyframes - use last keyframe's value
        (props as any)[property] = prevKeyframe.to;
      } else if (prevKeyframe && nextKeyframe) {
        // Between two keyframes - interpolate!
        const startTime = prevKeyframe.startTime;
        const endTime = nextKeyframe.startTime;
        const duration = endTime - startTime;

        if (duration === 0) {
          // Keyframes at same time - use the later one
          (props as any)[property] = nextKeyframe.to;
        } else {
          const progress = (time - startTime) / duration;
          const easedProgress = applyEasing(progress, prevKeyframe.easing || 'linear');

          if (typeof prevKeyframe.to === 'number' && typeof nextKeyframe.to === 'number') {
            const interpolatedValue = prevKeyframe.to + (nextKeyframe.to - prevKeyframe.to) * easedProgress;
            (props as any)[property] = interpolatedValue;
          }
        }
      }
      // If !prevKeyframe, keep current value (from traditional anims or base)
    }
  });

  return props;
}

/**
 * Get the current value of a specific property at a given time.
 * This is useful for PropertyPanel to display the correct animated value.
 * 
 * @param shape - The shape to get the value from
 * @param property - The property name (e.g., 'x', 'y', 'rotation')
 * @param time - The current time in seconds
 * @returns The current value (animated or base)
 */
export function getCurrentValue(
  shape: Shape,
  property: string,
  time: number
): any {
  const animatedProps = getAnimatedProperties(shape, time);
  return (animatedProps as any)[property] ?? (shape.properties as any)[property];
}

/**
 * Get the value of a property just before a given time.
 * This is useful when creating a new keyframe to determine the 'from' value.
 * 
 * @param shape - The shape to get the value from
 * @param property - The property name
 * @param time - The time to check before
 * @returns The value just before the given time
 */
export function getPreviousValue(
  shape: Shape,
  property: string,
  time: number
): any {
  // Get all keyframes for this property before the given time
  const prevKeyframes = shape.animations
    .filter(anim => anim.property === property && anim.startTime < time)
    .sort((a, b) => b.startTime - a.startTime);

  if (prevKeyframes.length > 0) {
    // Return the 'to' value of the most recent keyframe
    return prevKeyframes[0].to;
  }

  // No previous keyframes, return base property
  return (shape.properties as any)[property];
}
