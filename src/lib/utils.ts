import {
  Workout,
  WORKOUT_BY_WORKOUT_IDResult,
  WORKOUTS_BY_USER_IDResult,
} from "./sanity/types";

export const totalSets = (workout: WORKOUTS_BY_USER_IDResult[number]) =>
  workout.exercises.reduce((acc, { sets }) => acc + sets.length, 0);

export const dateMMMYYYY = (date: Date) =>
  new Date(date).toLocaleDateString("en-US", {
    month: "short",
    year: "numeric",
  });

export const dateTodayYesterday = (dateString: string) => {
  const date = new Date(dateString).toDateString();
  const today = new Date().toDateString();

  const yesterday = new Date();
  yesterday.setDate(new Date().getDate() - 1);

  if (date === today) {
    return "Today";
  } else if (date === yesterday.toDateString()) {
    return "Yesterday";
  } else {
    return new Date(date).toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });
  }
};

export const dateAndTime = (dateString: string) => {
  const date = new Date(dateString).toLocaleDateString("en-US", {
    weekday: "long",
    month: "short",
    day: "numeric",
    year: "numeric",
  });

  const time = new Date(dateString).toLocaleTimeString("en-US", {
    hour: "numeric",
    minute: "numeric",
    hour12: false,
  });

  return `${date} at ${time}`;
};

export const formatDuration = (duration: number) => {
  if (duration < 60) return `${duration}s`;

  const hours = Math.floor(duration / 60 / 60);
  const minutes = Math.floor((duration % 3600) / 60);
  const seconds = Math.floor(duration % 60);

  if (hours) {
    if (seconds) {
      return `${hours}h ${minutes}m ${seconds}s`;
    } else if (minutes) {
      return `${hours}h ${minutes}m`;
    } else {
      return `${hours}h`;
    }
  } else {
    if (seconds) {
      return `${minutes}m ${seconds}s`;
    } else {
      return `${minutes}m`;
    }
  }
};

export const sumDuration = (workouts: Workout[]) =>
  workouts.reduce((acc, { duration }) => acc + duration, 0);

export const totalDuration = (workouts: Workout[]) => {
  return formatDuration(sumDuration(workouts));
};

export const averageDuration = (workouts: Workout[]) => {
  if (workouts.length === 0) return "0s";
  const averageDuration = sumDuration(workouts) / workouts.length;
  return formatDuration(averageDuration);
};

export const totalVolume = (workout: WORKOUT_BY_WORKOUT_IDResult) => {
  let totalVolume = 0;
  let unit;

  workout.exercises.forEach(({ sets }) =>
    sets.forEach(({ reps, weight, weightUnit }) => {
      if (reps && weight) {
        totalVolume += reps * weight;
        unit = weightUnit;
      }
    })
  );

  return `${totalVolume} ${unit}`;
};
