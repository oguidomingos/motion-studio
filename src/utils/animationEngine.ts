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

  // Apply each animation/keyframe
  shape.animations.forEach((anim) => {
    const animStart = anim.startTime + anim.delay;
    const animEnd = animStart + anim.duration;

    if (time >= animStart && time <= animEnd) {
      // We're within the animation timeframe - interpolate
      const progress = anim.duration === 0 ? 1 : (time - animStart) / anim.duration;
      const easedProgress = applyEasing(progress, anim.easing);

      if (typeof anim.from === 'number' && typeof anim.to === 'number') {
        const interpolatedValue = anim.from + (anim.to - anim.from) * easedProgress;
        (props as any)[anim.property] = interpolatedValue;
      }
    } else if (time > animEnd) {
      // After animation - use the 'to' value
      (props as any)[anim.property] = anim.to;
    }
    // Before animation - use base property (no change needed)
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
